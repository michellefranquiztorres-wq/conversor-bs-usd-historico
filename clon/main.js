
const DEMO_RATE = 365.50;

const historyData = [
    { date: "29/11/2026", rate: 365.50 },
    { date: "28/11/2026", rate: 364.80 },
    { date: "27/11/2026", rate: 363.90 },
    { date: "26/11/2026", rate: 362.75 },
    { date: "25/11/2026", rate: 361.20 }
];

let from = "USD";
let to = "VES";

// Elementos del conversor
const amountInput = document.getElementById("amount");
const resultInput = document.getElementById("result");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const rateInfo = document.getElementById("rateInfo");

// Navegación entre pantallas
function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const target = document.getElementById(screenId);

    if (target) {
        target.classList.add("active");
    }

    const navButton = document.querySelector(
        `.nav-btn[data-screen="${screenId}"]`
    );

    if (navButton) {
        navButton.classList.add("active");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Navegación del menú
document.querySelectorAll(".nav-btn").forEach(button => {
    console.log("Botón detectado:", button.dataset.screen);

    button.addEventListener("click", () => {
        showScreen(button.dataset.screen);
    });
});

// Formatear números
function formatNumber(number) {
    return new Intl.NumberFormat("es-VE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(number);
}

// Conversión
function convert() {
    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount < 0) {
        resultInput.value = "";
        rateInfo.textContent = "Introduce una cantidad válida.";
        return;
    }

    let result;

    if (from === "USD" && to === "VES") {
        result = amount * DEMO_RATE;
    } else {
        result = amount / DEMO_RATE;
    }

    resultInput.value = formatNumber(result);

    rateInfo.textContent =
        `Tasa de demostración: 1 USD = ${formatNumber(DEMO_RATE)} VES`;
}

// Intercambiar monedas
function swapCurrencies() {
    [from, to] = [to, from];

    fromCurrency.textContent = `${from} ▾`;
    toCurrency.textContent = to;

    convert();
}

document.getElementById("convertBtn").addEventListener("click", convert);

amountInput.addEventListener("input", convert);

document.getElementById("swapCurrencies").addEventListener(
    "click",
    swapCurrencies
);

// Simular selección de moneda de origen
fromCurrency.addEventListener("click", swapCurrencies);

// Construir listado histórico
const historyBody = document.getElementById("historyBody");

historyBody.innerHTML = historyData.map(item => `
  <tr>
    <td>${item.date}</td>
    <td>USD / VES</td>
    <td>${formatNumber(item.rate)}</td>
    <td>
      <button class="detail-btn" data-detail="${item.date}">
        Ver
      </button>
    </td>
  </tr>
`).join("");

// Abrir detalle del histórico
historyBody.addEventListener("click", event => {
    const button = event.target.closest("[data-detail]");

    if (!button) return;

    const selectedDate = button.dataset.detail;
    const record = historyData.find(item => item.date === selectedDate);

    if (!record) return;

    document.getElementById("detailDate").textContent =
        `Fecha: ${record.date}`;

    document.getElementById("detailRate").textContent =
        `${formatNumber(record.rate)} VES`;

    showScreen("detalle");
});

// Regresar al listado
document.getElementById("backToList").addEventListener("click", () => {
    showScreen("listado");
});

// Inicializar
convert();
