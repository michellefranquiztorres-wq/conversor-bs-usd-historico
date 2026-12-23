
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI las variables llegan desde el workflow.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

const validRate = {
  baseCurrencyId: 1,
  quoteCurrencyId: 2,
  rate: 450.5,
  rateDate: '2026-12-01',
  sourceId: 1,
};

beforeEach(async () => {
  await pool.query(`
    TRUNCATE TABLE
      conversions,
      exchange_rates,
      source_currencies,
      rate_sources,
      currencies
    RESTART IDENTITY CASCADE
  `);

  await pool.query(`
    INSERT INTO currencies (code, name) VALUES
      ('USD', 'Dólar estadounidense'),
      ('VES', 'Bolívar venezolano'),
      ('EUR', 'Euro')
  `);

  await pool.query(`
    INSERT INTO rate_sources (name, url) VALUES
      ('Fuente de prueba', 'https://example.com')
  `);

  await pool.query(`
    INSERT INTO source_currencies (source_id, currency_id)
    VALUES (1, 1), (1, 2), (1, 3)
  `);
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/exchange-rates', () => {
  it('GET /api/health responde correctamente', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('registra una tasa y la devuelve en la lista', async () => {
    const created = await request(app)
      .post('/api/exchange-rates')
      .send(validRate);

    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      baseCurrencyId: 1,
      quoteCurrencyId: 2,
      rate: 450.5,
      sourceId: 1,
    });

    const list = await request(app).get('/api/exchange-rates');

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('consulta una tasa por su identificador', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    const res = await request(app).get('/api/exchange-rates/1');

    expect(res.status).toBe(200);
    expect(res.body.rate).toBe(450.5);
  });

  it('rechaza una tasa con valor negativo', async () => {
    const res = await request(app)
      .post('/api/exchange-rates')
      .send({ ...validRate, rate: -10 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('edita una tasa existente', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    const res = await request(app)
      .put('/api/exchange-rates/1')
      .send({ ...validRate, rate: 500 });

    expect(res.status).toBe(200);
    expect(res.body.rate).toBe(500);
  });

  it('elimina una tasa existente', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    const deleted = await request(app).delete('/api/exchange-rates/1');
    const missing = await request(app).get('/api/exchange-rates/1');

    expect(deleted.status).toBe(204);
    expect(missing.status).toBe(404);
  });

  it('responde 404 cuando la tasa no existe', async () => {
    const res = await request(app).get('/api/exchange-rates/999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Tasa de cambio no encontrada');
  });
});

describe('API /api/conversions', () => {
  it('registra una conversión de USD a VES', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    const res = await request(app)
      .post('/api/conversions')
      .send({
        amount: 10,
        sourceCurrency: 'USD',
        targetCurrency: 'VES',
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 1,
      amount: 10,
      sourceCurrency: 'USD',
      targetCurrency: 'VES',
      exchangeRate: 450.5,
      convertedAmount: 4505,
    });
  });

  it('registra una conversión de VES a USD', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    const res = await request(app)
      .post('/api/conversions')
      .send({
        amount: 4505,
        sourceCurrency: 'VES',
        targetCurrency: 'USD',
      });

    expect(res.status).toBe(201);
    expect(res.body.convertedAmount).toBe(10);
    expect(res.body.sourceCurrency).toBe('VES');
    expect(res.body.targetCurrency).toBe('USD');
  });

  it('consulta y lista las conversiones registradas', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    await request(app).post('/api/conversions').send({
      amount: 10,
      sourceCurrency: 'USD',
      targetCurrency: 'VES',
    });

    const detail = await request(app).get('/api/conversions/1');
    const list = await request(app).get('/api/conversions');

    expect(detail.status).toBe(200);
    expect(detail.body.id).toBe(1);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rechaza una cantidad igual a cero', async () => {
    const res = await request(app)
      .post('/api/conversions')
      .send({
        amount: 0,
        sourceCurrency: 'USD',
        targetCurrency: 'VES',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });
});

describe('API CSV /api/conversions', () => {
  it('importa conversiones desde un archivo CSV', async () => {
    const csv = [
      'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
      '10,USD,VES,450.5,4505',
      '20,USD,VES,450.5,9010',
    ].join('\n');

    const res = await request(app)
      .post('/api/conversions/import')
      .set('Content-Type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(201);
    expect(res.body.imported).toBe(2);
    expect(res.body.errors).toHaveLength(0);

    const list = await request(app).get('/api/conversions');

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(2);
  });

  it('reporta errores indicando la línea del CSV', async () => {
    const csv = [
      'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount',
      '10,USD,VES,450.5,4505',
      '20,USD,USD,450.5,9010',
    ].join('\n');

    const res = await request(app)
      .post('/api/conversions/import')
      .set('Content-Type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(207);
    expect(res.body.imported).toBe(1);
    expect(res.body.errors).toHaveLength(1);
    expect(res.body.errors[0].line).toBe(3);
  });

  it('exporta las conversiones en formato CSV', async () => {
    await request(app).post('/api/exchange-rates').send(validRate);

    await request(app).post('/api/conversions').send({
      amount: 10,
      sourceCurrency: 'USD',
      targetCurrency: 'VES',
    });

    const res = await request(app).get('/api/conversions/export');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain(
      'amount,sourceCurrency,targetCurrency,exchangeRate,convertedAmount,date',
    );
    expect(res.text).toContain('USD');
    expect(res.text).toContain('VES');
  });
});
