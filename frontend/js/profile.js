/* =========================================================
   profile.js — Profile page interactions
   ========================================================= */
(function () {
  "use strict";

  function init() {
    if (document.body.getAttribute("data-page") !== "profile") return;

    document.querySelectorAll("[data-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var row = btn.closest("tr");
        window.App.modal({
          title: "Delete this resume?",
          body: "The file and its analysis will be permanently removed from your workspace.",
          confirm: "Delete file",
          onConfirm: function () {
            row.remove();
            window.App.toast("Resume deleted", "success");
          },
        });
      });
    });

    var del = document.getElementById("deleteAccount");
    if (del) {
      del.addEventListener("click", function () {
        window.App.modal({
          title: "Delete your account?",
          body: "This removes all resumes, analyses and recommendations. This action cannot be undone.",
          confirm: "Yes, delete",
          onConfirm: function () { window.App.toast("Account deletion scheduled", "error"); },
        });
      });
    }

    document.querySelectorAll(".switch input:not([data-theme-switch])").forEach(function (sw) {
      sw.addEventListener("change", function () {
        window.App.toast("Preference " + (sw.checked ? "enabled" : "disabled"), "info");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
