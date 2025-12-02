// js/ui.js
(function () {
  function formatCurrency(value, currency) {
    try {
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      // fallback
      return `${currency} ${value.toFixed(2)}`;
    }
  }

  function formatPercent(value) {
    return `${value.toFixed(1)}%`;
  }

  function updateKPIs(summary, displayCurrency) {
    const {
      totalReceita,
      totalDespesa,
      saldo,
      ticketMedio,
      crescimentoPercent,
    } = summary;

    const elRevenue = document.getElementById("kpiRevenue");
    const elExpenses = document.getElementById("kpiExpenses");
    const elBalance = document.getElementById("kpiBalance");
    const elAvg = document.getElementById("kpiAverageTicket");
    const elGrowth = document.getElementById("kpiGrowth");
    const elGrowthBadge = document.getElementById("kpiGrowthBadge");
    const elRevenueTrend = document.getElementById("kpiRevenueTrend");
    const elExpensesTrend = document.getElementById("kpiExpensesTrend");
    const elBalanceStatus = document.getElementById("kpiBalanceStatus");

    if (elRevenue) {
      elRevenue.textContent = formatCurrency(totalReceita, displayCurrency);
    }
    if (elExpenses) {
      elExpenses.textContent = formatCurrency(totalDespesa, displayCurrency);
    }
    if (elBalance) {
      elBalance.textContent = formatCurrency(saldo, displayCurrency);
    }
    if (elAvg) {
      elAvg.textContent = formatCurrency(ticketMedio || 0, displayCurrency);
    }
    if (elGrowth) {
      elGrowth.textContent = formatPercent(crescimentoPercent || 0);
    }

    // crescimento badge
    if (elGrowthBadge) {
      elGrowthBadge.classList.remove(
        "kpi-card__badge--positive",
        "kpi-card__badge--negative",
        "kpi-card__badge--neutral"
      );
      if (crescimentoPercent > 5) {
        elGrowthBadge.textContent = "Em crescimento";
        elGrowthBadge.classList.add("kpi-card__badge--positive");
      } else if (crescimentoPercent < -5) {
        elGrowthBadge.textContent = "Em queda";
        elGrowthBadge.classList.add("kpi-card__badge--negative");
      } else {
        elGrowthBadge.textContent = "Sem variação";
        elGrowthBadge.classList.add("kpi-card__badge--neutral");
      }
    }

    // trends simples (placeholder: baseados em crescimento geral)
    if (elRevenueTrend) {
      elRevenueTrend.textContent =
        crescimentoPercent >= 0
          ? `+${Math.max(1, Math.round(crescimentoPercent / 2))}%`
          : `${Math.round(crescimentoPercent / 2)}%`;
      elRevenueTrend.classList.toggle(
        "kpi-card__trend--up",
        crescimentoPercent >= 0
      );
      elRevenueTrend.classList.toggle(
        "kpi-card__trend--down",
        crescimentoPercent < 0
      );
    }

    if (elExpensesTrend) {
      // só estilo visual, sem cálculo real aqui
      elExpensesTrend.textContent =
        crescimentoPercent >= 0 ? "+3%" : "-3%";
      elExpensesTrend.classList.toggle(
        "kpi-card__trend--down",
        crescimentoPercent >= 0
      );
      elExpensesTrend.classList.toggle(
        "kpi-card__trend--up",
        crescimentoPercent < 0
      );
    }

    if (elBalanceStatus) {
      elBalanceStatus.classList.remove(
        "kpi-card__badge--positive",
        "kpi-card__badge--negative",
        "kpi-card__badge--neutral"
      );

      if (saldo > 0) {
        elBalanceStatus.textContent = "Saudável";
        elBalanceStatus.classList.add("kpi-card__badge--positive");
      } else if (saldo < 0) {
        elBalanceStatus.textContent = "Crítico";
        elBalanceStatus.classList.add("kpi-card__badge--negative");
      } else {
        elBalanceStatus.textContent = "Estável";
        elBalanceStatus.classList.add("kpi-card__badge--neutral");
      }
    }
  }

  function updateTransactionsCount(count) {
    const el = document.getElementById("transactionsCount");
    if (!el) return;
    el.textContent =
      count === 1
        ? "1 transação encontrada"
        : `${count} transações encontradas`;
  }

  // Expor global
  window.UI = {
    formatCurrency,
    updateKPIs,
    updateTransactionsCount,
  };
})();