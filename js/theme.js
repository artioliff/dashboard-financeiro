// js/theme.js
(function () {
  const THEME_KEY = "df20_theme";
  const themeLink = document.getElementById("themeStylesheet");
  const btnToggleTheme = document.getElementById("btnToggleTheme");

  function applyTheme(theme) {
    if (!themeLink) return;

    if (theme === "light") {
      themeLink.setAttribute("href", "css/dashboard-light.css");
      themeLink.dataset.theme = "light";
      if (btnToggleTheme) {
        btnToggleTheme.querySelector(".sidebar__theme-icon").textContent = "☀️";
        btnToggleTheme.querySelector(".sidebar__theme-label").textContent =
          "Tema claro";
      }
    } else {
      themeLink.setAttribute("href", "css/dashboard-dark.css");
      themeLink.dataset.theme = "dark";
      if (btnToggleTheme) {
        btnToggleTheme.querySelector(".sidebar__theme-icon").textContent = "🌙";
        btnToggleTheme.querySelector(".sidebar__theme-label").textContent =
          "Tema escuro";
      }
    }
  }

  function getCurrentTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;

    // Preferência do sistema
    const prefersDark = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    return prefersDark ? "dark" : "light";
  }

  function toggleTheme() {
    const current = getCurrentTheme();
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  // Expor utilitário global se precisar
  window.Theme = {
    applyTheme,
    getCurrentTheme,
    toggleTheme,
  };

  // Inicializar
  document.addEventListener("DOMContentLoaded", () => {
    const current = getCurrentTheme();
    applyTheme(current);

    if (btnToggleTheme) {
      btnToggleTheme.addEventListener("click", toggleTheme);
    }
  });
})();