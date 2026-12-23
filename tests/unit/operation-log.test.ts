
import { describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { openOperationLog } from '../../src/shared/operation-log.ts';

describe('OperationLog (H5.2)', () => {
    it('crea el archivo y registra una operación en JSON', async () => {
        const directory = await mkdtemp(path.join(os.tmpdir(), 'operation-log-'));
        const filePath = path.join(directory, 'operaciones.log');

        try {
            const log = await openOperationLog(filePath);

            await log.write({
                action: 'create',
                entity: 'exchange_rate',
                id: 10,
            });

            await log.close();

            const content = await readFile(filePath, 'utf8');
            const entry = JSON.parse(content.trim());

            expect(entry.action).toBe('create');
            expect(entry.entity).toBe('exchange_rate');
            expect(entry.id).toBe(10);
            expect(entry.timestamp).toBeDefined();
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it('agrega operaciones sin borrar las anteriores', async () => {
        const directory = await mkdtemp(path.join(os.tmpdir(), 'operation-log-'));
        const filePath = path.join(directory, 'operaciones.log');

        try {
            const log = await openOperationLog(filePath);

            await log.write({
                action: 'create',
                entity: 'conversion',
                id: 1,
            });

            await log.write({
                action: 'delete',
                entity: 'exchange_rate',
                id: 2,
            });

            await log.close();

            const content = await readFile(filePath, 'utf8');
            const entries = content
                .trim()
                .split('\n')
                .map((line) => JSON.parse(line));

            expect(entries).toHaveLength(2);
            expect(entries[0].action).toBe('create');
            expect(entries[1].action).toBe('delete');
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it('cierra el descriptor de archivo', async () => {
        const directory = await mkdtemp(path.join(os.tmpdir(), 'operation-log-'));
        const filePath = path.join(directory, 'operaciones.log');

        try {
            const log = await openOperationLog(filePath);

            await expect(log.close()).resolves.toBeUndefined();
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });
});
