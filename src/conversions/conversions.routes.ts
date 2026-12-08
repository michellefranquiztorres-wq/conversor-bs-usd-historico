
import { Router } from 'express';
import { z } from 'zod';
import type { ConversionRepository } from './conversions.repository.ts';
import type { ExchangeRateRepository } from '../exchange-rates/exchange-rates.repository.ts';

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
) {
    const router = Router();

    router.get('/', async (_req, res, next) => {
        try {
            res.json(await repository.list());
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

            res.status(201).json(conversion);
        } catch (error) {
            next(error);
        }
    });

    return router;
}


