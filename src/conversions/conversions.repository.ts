
import type { Pool } from '../shared/db.ts';
import type {
    ConversionInput,
    ConversionResult,
} from './conversions.model.ts';

type ConversionRow = {
    id: number;
    amount: number;
    source_currency: string;
    target_currency: string;
    exchange_rate: number;
    converted_amount: number;
    created_at: string;
};

const COLUMNS = `
  c.id,
  c.amount::float8 AS amount,
  source.code AS source_currency,
  target.code AS target_currency,
  c.exchange_rate::float8 AS exchange_rate,
  c.converted_amount::float8 AS converted_amount,
  c.created_at::text AS created_at
`;

function toConversion(row: ConversionRow): ConversionResult {
    return {
        id: row.id,
        amount: row.amount,
        sourceCurrency: row.source_currency,
        targetCurrency: row.target_currency,
        exchangeRate: row.exchange_rate,
        convertedAmount: row.converted_amount,
        date: row.created_at,
    };
}

export function createConversionRepository(pool: Pool) {
    return {
        async list(): Promise<ConversionResult[]> {
            const { rows } = await pool.query<ConversionRow>(
                `SELECT ${COLUMNS}
         FROM conversions c
         JOIN currencies source ON source.id = c.source_currency_id
         JOIN currencies target ON target.id = c.target_currency_id
         ORDER BY c.created_at DESC, c.id DESC
         LIMIT 100`,
            );

            return rows.map(toConversion);
        },

        async listAll(): Promise<ConversionResult[]> {
            const { rows } = await pool.query<ConversionRow>(
                `SELECT ${COLUMNS}
         FROM conversions c
         JOIN currencies source ON source.id = c.source_currency_id
         JOIN currencies target ON target.id = c.target_currency_id
         ORDER BY c.created_at DESC, c.id DESC`,
            );

            return rows.map(toConversion);
        },

        async findById(id: number): Promise<ConversionResult | null> {
            const { rows } = await pool.query<ConversionRow>(
                `SELECT ${COLUMNS}
         FROM conversions c
         JOIN currencies source ON source.id = c.source_currency_id
         JOIN currencies target ON target.id = c.target_currency_id
         WHERE c.id = $1`,
                [id],
            );

            return rows[0] ? toConversion(rows[0]) : null;
        },

        async create(
            input: ConversionInput,
            exchangeRate: number,
        ): Promise<ConversionResult> {
            const { rows } = await pool.query<ConversionRow>(
                `INSERT INTO conversions (
          amount,
          source_currency_id,
          target_currency_id,
          exchange_rate,
          converted_amount
        )
        SELECT
          $1::numeric,
          source.id,
          target.id,
          $4::numeric,
          ROUND($1::numeric * $4::numeric, 2)
        FROM currencies source
        CROSS JOIN currencies target
        WHERE source.code = $2
          AND target.code = $3
        RETURNING
          id,
          amount::float8 AS amount,
          $2::text AS source_currency,
          $3::text AS target_currency,
          exchange_rate::float8 AS exchange_rate,
          converted_amount::float8 AS converted_amount,
          created_at::text AS created_at`,
                [
                    input.amount,
                    input.sourceCurrency,
                    input.targetCurrency,
                    exchangeRate,
                ],
            );

            if (!rows[0]) {
                throw new Error('No se encontraron las monedas indicadas.');
            }

            return toConversion(rows[0]);
        },

        async createFromCsv(
            input: ConversionInput,
            exchangeRate: number,
        ): Promise<ConversionResult> {
            return this.create(input, exchangeRate);
        },
    };
}

export type ConversionRepository =
    ReturnType<typeof createConversionRepository>;
