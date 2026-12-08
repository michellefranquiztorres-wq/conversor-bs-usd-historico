
import type { Pool } from '../shared/db.ts';
import type {
    ExchangeRate,
    CreateExchangeRateInput,
} from './exchange-rates.model.ts';

type ExchangeRateRow = {
    id: number;
    base_currency_id: number;
    quote_currency_id: number;
    rate: number;
    rate_date: string;
    source_id: number;
};

const COLUMNS = `
  id,
  base_currency_id,
  quote_currency_id,
  rate::float8 AS rate,
  rate_date::text AS rate_date,
  source_id
`;

function toExchangeRate(row: ExchangeRateRow): ExchangeRate {
    return {
        id: row.id,
        baseCurrencyId: row.base_currency_id,
        quoteCurrencyId: row.quote_currency_id,
        rate: row.rate,
        rateDate: row.rate_date,
        sourceId: row.source_id,
    };
}

export function createExchangeRateRepository(pool: Pool) {
    return {
        async list(): Promise<ExchangeRate[]> {
            const { rows } = await pool.query<ExchangeRateRow>(
                `SELECT ${COLUMNS}
         FROM exchange_rates
         ORDER BY rate_date DESC, id DESC
         LIMIT 500`,
            );

            return rows.map(toExchangeRate);
        },

        async findById(id: number): Promise<ExchangeRate | null> {
            const { rows } = await pool.query<ExchangeRateRow>(
                `SELECT ${COLUMNS}
         FROM exchange_rates
         WHERE id = $1`,
                [id],
            );

            return rows[0] ? toExchangeRate(rows[0]) : null;
        },

        async create(input: CreateExchangeRateInput): Promise<ExchangeRate> {
            const { rows } = await pool.query<ExchangeRateRow>(
                `INSERT INTO exchange_rates (
          base_currency_id,
          quote_currency_id,
          rate,
          rate_date,
          source_id
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING ${COLUMNS}`,
                [
                    input.baseCurrencyId,
                    input.quoteCurrencyId,
                    input.rate,
                    input.rateDate,
                    input.sourceId,
                ],
            );

            return toExchangeRate(rows[0]!);
        },

        async update(
            id: number,
            input: CreateExchangeRateInput,
        ): Promise<ExchangeRate | null> {
            const { rows } = await pool.query<ExchangeRateRow>(
                `UPDATE exchange_rates
         SET base_currency_id = $2,
             quote_currency_id = $3,
             rate = $4,
             rate_date = $5,
             source_id = $6
         WHERE id = $1
         RETURNING ${COLUMNS}`,
                [
                    id,
                    input.baseCurrencyId,
                    input.quoteCurrencyId,
                    input.rate,
                    input.rateDate,
                    input.sourceId,
                ],
            );

            return rows[0] ? toExchangeRate(rows[0]) : null;
        },

        async remove(id: number): Promise<boolean> {
            const result = await pool.query(
                'DELETE FROM exchange_rates WHERE id = $1',
                [id],
            );

            return (result.rowCount ?? 0) > 0;
        },
    };
}

export type ExchangeRateRepository =
    ReturnType<typeof createExchangeRateRepository>;
