
import type { ConversionResult } from './conversions.model.ts';

export const CSV_HEADERS = [
    'amount',
    'sourceCurrency',
    'targetCurrency',
    'exchangeRate',
    'convertedAmount',
] as const;

export interface CsvConversionInput {
    amount: number;
    sourceCurrency: 'USD' | 'VES';
    targetCurrency: 'USD' | 'VES';
    exchangeRate: number;
}

export interface CsvRowError {
    line: number;
    message: string;
}

export interface CsvParseResult {
    rows: CsvConversionInput[];
    errors: CsvRowError[];
}

const MAX_ROWS = 1000;

function parseCsvLine(line: string): string[] {
    const fields: string[] = [];
    let field = '';
    let quoted = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (quoted && line[i + 1] === '"') {
                field += '"';
                i++;
            } else {
                quoted = !quoted;
            }
        } else if (char === ',' && !quoted) {
            fields.push(field.trim());
            field = '';
        } else {
            field += char;
        }
    }

    if (quoted) {
        throw new Error('Comillas sin cerrar.');
    }

    fields.push(field.trim());
    return fields;
}

export function parseConversionsCsv(csv: string): CsvParseResult {
    const lines = csv.replace(/^\uFEFF/, '').split(/\r?\n/);
    const rows: CsvConversionInput[] = [];
    const errors: CsvRowError[] = [];

    if (lines.length === 0 || !lines[0].trim()) {
        return {
            rows,
            errors: [{ line: 1, message: 'El archivo está vacío.' }],
        };
    }

    let headers: string[];

    try {
        headers = parseCsvLine(lines[0]).map((header) =>
            header.replace(/^"|"$/g, ''),
        );
    } catch (error) {
        return {
            rows,
            errors: [{
                line: 1,
                message: error instanceof Error ? error.message : 'Cabecera inválida.',
            }],
        };
    }

    if (
        headers.length !== CSV_HEADERS.length ||
        !CSV_HEADERS.every((header) => headers.includes(header))
    ) {
        return {
            rows,
            errors: [{
                line: 1,
                message: `Las columnas deben ser: ${CSV_HEADERS.join(', ')}.`,
            }],
        };
    }

    const indexes = CSV_HEADERS.map((header) => headers.indexOf(header));
    const dataLines = lines.slice(1);

    if (dataLines.filter((line) => line.trim()).length > MAX_ROWS) {
        return {
            rows,
            errors: [{
                line: 1,
                message: `El archivo no puede superar ${MAX_ROWS} filas.`,
            }],
        };
    }

    for (let i = 0; i < dataLines.length; i++) {
        const lineNumber = i + 2;
        const line = dataLines[i];

        if (!line.trim()) continue;

        try {
            const fields = parseCsvLine(line);

            if (fields.length !== headers.length) {
                throw new Error('Cantidad de columnas incorrecta.');
            }

            const values = indexes.map((index) => fields[index]);

            const amount = Number(values[0]);
            const sourceCurrency = values[1];
            const targetCurrency = values[2];
            const exchangeRate = Number(values[3]);
            const convertedAmount = Number(values[4]);

            if (!Number.isFinite(amount) || amount <= 0) {
                throw new Error('La cantidad debe ser mayor que cero.');
            }

            if (
                sourceCurrency !== 'USD' && sourceCurrency !== 'VES'
            ) {
                throw new Error('La moneda de origen debe ser USD o VES.');
            }

            if (
                targetCurrency !== 'USD' && targetCurrency !== 'VES'
            ) {
                throw new Error('La moneda de destino debe ser USD o VES.');
            }

            if (sourceCurrency === targetCurrency) {
                throw new Error('Las monedas deben ser diferentes.');
            }

            if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
                throw new Error('La tasa debe ser mayor que cero.');
            }

            if (
                !Number.isFinite(convertedAmount) ||
                convertedAmount < 0
            ) {
                throw new Error('El resultado no puede ser negativo.');
            }

            rows.push({
                amount,
                sourceCurrency,
                targetCurrency,
                exchangeRate,
            });
        } catch (error) {
            errors.push({
                line: lineNumber,
                message: error instanceof Error
                    ? error.message
                    : 'Fila inválida.',
            });
        }
    }

    return { rows, errors };
}

function escapeCsv(value: string | number): string {
    const text = String(value);
    return `"${text.replace(/"/g, '""')}"`;
}

export function exportConversionsCsv(
    conversions: ConversionResult[],
): string {
    const header = [
        ...CSV_HEADERS,
        'date',
    ].join(',');

    const rows = conversions.map((conversion) =>
        [
            conversion.amount,
            conversion.sourceCurrency,
            conversion.targetCurrency,
            conversion.exchangeRate,
            conversion.convertedAmount,
            conversion.date,
        ].map(escapeCsv).join(','),
    );

    return [header, ...rows].join('\r\n');
}
