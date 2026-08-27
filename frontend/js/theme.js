/* =========================================================
   theme.js — Dark / Light mode with LocalStorage persistence
   Loaded early (before body render) to avoid theme flashing.
   ========================================================= */
(function () {
  "use strict";

  var KEY = "ara-theme";

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function systemPref() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {
      /* storage disabled */
    }
    document.querySelectorAll("[data-theme-icon]").forEach(function (el) {
      el.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    });
    document.querySelectorAll("[data-theme-switch]").forEach(function (el) {
      el.checked = theme === "dark";
    });
  }

  var Theme = {
    get: function () {
      return document.documentElement.getAttribute("data-theme") || "light";
    },
    set: apply,
    toggle: function () {
      apply(Theme.get() === "dark" ? "light" : "dark");
      return Theme.get();
    },
    init: function () {
      apply(Theme.get());
      document.addEventListener("click", function (e) {
        if (e.target.closest("[data-theme-toggle]")) Theme.toggle();
      });
      document.addEventListener("change", function (e) {
        var sw = e.target.closest("[data-theme-switch]");
        if (sw) apply(sw.checked ? "dark" : "light");
      });
    },
  };

  /* Apply immediately (no flash), then wire up controls on DOM ready */
  apply(stored() || systemPref());
  window.Theme = Theme;
  document.addEventListener("DOMContentLoaded", Theme.init);
})();
