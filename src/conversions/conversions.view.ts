
import type { ExchangeRate } from '../exchange-rates/exchange-rates.model.ts';

const numberFormat = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function startConversionsView(
    getRates: () => ExchangeRate[],
): void {
    const form = document.querySelector<HTMLFormElement>(
        '#conversion-form',
    )!;

    const amountInput = document.querySelector<HTMLInputElement>(
        '#amount',
    )!;

    const direction = document.querySelector<HTMLSelectElement>(
        '#direction',
    )!;

    const result = document.querySelector<HTMLOutputElement>(
        '#conversion-result',
    )!;

    const rateUsed = document.querySelector<HTMLElement>(
        '#rate-used',
    )!;

    const conversionError = document.querySelector<HTMLElement>(
        '#conversion-error',
    )!;

    function convert(): void {
        conversionError.textContent = '';

        const amount = Number(amountInput.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            conversionError.textContent =
                'Introduce una cantidad mayor que cero.';
            return;
        }

        const currentRate = getRates()
            .filter(
                (item) =>
                    item.baseCurrencyId === 1 &&
                    item.quoteCurrencyId === 2,
            )
            .sort(
                (a, b) =>
                    b.rateDate.localeCompare(a.rateDate) || b.id - a.id,
            )[0];

        if (!currentRate) {
            conversionError.textContent =
                'No hay una tasa USD/VES registrada.';
            return;
        }

        const isUsdToVes = direction.value === 'USD-VES';

        const converted = isUsdToVes
            ? amount * currentRate.rate
            : amount / currentRate.rate;

        result.textContent = `${numberFormat.format(converted)} ${isUsdToVes ? 'VES' : 'USD'
            }`;

        rateUsed.textContent =
            `Tasa utilizada: 1 USD = ${numberFormat.format(currentRate.rate)} VES`;
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        convert();
    });

    direction.addEventListener('change', () => {
        conversionError.textContent = '';
    });
}
