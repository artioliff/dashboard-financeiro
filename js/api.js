// js/api.js
(function () {
  const CATEGORIES = [
    "Alimentação",
    "Saúde",
    "Lazer",
    "Moradia",
    "Transporte",
  ];

  const TYPES = ["receita", "despesa"];
  const STATUSES = ["pago", "pendente"];
  const CURRENCIES = ["BRL", "USD", "EUR"];

  // Taxas de conversão aproximadas (pode ajustar depois)
  // Valores relativos a BRL
  const FX_RATES = {
    BRL: 1,
    USD: 0.19, // 1 BRL = 0.19 USD (aprox)
    EUR: 0.17, // 1 BRL = 0.17 EUR (aprox)
  };

  let TRANSACTIONS_CACHE = [];

  function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function randomDateWithinDays(daysBack = 90) {
    const now = new Date();
    const diff = Math.floor(Math.random() * daysBack);
    const d = new Date(now);
    d.setDate(now.getDate() - diff);
    return d;
  }

  function formatDateISO(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function generateFakeTransactions(count = 30) {
    const items = [];
    for (let i = 1; i <= count; i++) {
      const tipo = randomItem(TYPES);
      const categoria = randomItem(CATEGORIES);
      const moeda = randomItem(CURRENCIES);
      const data = randomDateWithinDays(90);
      const baseValue =
        tipo === "receita"
          ? Math.random() * 1500 + 200
          : Math.random() * 800 + 50;

      const status = randomItem(STATUSES);
      const descBase =
        tipo === "receita"
          ? ["Salário", "Freelance", "Investimento", "Bônus", "Venda online"]
          : [
              "Mercado",
              "Plano de saúde",
              "Cinema",
              "Aluguel",
              "Combustível",
              "Delivery",
            ];

      items.push({
        id: i,
        descricao: `${randomItem(descBase)} #${i}`,
        categoria,
        tipo,
        valor: Number(baseValue.toFixed(2)),
        data: formatDateISO(data),
        moeda,
        status,
      });
    }
    return items;
  }

  function initData() {
    if (TRANSACTIONS_CACHE.length === 0) {
      TRANSACTIONS_CACHE = generateFakeTransactions(
        Math.floor(Math.random() * 20) + 20 // 20–40 registros
      );
    }
  }

  function getAllTransactions() {
    initData();
    // retornar cópia para evitar mutação externa
    return TRANSACTIONS_CACHE.map((t) => ({ ...t }));
  }

  function convertAmount(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) return amount;

    const rateFrom = FX_RATES[fromCurrency] || 1;
    const rateTo = FX_RATES[toCurrency] || 1;

    // valor em BRL
    const inBRL = amount / rateFrom;
    // converter para destino
    return inBRL * rateTo;
  }

  function summarizeTransactions(transactions, displayCurrency) {
    let totalReceita = 0;
    let totalDespesa = 0;

    transactions.forEach((t) => {
      const converted = convertAmount(t.valor, t.moeda, displayCurrency);
      if (t.tipo === "receita") {
        totalReceita += converted;
      } else {
        totalDespesa += converted;
      }
    });

    const saldo = totalReceita - totalDespesa;
    const totalTransacoes = transactions.length;
    const ticketMedio =
      totalTransacoes > 0 ? (totalReceita + totalDespesa) / totalTransacoes : 0;

    // Cálculo simples de crescimento:
    // divide lista em duas metades por data
    let crescimentoPercent = 0;
    if (transactions.length > 4) {
      const sorted = [...transactions].sort(
        (a, b) => new Date(a.data) - new Date(b.data)
      );
      const mid = Math.floor(sorted.length / 2);
      const prev = sorted.slice(0, mid);
      const curr = sorted.slice(mid);

      const sumConv = (list) =>
        list.reduce(
          (acc, t) =>
            acc +
            (t.tipo === "receita"
              ? convertAmount(t.valor, t.moeda, displayCurrency)
              : -convertAmount(t.valor, t.moeda, displayCurrency)),
          0
        );

      const prevSaldo = sumConv(prev);
      const currSaldo = sumConv(curr);

      if (Math.abs(prevSaldo) > 1e-3) {
        crescimentoPercent = ((currSaldo - prevSaldo) / Math.abs(prevSaldo)) * 100;
      } else {
        crescimentoPercent = currSaldo !== 0 ? 100 : 0;
      }
    }

    return {
      totalReceita,
      totalDespesa,
      saldo,
      ticketMedio,
      crescimentoPercent,
      totalTransacoes,
    };
  }

  function filterTransactions(allTransactions, filters) {
    const {
      startDate,
      endDate,
      categoria,
      tipo,
      searchText,
    } = filters;

    return allTransactions.filter((t) => {
      let ok = true;

      if (startDate) {
        ok = ok && t.data >= startDate;
      }
      if (endDate) {
        ok = ok && t.data <= endDate;
      }
      if (categoria && categoria !== "all") {
        ok = ok && t.categoria === categoria;
      }
      if (tipo && tipo !== "all") {
        ok = ok && t.tipo === tipo;
      }
      if (searchText) {
        const txt = searchText.toLowerCase();
        ok = ok && t.descricao.toLowerCase().includes(txt);
      }

      return ok;
    });
  }

  // Expor global
  window.Api = {
    getAllTransactions,
    summarizeTransactions,
    convertAmount,
    filterTransactions,
    CATEGORIES,
    CURRENCIES,
  };
})();