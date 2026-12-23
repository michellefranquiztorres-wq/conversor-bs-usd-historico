
import type { ExchangeRate } from '../exchange-rates/exchange-rates.model.ts';
import { Stack } from '../shared/structures/stack.js';

const numberFormat = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

interface ConversionState {
    amount: string;
    direction: string;
    result: string;
    rate: string;
}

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

    // Pilas para deshacer y rehacer conversiones.
    const undoStack = new Stack<ConversionState>();
    const redoStack = new Stack<ConversionState>();

    function getCurrentState(): ConversionState {
        return {
            amount: amountInput.value,
            direction: direction.value,
            result: result.textContent ?? '',
            rate: rateUsed.textContent ?? '',
        };
    }

    function restoreState(state: ConversionState): void {
        amountInput.value = state.amount;
        direction.value = state.direction;
        result.textContent = state.result;
        rateUsed.textContent = state.rate;
        conversionError.textContent = '';
    }

    // Controles visibles para deshacer y rehacer.
    const controls = document.createElement('div');
    controls.className = 'conversion-history-controls';

    const undoButton = document.createElement('button');
    undoButton.type = 'button';
    undoButton.textContent = 'Deshacer (Ctrl + Z)';
    undoButton.disabled = true;

    const redoButton = document.createElement('button');
    redoButton.type = 'button';
    redoButton.textContent = 'Rehacer (Ctrl + Y)';
    redoButton.disabled = true;

    controls.append(undoButton, redoButton);

    document.querySelector('.result')?.appendChild(controls);

    function updateButtons(): void {
        undoButton.disabled = undoStack.isEmpty();
        redoButton.disabled = redoStack.isEmpty();
    }

    function undo(): void {
        const previousState = undoStack.pop();

        if (previousState === undefined) return;

        redoStack.push(getCurrentState());
        restoreState(previousState);
        updateButtons();
    }

    function redo(): void {
        const nextState = redoStack.pop();

        if (nextState === undefined) return;

        undoStack.push(getCurrentState());
        restoreState(nextState);
        updateButtons();
    }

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

        const previousState = getCurrentState();

        const isUsdToVes = direction.value === 'USD-VES';

        const converted = isUsdToVes
            ? amount * currentRate.rate
            : amount / currentRate.rate;

        undoStack.push(previousState);
        redoStack.clear();

        result.textContent = `${numberFormat.format(converted)} ${isUsdToVes ? 'VES' : 'USD'
            }`;

        rateUsed.textContent =
            `Tasa utilizada: 1 USD = ${numberFormat.format(currentRate.rate)} VES`;

        updateButtons();
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        convert();
    });

    undoButton.addEventListener('click', undo);
    redoButton.addEventListener('click', redo);

    // Atajos de teclado.
    document.addEventListener('keydown', (event) => {
        const isMac = navigator.platform.toUpperCase().includes('MAC');
        const modifier = isMac ? event.metaKey : event.ctrlKey;

        if (!modifier || event.altKey) return;

        if (event.key.toLowerCase() === 'z' && !event.shiftKey) {
            event.preventDefault();
            undo();
        }

        if (
            event.key.toLowerCase() === 'y' ||
            (event.key.toLowerCase() === 'z' && event.shiftKey)
        ) {
            event.preventDefault();
            redo();
        }
    });

    direction.addEventListener('change', () => {
        conversionError.textContent = '';
    });
}
