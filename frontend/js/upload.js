/* =========================================================
   upload.js — Drag & drop resume upload connected to FastAPI
   ========================================================= */
(function () {
  "use strict";

  var ALLOWED = [".pdf", ".docx"];
  var MAX_MB = 10;

  function fmtSize(bytes) {
    return bytes < 1024 * 1024
      ? Math.round(bytes / 1024) + " KB"
      : (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function valid(file) {
    var name = file.name.toLowerCase();
    var okExt = ALLOWED.some(function (e) { return name.endsWith(e); });
    if (!okExt) return "Only PDF and DOCX files are supported.";
    if (file.size > MAX_MB * 1024 * 1024) return "File is larger than " + MAX_MB + "MB.";
    return null;
  }

  function init() {
    var zone = document.getElementById("dropzone");
    if (!zone) return;

    var input = document.getElementById("fileInput");
    var preview = document.getElementById("filePreview");
    var analyzeBtn = document.getElementById("analyzeBtn");
    var selectedFile = null;

    async function startUpload(file) {
      if (!file) return;

      var token = typeof getToken === "function" ? getToken() : (localStorage.getItem("access_token") || sessionStorage.getItem("access_token"));
      if (!token) {
        window.App.toast("Please log in first to analyze your resume.", "warning");
        setTimeout(function() { window.location.href = "login.html"; }, 1500);
        return;
      }

      if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="spinner"></span> Extracting & Analyzing with AI agents…';
      }

      var uploadStatusEl = document.getElementById("uploadStatus");
      if (uploadStatusEl) {
        uploadStatusEl.innerHTML = '<span class="badge badge-warning"><span class="spinner"></span> Analyzing with AI...</span> ' + fmtSize(file.size);
      }

      var formData = new FormData();
      formData.append("file", file);

      try {
        var res = await apiFetch("/resumes/upload", {
          method: "POST",
          body: formData
        });

        if (!res) {
          window.App.toast("Please log in to upload resumes.", "warning");
          if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze with AI';
          }
          return;
        }

        if (res.ok) {
          window.App.toast("Analysis complete — opening report...", "success");
          setTimeout(function() {
            window.location.href = "analysis.html";
          }, 500);
        } else {
          var errData = await res.json().catch(function() { return {}; });
          window.App.toast(errData.detail || "Failed to analyze resume.", "error");
          if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze with AI';
          }
        }
      } catch (err) {
        console.error("Upload error:", err);
        window.App.toast("Connection error. Please check your connection.", "error");
        if (analyzeBtn) {
          analyzeBtn.disabled = false;
          analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze with AI';
        }
      }
    }

    function handle(file) {
      var error = valid(file);
      if (error) return window.App.toast(error, "error");

      selectedFile = file;
      preview.hidden = false;
      preview.innerHTML =
        '<div class="file-row"><div class="file-icon"><i class="fa-solid fa-file-' +
        (file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "word") + '"></i></div>' +
        '<div style="flex:1;min-width:0"><strong style="font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis">' +
        file.name + "</strong>" +
        '<div class="stat-label" id="uploadStatus"><span class="badge badge-success"><i class="fa-solid fa-check"></i> File ready</span> ' + fmtSize(file.size) + '</div></div>' +
        '<button class="icon-btn" id="removeFile" type="button" aria-label="Remove file"><i class="fa-solid fa-xmark"></i></button></div>';

      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze with AI';
      }

      document.getElementById("removeFile").addEventListener("click", function (e) {
        e.stopPropagation();
        selectedFile = null;
        preview.hidden = true;
        preview.innerHTML = "";
        if (analyzeBtn) {
          analyzeBtn.disabled = true;
          analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze with AI';
        }
        input.value = "";
      });
    }

    zone.addEventListener("click", function (e) {
      if (e.target === input) return;
      input.click();
    });

    zone.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); }
    });

    input.addEventListener("change", function () {
      if (input.files[0]) handle(input.files[0]);
    });

    ["dragenter", "dragover"].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add("drag"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove("drag"); });
    });
    zone.addEventListener("drop", function (e) {
      if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0]);
    });

    if (analyzeBtn) {
      analyzeBtn.addEventListener("click", function (e) {
        e.preventDefault();
        var fileToUpload = selectedFile || input.files[0];
        if (fileToUpload) {
          startUpload(fileToUpload);
        } else {
          window.App.toast("Please select a resume file first.", "error");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
