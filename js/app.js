// js/app.js
(function () {
  let allTransactions = [];
  let filteredTransactions = [];

  function applyAll(filters, sortState) {
    // 1. Filtrar
    filteredTransactions = Api.filterTransactions(allTransactions, filters);

    // 2. Ordenar
    if (sortState && sortState.sortKey) {
      filteredTransactions = Table.sortTransactions(
        filteredTransactions,
        sortState.sortKey,
        sortState.sortDir
      );
    }

    // 3. KPIs
    const summary = Api.summarizeTransactions(
      filteredTransactions,
      filters.currency
    );
    UI.updateKPIs(summary, filters.currency);
    UI.updateTransactionsCount(filteredTransactions.length);

    // 4. Tabela
    Table.renderTable(filteredTransactions, filters.currency);

    // 5. Gráficos
    Charts.updateCharts(
      filteredTransactions,
      filters.currency,
      filters.lineMode
    );
  }

  function init() {
    allTransactions = Api.getAllTransactions();

    // Estado inicial de filtros
    const initialFilters = Filters.getCurrentFilters();

    // Sort handlers
    Table.attachSortHandlers(({ sortKey, sortDir }) => {
      const filters = Filters.getCurrentFilters();
      applyAll(filters, { sortKey, sortDir });
    });

    // Filters change
    Filters.onFiltersChange((filters) => {
      const sortState = Table.getSortState();
      applyAll(filters, sortState);
    });

    // Export CSV
    Filters.onExportClick((filters) => {
      Filters.exportToCsv(filteredTransactions, filters.currency);
    });

    // Primeira renderização
    applyAll(initialFilters, Table.getSortState());
  }

  document.addEventListener("DOMContentLoaded", init);

  window.App = {
    init,
  };
})();