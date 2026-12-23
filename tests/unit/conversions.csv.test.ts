
import { describe, expect, it } from 'vitest';
import {
    CSV_HEADERS,
    parseConversionsCsv,
    exportConversionsCsv,
} from '../../src/conversions/conversions.csv.ts';
import type { ConversionResult } from '../../src/conversions/conversions.model.ts';

describe('Importación CSV (H5.3)', () => {
    it('reconoce las columnas requeridas', () => {
        expect(CSV_HEADERS).toEqual([
            'amount',
            'sourceCurrency',
            'targetCurrency',
            'exchangeRate',
            'convertedAmount',
        ]);
    });

    it('importa una conversión válida', () => {
        const csv = [
            'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
            '100,USD,VES,50,5000',
        ].join('\n');

        const result = parseConversionsCsv(csv);

        expect(result.rows).toHaveLength(1);
        expect(result.rows[0]).toEqual({
            amount: 100,
            sourceCurrency: 'USD',
            targetCurrency: 'VES',
            exchangeRate: 50,
        });
        expect(result.errors).toHaveLength(0);
    });

    it('reporta errores indicando la línea correspondiente', () => {
        const csv = [
            'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
            '100,USD,VES,50,5000',
            '0,USD,VES,50,0',
            '200,EUR,VES,50,10000',
        ].join('\n');

        const result = parseConversionsCsv(csv);

        expect(result.rows).toHaveLength(1);
        expect(result.errors).toHaveLength(2);
        expect(result.errors[0].line).toBe(3);
        expect(result.errors[1].line).toBe(4);
    });

    it('rechaza monedas iguales', () => {
        const csv = [
            'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
            '100,USD,USD,50,5000',
        ].join('\n');

        const result = parseConversionsCsv(csv);

        expect(result.rows).toHaveLength(0);
        expect(result.errors[0].line).toBe(2);
    });

    it('rechaza tasas iguales o menores que cero', () => {
        const csv = [
            'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
            '100,USD,VES,0,0',
        ].join('\n');

        const result = parseConversionsCsv(csv);

        expect(result.errors).toHaveLength(1);
        expect(result.errors[0].line).toBe(2);
    });

    it('rechaza archivos con cabeceras incorrectas', () => {
        const result = parseConversionsCsv(
            'amount,sourceCurrency,targetCurrency',
        );

        expect(result.rows).toHaveLength(0);
        expect(result.errors[0].line).toBe(1);
    });

    it('rechaza archivos con más de 1000 filas', () => {
        const header = CSV_HEADERS.join(',');
        const rows = Array.from(
            { length: 1001 },
            () => '100,USD,VES,50,5000',
        );

        const result = parseConversionsCsv(
            [header, ...rows].join('\n'),
        );

        expect(result.rows).toHaveLength(0);
        expect(result.errors[0].message).toContain('1000');
    });

    it('exporta conversiones con sus datos y fecha', () => {
        const conversions: ConversionResult[] = [
            {
                id: 1,
                amount: 100,
                sourceCurrency: 'USD',
                targetCurrency: 'VES',
                exchangeRate: 50,
                convertedAmount: 5000,
                date: '2026-12-23T12:00:00.000Z',
            },
        ];

        const result = exportConversionsCsv(conversions);

        expect(result).toContain('amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount,date');
        expect(result).toContain('"100","USD","VES","50","5000","2026-12-23T12:00:00.000Z"');
    });

    it('exporta solamente la cabecera cuando no hay conversiones', () => {
        const result = exportConversionsCsv([]);

        expect(result).toBe(
            'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount,date',
        );
    });
});
