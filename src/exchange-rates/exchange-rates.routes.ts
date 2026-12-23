
import { Router } from 'express';
import { z } from 'zod';
import type { ExchangeRateRepository } from './exchange-rates.repository.ts';
import type { OperationLog } from '../shared/operation-log.ts';

const IdParam = z.coerce.number().int().positive();

const ExchangeRateInput = z.object({
    baseCurrencyId: z.coerce.number().int().positive(),
    quoteCurrencyId: z.coerce.number().int().positive(),
    rate: z.coerce.number().positive().finite(),
    rateDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    sourceId: z.coerce.number().int().positive(),
});

export function createExchangeRateRouter(
    exchangeRates: ExchangeRateRepository,
    operationLog?: OperationLog,
): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await exchangeRates.list());
    });

    router.get('/:id', async (req, res) => {
        const rate = await exchangeRates.findById(
            IdParam.parse(req.params.id),
        );

        if (!rate) {
            res.status(404).json({ error: 'Tasa de cambio no encontrada' });
            return;
        }

        res.json(rate);
    });

    router.post('/', async (req, res) => {
        const input = ExchangeRateInput.parse(req.body);
        const created = await exchangeRates.create(input);

        await operationLog?.write({
            action: 'create',
            entity: 'exchange_rate',
            id: created.id,
        });

        res.status(201).json(created);
    });

    router.put('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const rate = await exchangeRates.update(
            id,
            ExchangeRateInput.parse(req.body),
        );

        if (!rate) {
            res.status(404).json({ error: 'Tasa de cambio no encontrada' });
            return;
        }

        await operationLog?.write({
            action: 'update',
            entity: 'exchange_rate',
            id: rate.id,
        });

        res.json(rate);
    });

    router.delete('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const removed = await exchangeRates.remove(id);

        if (removed) {
            await operationLog?.write({
                action: 'delete',
                entity: 'exchange_rate',
                id,
            });
        }

        res.status(removed ? 204 : 404).end();
    });

    return router;
}