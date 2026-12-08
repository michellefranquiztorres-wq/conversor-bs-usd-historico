
import type { ExchangeRate } from './exchange-rates.model.ts';

export async function getExchangeRates(): Promise<ExchangeRate[]> {
    const response = await fetch('/api/exchange-rates');

    if (!response.ok) {
        throw new Error('No se pudieron cargar las tasas de cambio.');
    }

    return (await response.json()) as ExchangeRate[];
}
