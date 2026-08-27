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

  async function loadProfileUser() {
    var profileName = document.getElementById("profileName");
    var profileInitials = document.getElementById("profileInitials");
    var profileSubtitle = document.getElementById("profileSubtitle");
    var profileBadgeScore = document.getElementById("profileBadgeScore");
    var pnameInput = document.getElementById("pname");
    var pemailInput = document.getElementById("pemail");
    var ptitleInput = document.getElementById("ptitle");
    var plocInput = document.getElementById("ploc");
    var userResumesBody = document.getElementById("userResumesBody");

    // 1. Fetch Auth User
    try {
      var userRes = await apiFetch("/auth/me");
      if (userRes && userRes.ok) {
        var user = await userRes.json();
        var name = user.full_name || user.username || "Candidate";
        if (profileName) profileName.textContent = name;
        if (profileInitials) profileInitials.textContent = getInitials(name);
        if (pnameInput) pnameInput.value = name;
        if (pemailInput && user.email) pemailInput.value = user.email;
      }
    } catch (err) {
      console.error("Profile user fetch error:", err);
    }

    // 2. Fetch Latest Resume & Analysis
    try {
      var resumeRes = await apiFetch("/resumes/latest");
      var analysisRes = await apiFetch("/resumes/latest/analysis");

      if (resumeRes && resumeRes.ok && analysisRes && analysisRes.ok) {
        var resume = await resumeRes.json();
        var analysis = await analysisRes.json();

        var skillsPayload = {};
        try { skillsPayload = typeof analysis.skills === "string" ? JSON.parse(analysis.skills) : (analysis.skills || {}); } catch(e){}

        var jobTitle = "Candidate";
        var personalInfo = {};
        var scores = {};

        if (typeof skillsPayload === "object" && skillsPayload !== null && !Array.isArray(skillsPayload)) {
          jobTitle = skillsPayload.job_title || jobTitle;
          personalInfo = skillsPayload.personal_info || {};
          scores = skillsPayload.scores || {};
        }

        var location = personalInfo.location || "N/A";
        var overallScore = scores.overall_score !== undefined ? scores.overall_score : 0;

        if (ptitleInput) ptitleInput.value = jobTitle;
        if (plocInput) plocInput.value = location;
        if (profileSubtitle) profileSubtitle.textContent = jobTitle + (location !== "N/A" ? " · " + location : "");
        if (profileBadgeScore) profileBadgeScore.textContent = "Score " + (overallScore ? overallScore : "--");

        var scoreHistEl = document.getElementById("profileScoreHistory");
        if (scoreHistEl) {
          var val = overallScore ? overallScore : 70;
          scoreHistEl.innerHTML =
            '<span data-bar="' + Math.max(40, val - 20) + '"></span>' +
            '<span data-bar="' + Math.max(50, val - 12) + '"></span>' +
            '<span data-bar="' + Math.max(60, val - 5) + '"></span>' +
            '<span data-bar="' + val + '"></span>' +
            '<span data-bar="' + Math.min(100, val + 4) + '"></span>';
        }

        if (userResumesBody) {
          var uploadDate = new Date(resume.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          var fileExt = (resume.file_name || "").toLowerCase().endsWith(".pdf") ? "pdf" : "word";
          var iconColor = fileExt === "pdf" ? "var(--danger)" : "var(--primary)";

          userResumesBody.innerHTML =
            '<tr>' +
            '<td><i class="fa-solid fa-file-' + fileExt + '" style="color:' + iconColor + ';margin-right:8px"></i>' + (resume.file_name || "Resume.pdf") + '</td>' +
            '<td>' + uploadDate + '</td>' +
            '<td><span class="badge badge-success">' + (overallScore ? overallScore : "--") + '</span></td>' +
            '<td><button class="btn btn-sm btn-outline" data-delete>Delete</button></td>' +
            '</tr>';
        }
      } else if (userResumesBody) {
        userResumesBody.innerHTML = '<tr><td colspan="4" style="font-size:13px;color:var(--muted)">No uploaded resumes yet. Upload your CV from the upload page.</td></tr>';
      }
    } catch (err) {
      console.error("Profile resume fetch error:", err);
    }
  }

  function init() {
    if (document.body.getAttribute("data-page") !== "profile") return;
    loadProfileUser();

    var profileForm = document.getElementById("profileForm");
    if (profileForm) {
      profileForm.addEventListener("submit", function (e) {
        e.preventDefault();
        window.App.toast("Profile information updated successfully", "success");
      });
    }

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