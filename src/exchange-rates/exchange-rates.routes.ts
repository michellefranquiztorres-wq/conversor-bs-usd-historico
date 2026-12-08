
import { Router } from 'express';
import { z } from 'zod';
import type { ExchangeRateRepository } from './exchange-rates.repository.ts';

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
        res.status(201).json(await exchangeRates.create(input));
    });

    router.put('/:id', async (req, res) => {
        const rate = await exchangeRates.update(
            IdParam.parse(req.params.id),
            ExchangeRateInput.parse(req.body),
        );

        if (!rate) {
            res.status(404).json({ error: 'Tasa de cambio no encontrada' });
            return;
        }

        res.json(rate);
    });

    router.delete('/:id', async (req, res) => {
        const removed = await exchangeRates.remove(
            IdParam.parse(req.params.id),
        );

        res.status(removed ? 204 : 404).end();
    });

    return router;
}
