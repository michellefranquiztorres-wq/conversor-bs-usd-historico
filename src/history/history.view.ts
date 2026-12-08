
import type { ExchangeRate } from '../exchange-rates/exchange-rates.model.ts';

const numberFormat = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function startHistoryView(
    getRates: () => ExchangeRate[],
): () => void {
    const historyList = document.querySelector<HTMLElement>(
        '#history-list',
    )!;

    const historyError = document.querySelector<HTMLElement>(
        '#history-error',
    )!;

    function renderHistory(): void {
        const history = getRates()
            .filter(
                (item) =>
                    item.baseCurrencyId === 1 &&
                    item.quoteCurrencyId === 2,
            )
            .sort(
                (a, b) =>
                    b.rateDate.localeCompare(a.rateDate) || b.id - a.id,
            );

        historyList.replaceChildren();

        if (history.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 3;
            cell.textContent = 'No hay tasas históricas registradas.';
            row.append(cell);
            historyList.append(row);
            return;
        }

        for (const item of history.slice(0, 50)) {
            const row = document.createElement('tr');

            const dateCell = document.createElement('td');
            dateCell.textContent = new Date(
                `${item.rateDate}T00:00:00`,
            ).toLocaleDateString('es-VE');

            const rateCell = document.createElement('td');
            rateCell.textContent = numberFormat.format(item.rate);

            const sourceCell = document.createElement('td');
            sourceCell.textContent = `Fuente ${item.sourceId}`;

            row.append(dateCell, rateCell, sourceCell);
            historyList.append(row);
        }
    }

    historyError.textContent = '';
    renderHistory();

    return renderHistory;
}
