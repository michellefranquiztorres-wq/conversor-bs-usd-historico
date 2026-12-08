
// Datos de prueba de CambioVenezuela (H10.3).
// Genera 10.000 tasas históricas y 10.000 conversiones.

import pg from 'pg';

const url = process.env.DATABASE_URL;

if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL = 10_000;
const client = new pg.Client({ connectionString: url });

await client.connect();

try {
  await client.query('BEGIN');

  // Limpiar los datos anteriores del modelo de monedas.
  await client.query(`
    TRUNCATE TABLE
      conversions,
      exchange_rates,
      source_currencies,
      rate_sources,
      currencies
    RESTART IDENTITY
  `);

  // Registrar las monedas.
  await client.query(`
    INSERT INTO currencies (code, name) VALUES
      ('USD', 'Dólar estadounidense'),
      ('VES', 'Bolívar venezolano'),
      ('EUR', 'Euro')
  `);

  // Registrar las fuentes de tasas.
  await client.query(`
    INSERT INTO rate_sources (name, url) VALUES
      ('Fuente de prueba A', 'https://example.com/a'),
      ('Fuente de prueba B', 'https://example.com/b')
  `);

  // Relacionar las fuentes con las monedas.
  await client.query(`
    INSERT INTO source_currencies (source_id, currency_id)
    VALUES
      (1, 1), (1, 2), (1, 3),
      (2, 1), (2, 2), (2, 3)
  `);

  // Generar 10.000 tasas históricas USD/VES.
  await client.query(
    `
    INSERT INTO exchange_rates (
      base_currency_id,
      quote_currency_id,
      rate,
      rate_date,
      source_id
    )
    SELECT
      1,
      2,
      35 + (n % 500) * 0.05,
      CURRENT_DATE - (n - 1)::int,
      CASE WHEN n % 2 = 0 THEN 1 ELSE 2 END
    FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL],
  );

  // Generar 10.000 conversiones de prueba.
  await client.query(
    `
    INSERT INTO conversions (
      amount,
      source_currency_id,
      target_currency_id,
      exchange_rate,
      converted_amount,
      created_at
    )
    SELECT
      10 + (n % 500),
      1,
      2,
      35 + (n % 500) * 0.05,
      ROUND(
        ((10 + (n % 500)) * (35 + (n % 500) * 0.05))::numeric,
        2
      ),
      now() - (n || ' minutes')::interval
    FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL],
  );

  await client.query('COMMIT');

  console.log(`Listo: ${TOTAL.toLocaleString('es-VE')} tasas históricas y ${TOTAL.toLocaleString('es-VE')} conversiones insertadas.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}

