
// Los mensajes DEBUG solo se muestran en entorno de desarrollo.
const debugEnabled =
  process.env.NODE_ENV === 'development' &&
  process.env.DEBUG === 'true';

function stamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info(message: string): void {
    console.log(`${stamp()} INFO  ${message}`);
  },

  error(message: string, error?: unknown): void {
    console.error(`${stamp()} ERROR ${message}`, error ?? '');
  },

  debug(message: string): void {
    if (debugEnabled) {
      console.log(`${stamp()} DEBUG ${message}`);
    }
  },
};

