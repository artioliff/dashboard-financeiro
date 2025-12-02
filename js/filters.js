// js/filters.js
(function () {
  const elStartDate = document.getElementById("filterStartDate");
  const elEndDate = document.getElementById("filterEndDate");
  const elCategory = document.getElementById("filterCategory");
  const elType = document.getElementById("filterType");
  const elCurrency = document.getElementById("filterCurrency");
  const elSearch = document.getElementById("transactionsSearch");
  const elReset = document.getElementById("btnResetFilters");
  const elExport = document.getElementById("btnExportCsv");
  const elLineMode = document.getElementById("lineChartMode");

  function getCurrentFilters() {
    return {
      startDate: elStartDate?.value || "",
      endDate: elEndDate?.value || "",
      categoria: elCategory?.value || "all",
      tipo: elType?.value || "all",
      currency: elCurrency?.value || "BRL",
      searchText: elSearch?.value?.trim() || "",
      lineMode: elLineMode?.value || "daily",
    };
  }

  function onFiltersChange(callback) {
    const handler = () => {
      if (typeof callback === "function") {
        callback(getCurrentFilters());
      }
    };

    [elStartDate, elEndDate, elCategory, elType, elCurrency, elSearch, elLineMode]
      .forEach((el) => {
        if (el) {
          const evt = el === elSearch ? "input" : "change";
          el.addEventListener(evt, handler);
        }
      });

    if (elReset) {
      elReset.addEventListener("click", () => {
        if (elStartDate) elStartDate.value = "";
        if (elEndDate) elEndDate.value = "";
        if (elCategory) elCategory.value = "all";
        if (elType) elType.value = "all";
        if (elCurrency) elCurrency.value = "BRL";
        if (elSearch) elSearch.value = "";
        if (elLineMode) elLineMode.value = "daily";
        handler();
      });
    }
  }

  function onExportClick(callback) {
    if (!elExport) return;
    elExport.addEventListener("click", () => {
      if (typeof callback === "function") {
        callback(getCurrentFilters());
      }
    });
  }

  function exportToCsv(transactions, displayCurrency) {
    if (!transactions || transactions.length === 0) {
      alert("Não há transações para exportar.");
      return;
    }

    const header = [
      "id",
      "descricao",
      "categoria",
      "tipo",
      "data",
      "valor",
      "moeda_original",
      "moeda_exibicao",
      "valor_convertido",
      "status",
    ];

    const rows = transactions.map((t) => {
      const converted = Api.convertAmount(t.valor, t.moeda, displayCurrency);
      return [
        t.id,
        t.descricao,
        t.categoria,
        t.tipo,
        t.data,
        t.valor.toFixed(2),
        t.moeda,
        displayCurrency,
        converted.toFixed(2),
        t.status,
      ];
    });

    const lines = [header.join(";")].concat(
      rows.map((r) => r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(";"))
    );

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `dashboard-financeiro-${displayCurrency.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  window.Filters = {
    getCurrentFilters,
    onFiltersChange,
    onExportClick,
    exportToCsv,
  };
})();