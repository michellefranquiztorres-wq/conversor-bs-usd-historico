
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

function startCsvControls(): void {
    const fileInput = document.querySelector<HTMLInputElement>(
        '#csv-file',
    )!;

    const importButton = document.querySelector<HTMLButtonElement>(
        '#csv-import',
    )!;

    const exportButton = document.querySelector<HTMLButtonElement>(
        '#csv-export',
    )!;

    const message = document.querySelector<HTMLElement>(
        '#csv-message',
    )!;

    importButton.addEventListener('click', async () => {
        const file = fileInput.files?.[0];

        if (!file) {
            message.textContent = 'Selecciona primero un archivo CSV.';
            return;
        }

        if (!file.name.toLowerCase().endsWith('.csv')) {
            message.textContent = 'El archivo debe tener extensión .csv.';
            return;
        }

        try {
            message.textContent = 'Importando conversiones...';
            importButton.disabled = true;

            const csv = await file.text();

            const response = await fetch('/api/conversions/import', {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/csv',
                },
                body: csv,
            });

            const data = await response.json() as {
                imported: number;
                errors: { line: number; message: string }[];
            };

            if (!response.ok && response.status !== 207) {
                throw new Error('No se pudo importar el archivo.');
            }

            const errorDetails = data.errors
                .map((error) => `Línea ${error.line}: ${error.message}`)
                .join(' | ');

            message.textContent = data.errors.length > 0
                ? `Importadas: ${data.imported}. Errores: ${errorDetails}`
                : `Importación completada: ${data.imported} conversiones.`;

            if (data.imported > 0) {
                fileInput.value = '';
            }
        } catch (error) {
            message.textContent = error instanceof Error
                ? error.message
                : 'Error al importar el archivo.';
        } finally {
            importButton.disabled = false;
        }
    });

    exportButton.addEventListener('click', async () => {
        try {
            message.textContent = 'Preparando archivo CSV...';
            exportButton.disabled = true;

            const response = await fetch('/api/conversions/export');

            if (!response.ok) {
                throw new Error('No se pudo exportar el archivo.');
            }

            const csv = await response.blob();
            const url = URL.createObjectURL(csv);
            const link = document.createElement('a');

            link.href = url;
            link.download = 'conversiones.csv';
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);
            message.textContent = 'Archivo CSV exportado correctamente.';
        } catch (error) {
            message.textContent = error instanceof Error
                ? error.message
                : 'Error al exportar el archivo.';
        } finally {
            exportButton.disabled = false;
        }
    });
}

startCsvControls();

window.addEventListener('resize', drawChart);

void loadRates();
