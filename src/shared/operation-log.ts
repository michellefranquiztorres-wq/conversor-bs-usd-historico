
import { mkdir, open } from 'node:fs/promises';
import path from 'node:path';

export type OperationLog = {
  write(entry: {
    action: string;
    entity: string;
    id?: number;
  }): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(
  filePath: string,
): Promise<OperationLog> {
  await mkdir(path.dirname(filePath), { recursive: true });

  // Se abre una sola vez en modo append.
  const handle = await open(filePath, 'a');

  console.info(`Descriptor del log de operaciones: ${handle.fd}`);

  return {
    async write(entry) {
      const line = JSON.stringify({
        ...entry,
        timestamp: new Date().toISOString(),
      });

      await handle.write(`${line}\n`);
    },

    async close() {
      await handle.close();
    },
  };
}
