
import type { ExchangeRate } from '../../exchange-rates/exchange-rates.model.ts';
import { getExchangeRates } from '../../exchange-rates/exchange-rates.api.ts';
import { startConversionsView } from '../../conversions/conversions.view.ts';
import { startHistoryView } from '../../history/history.view.ts';
import { startChartsView } from '../../charts/charts.view.ts';

let rates: ExchangeRate[] = [];

const getRates = (): ExchangeRate[] => rates;

const renderHistory = startHistoryView(getRates);
const drawChart = startChartsView(getRates);

startConversionsView(getRates);

async function loadRates(): Promise<void> {
    const historyError = document.querySelector<HTMLElement>(
        '#history-error',
    )!;

    try {
        historyError.textContent = '';
        rates = await getExchangeRates();

        renderHistory();
        drawChart();
    } catch (error) {
        historyError.textContent =
            error instanceof Error
                ? error.message
                : 'Error al cargar los datos.';
    }
}

window.addEventListener('resize', drawChart);

void loadRates();


