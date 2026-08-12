/* =========================================================
   profile.js — Profile page interactions
   ========================================================= */

(function () {
  "use strict";

  function getUserName() {
    /*
     * First try the user saved in localStorage
     * after login.
     */
    var storedUser = window.App.getStoredUser();

    if (storedUser) {
      return (
        storedUser.name ||
        storedUser.full_name ||
        storedUser.fullName ||
        storedUser.username ||
        ""
      );
    }

    /*
     * Fallback to App.user
     */
    if (window.App && window.App.user) {
      return window.App.user.name || "";
    }

    return "";
  }

  function getInitials(name) {
    if (!name) {
      return "--";
    }

    var parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }

  function loadProfileUser() {
    var name = getUserName();

    var profileName =
      document.getElementById("profileName");

    var profileInitials =
      document.getElementById("profileInitials");

    if (!name) {
      console.warn("No logged-in user found.");
      return;
    }

    /*
     * Change ONLY the user's name and initials.
     * Everything else remains as it is.
     */

    if (profileName) {
      profileName.textContent = name;
    }

    if (profileInitials) {
      profileInitials.textContent = getInitials(name);
    }
  }

  function init() {
    if (
      document.body.getAttribute("data-page") !== "profile"
    ) {
      return;
    }

    /* Load logged-in user's name */
    loadProfileUser();

    /* -----------------------------------------------------
       Delete Resume
       ----------------------------------------------------- */

    document
      .querySelectorAll("[data-delete]")
      .forEach(function (btn) {

        btn.addEventListener("click", function () {

          var row = btn.closest("tr");

          window.App.modal({
            title: "Delete this resume?",
            body:
              "The file and its analysis will be permanently removed from your workspace.",
            confirm: "Delete file",

            onConfirm: function () {

              row.remove();

              window.App.toast(
                "Resume deleted",
                "success"
              );

            }
          });

        });

      });


    /* -----------------------------------------------------
       Delete Account
       ----------------------------------------------------- */

    var del =
      document.getElementById("deleteAccount");

    if (del) {

      del.addEventListener("click", function () {

        window.App.modal({
          title: "Delete your account?",
          body:
            "This removes all resumes, analyses and recommendations. This action cannot be undone.",
          confirm: "Yes, delete",

          onConfirm: function () {

            window.App.toast(
              "Account deletion scheduled",
              "error"
            );

          }
        });

      });

    }


    /* -----------------------------------------------------
       Settings switches
       ----------------------------------------------------- */

    document
      .querySelectorAll(
        ".switch input:not([data-theme-switch])"
      )
      .forEach(function (sw) {

        sw.addEventListener("change", function () {

          window.App.toast(
            "Preference " +
              (sw.checked
                ? "enabled"
                : "disabled"),
            "info"
          );

        });

      });

  }

  document.addEventListener(
    "DOMContentLoaded",
    init
  );

})();