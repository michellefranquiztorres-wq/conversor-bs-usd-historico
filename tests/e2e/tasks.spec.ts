import { expect, test } from '@playwright/test';

test('una persona convierte dólares a bolívares', async ({ page }) => {
  await page.route('**/api/exchange-rates', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 1,
          baseCurrencyId: 1,
          quoteCurrencyId: 2,
          rate: 52.85,
          rateDate: '2025-12-15',
          sourceId: 1,
        },
      ]),
    });
  });

  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'CambioVenezuela' }),
  ).toBeVisible();

  await page.getByLabel('Cantidad').fill('10');
  await page.getByLabel('Tipo de conversión').selectOption('USD-VES');
  await page.getByRole('button', { name: 'Convertir' }).click();

  await expect(page.locator('#conversion-result')).toHaveText('528,50 VES');

  await expect(page.locator('#rate-used')).toContainText(
    'Tasa utilizada: 1 USD =',
  );
});

test('muestra un error si la cantidad está vacía', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Convertir' }).click();

  await expect(page.getByRole('alert').first()).toHaveText(
    'Introduce una cantidad mayor que cero.',
  );
});
