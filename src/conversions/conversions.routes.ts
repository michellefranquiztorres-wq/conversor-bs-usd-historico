
import { Router } from 'express';
import { z } from 'zod';
import type { ConversionRepository } from './conversions.repository.ts';
import type { ExchangeRateRepository } from '../exchange-rates/exchange-rates.repository.ts';
import type { OperationLog } from '../shared/operation-log.ts';
import {
    exportConversionsCsv,
    parseConversionsCsv,
} from './conversions.csv.ts';

const conversionSchema = z.object({
    amount: z.number().positive(),
    sourceCurrency: z.enum(['USD', 'VES']),
    targetCurrency: z.enum(['USD', 'VES']),
}).refine(
    (value) => value.sourceCurrency !== value.targetCurrency,
    { message: 'Las monedas deben ser diferentes.' },
);

export function createConversionRouter(
    repository: ConversionRepository,
    exchangeRates: ExchangeRateRepository,
    operationLog?: OperationLog,
) {
    const router = Router();

    router.get('/', async (_req, res, next) => {
        try {
            res.json(await repository.list());
        } catch (error) {
            next(error);
        }
    });

    // Exportar todas las conversiones a CSV.
    router.get('/export', async (_req, res, next) => {
        try {
            const conversions = await repository.listAll();
            const csv = exportConversionsCsv(conversions);

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader(
                'Content-Disposition',
                'attachment; filename="conversiones.csv"',
            );

            res.send(csv);
        } catch (error) {
            next(error);
        }
    });

    // Importar conversiones desde un archivo CSV.
    router.post('/import', async (req, res, next) => {
        try {
            if (typeof req.body !== 'string') {
                res.status(400).json({
                    imported: 0,
                    errors: [{
                        line: 1,
                        message: 'Debe enviar el contenido de un archivo CSV.',
                    }],
                });
                return;
            }

            const result = parseConversionsCsv(req.body);
            const errors = [...result.errors];
            let imported = 0;

            for (const [index, row] of result.rows.entries()) {
                const line = index + 2;

                try {
                    const conversion = await repository.createFromCsv(
                        {
                            amount: row.amount,
                            sourceCurrency: row.sourceCurrency,
                            targetCurrency: row.targetCurrency,
                        },
                        row.exchangeRate,
                    );

                    await operationLog?.write({
                        action: 'create',
                        entity: 'conversion',
                        id: conversion.id,
                    });

                    imported++;
                } catch (error) {
                    errors.push({
                        line,
                        message: error instanceof Error
                            ? error.message
                            : 'No se pudo importar la conversión.',
                    });
                }
            }

            res.status(errors.length > 0 ? 207 : 201).json({
                imported,
                errors,
            });
        } catch (error) {
            next(error);
        }
    });

    router.get('/:id', async (req, res, next) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id <= 0) {
                res.status(400).json({ error: 'Identificador no válido.' });
                return;
            }

            const conversion = await repository.findById(id);

            if (!conversion) {
                res.status(404).json({ error: 'Conversión no encontrada.' });
                return;
            }

            res.json(conversion);
        } catch (error) {
            next(error);
        }
    });

    router.post('/', async (req, res, next) => {
        try {
            const input = conversionSchema.parse(req.body);
            const rates = await exchangeRates.list();

            const currentRate = rates
                .filter(
                    (rate) =>
                        rate.baseCurrencyId === 1 &&
                        rate.quoteCurrencyId === 2,
                )
                .sort(
                    (a, b) =>
                        b.rateDate.localeCompare(a.rateDate) || b.id - a.id,
                )[0];

            if (!currentRate) {
                res.status(404).json({
                    error: 'No existe una tasa USD/VES registrada.',
                });
                return;
            }

            const exchangeRate =
                input.sourceCurrency === 'USD'
                    ? currentRate.rate
                    : 1 / currentRate.rate;

            const conversion = await repository.create(input, exchangeRate);

            await operationLog?.write({
                action: 'create',
                entity: 'conversion',
                id: conversion.id,
            });

            res.status(201).json(conversion);
        } catch (error) {
            next(error);
        }
    });

    return router;
}
