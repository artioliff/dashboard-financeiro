// js/charts.js
(function () {
  let lineChartInstance = null;
  let barChartInstance = null;
  let pieChartInstance = null;

  function destroyIfExists(chartInstance) {
    if (chartInstance && typeof chartInstance.destroy === "function") {
      chartInstance.destroy();
    }
  }

  function groupByDate(transactions, displayCurrency, mode) {
    const map = new Map();

    transactions.forEach((t) => {
      const dateObj = new Date(t.data);
      let key;
      if (mode === "monthly") {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        key = `${y}-${m}`;
      } else {
        key = t.data; // já está em YYYY-MM-DD
      }

      const valueConverted = Api.convertAmount(
        t.valor,
        t.moeda,
        displayCurrency
      );
      const prev = map.get(key) || 0;
      const delta = t.tipo === "receita" ? valueConverted : -valueConverted;
      map.set(key, prev + delta);
    });

    const labels = Array.from(map.keys()).sort();
    const data = labels.map((k) => map.get(k));

    return { labels, data };
  }

  function buildLineChart(ctx, transactions, displayCurrency, mode) {
    const { labels, data } = groupByDate(
      transactions,
      displayCurrency,
      mode
    );

    return new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Saldo",
            data,
            tension: 0.35,
            borderWidth: 2.2,
            pointRadius: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          x: {
            ticks: {
              autoSkip: true,
              maxTicksLimit: mode === "monthly" ? 12 : 10,
            },
          },
          y: {
            beginAtZero: false,
          },
        },
      },
    });
  }

  function buildBarChart(ctx, transactions, displayCurrency) {
    let totalReceita = 0;
    let totalDespesa = 0;

    transactions.forEach((t) => {
      const val = Api.convertAmount(t.valor, t.moeda, displayCurrency);
      if (t.tipo === "receita") totalReceita += val;
      else totalDespesa += val;
    });

    return new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Receitas", "Despesas"],
        datasets: [
          {
            data: [totalReceita, totalDespesa],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: {
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }

  function buildPieChart(ctx, transactions, displayCurrency) {
    const map = new Map();

    transactions.forEach((t) => {
      const val = Api.convertAmount(t.valor, t.moeda, displayCurrency);
      const prev = map.get(t.categoria) || 0;
      const delta = t.tipo === "receita" ? val : val; // para pizza, soma magnitude
      map.set(t.categoria, prev + delta);
    });

    const labels = Array.from(map.keys());
    const data = labels.map((k) => map.get(k));

    return new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "60%",
        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
    });
  }

  function updateCharts(transactions, displayCurrency, lineMode) {
    const lineCanvas = document.getElementById("lineChart");
    const barCanvas = document.getElementById("barChart");
    const pieCanvas = document.getElementById("pieChart");

    if (!lineCanvas || !barCanvas || !pieCanvas) return;

    destroyIfExists(lineChartInstance);
    destroyIfExists(barChartInstance);
    destroyIfExists(pieChartInstance);

    const lcCtx = lineCanvas.getContext("2d");
    const bcCtx = barCanvas.getContext("2d");
    const pcCtx = pieCanvas.getContext("2d");

    lineChartInstance = buildLineChart(
      lcCtx,
      transactions,
      displayCurrency,
      lineMode || "daily"
    );
    barChartInstance = buildBarChart(bcCtx, transactions, displayCurrency);
    pieChartInstance = buildPieChart(pcCtx, transactions, displayCurrency);
  }

  window.Charts = {
    updateCharts,
  };
})();