
import type { ExchangeRate } from '../exchange-rates/exchange-rates.model.ts';

export function startChartsView(
    getRates: () => ExchangeRate[],
): () => void {
    const canvas = document.querySelector<HTMLCanvasElement>(
        '#history-chart',
    )!;

    const chartMessage = document.querySelector<HTMLElement>(
        '#chart-message',
    )!;

    function drawChart(): void {
        const context = canvas.getContext('2d');

        if (!context) {
            chartMessage.textContent = 'No se pudo dibujar el gráfico.';
            return;
        }

        const history = getRates()
            .filter(
                (item) =>
                    item.baseCurrencyId === 1 &&
                    item.quoteCurrencyId === 2,
            )
            .sort((a, b) => a.rateDate.localeCompare(b.rateDate))
            .slice(-30);

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;

        context.scale(pixelRatio, pixelRatio);
        context.clearRect(0, 0, width, height);

        if (history.length < 2) {
            chartMessage.textContent =
                'Se necesitan al menos dos tasas para mostrar el gráfico.';
            return;
        }

        chartMessage.textContent = '';

        const padding = 35;
        const values = history.map((item) => item.rate);
        const minimum = Math.min(...values);
        const maximum = Math.max(...values);
        const difference = maximum - minimum || 1;

        context.strokeStyle = '#dce5f0';
        context.lineWidth = 1;

        for (let i = 0; i < 5; i += 1) {
            const y = padding + (i * (height - padding * 2)) / 4;
            context.beginPath();
            context.moveTo(padding, y);
            context.lineTo(width - padding, y);
            context.stroke();
        }

        context.strokeStyle = '#1769d2';
        context.lineWidth = 3;
        context.lineJoin = 'round';
        context.lineCap = 'round';
        context.beginPath();

        history.forEach((item, index) => {
            const x =
                padding +
                (index * (width - padding * 2)) / (history.length - 1);

            const y =
                height -
                padding -
                ((item.rate - minimum) / difference) *
                (height - padding * 2);

            if (index === 0) {
                context.moveTo(x, y);
            } else {
                context.lineTo(x, y);
            }
        });

        context.stroke();
    }

    drawChart();

    return drawChart;
}
