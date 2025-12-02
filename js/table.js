// js/table.js
(function () {
  let currentSortKey = null;
  let currentSortDir = "asc"; // 'asc' ou 'desc'

  function sortTransactions(transactions, sortKey, sortDir) {
    const sorted = [...transactions];
    sorted.sort((a, b) => {
      let v1 = a[sortKey];
      let v2 = b[sortKey];

      if (sortKey === "valor") {
        v1 = Number(v1);
        v2 = Number(v2);
      } else if (sortKey === "data") {
        v1 = new Date(v1).getTime();
        v2 = new Date(v2).getTime();
      } else {
        v1 = String(v1).toLowerCase();
        v2 = String(v2).toLowerCase();
      }

      if (v1 < v2) return sortDir === "asc" ? -1 : 1;
      if (v1 > v2) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }

  function renderTable(transactions, displayCurrency) {
    const tbody = document.querySelector("#transactionsTable tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    transactions.forEach((t) => {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = t.id;

      const tdDesc = document.createElement("td");
      tdDesc.textContent = t.descricao;

      const tdCat = document.createElement("td");
      tdCat.textContent = t.categoria;

      const tdTipo = document.createElement("td");
      tdTipo.textContent = t.tipo === "receita" ? "Receita" : "Despesa";

      const tdData = document.createElement("td");
      // data já está em YYYY-MM-DD; se quiser, pode formatar
      tdData.textContent = t.data;

      const tdValor = document.createElement("td");
      const converted = Api.convertAmount(t.valor, t.moeda, displayCurrency);
      tdValor.textContent = UI.formatCurrency(converted, displayCurrency);

      const tdMoeda = document.createElement("td");
      tdMoeda.textContent = t.moeda;

      const tdStatus = document.createElement("td");
      const spanStatus = document.createElement("span");
      spanStatus.textContent = t.status === "pago" ? "Pago" : "Pendente";
      spanStatus.classList.add(
        "badge",
        t.status === "pago" ? "badge--success" : "badge--pending"
      );
      tdStatus.appendChild(spanStatus);

      tr.appendChild(tdId);
      tr.appendChild(tdDesc);
      tr.appendChild(tdCat);
      tr.appendChild(tdTipo);
      tr.appendChild(tdData);
      tr.appendChild(tdValor);
      tr.appendChild(tdMoeda);
      tr.appendChild(tdStatus);

      tbody.appendChild(tr);
    });
  }

  function attachSortHandlers(callbackOnSort) {
    const headers = document.querySelectorAll(
      "#transactionsTable thead th[data-sort-key]"
    );

    headers.forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sortKey;
        if (!key) return;

        if (currentSortKey === key) {
          currentSortDir = currentSortDir === "asc" ? "desc" : "asc";
        } else {
          currentSortKey = key;
          currentSortDir = "asc";
        }

        if (typeof callbackOnSort === "function") {
          callbackOnSort({ sortKey: currentSortKey, sortDir: currentSortDir });
        }
      });
    });
  }

  function getSortState() {
    return { sortKey: currentSortKey, sortDir: currentSortDir };
  }

  window.Table = {
    renderTable,
    sortTransactions,
    attachSortHandlers,
    getSortState,
  };
})();