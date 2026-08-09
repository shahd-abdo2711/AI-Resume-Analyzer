/* =========================================================
   upload.js — Drag & drop resume upload with fake progress
   Hook `uploadToApi()` to FastAPI later; UI stays unchanged.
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

    function handle(file) {
      var error = valid(file);
      if (error) return window.App.toast(error, "error");

      preview.hidden = false;
      preview.innerHTML =
        '<div class="file-row"><div class="file-icon"><i class="fa-solid fa-file-' +
        (file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "word") + '"></i></div>' +
        '<div style="flex:1;min-width:0"><strong style="font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis">' +
        file.name + "</strong>" +
        '<div class="stat-label" id="uploadStatus">Uploading… ' + fmtSize(file.size) + "</div>" +
        '<div class="progress" style="margin-top:8px"><span id="uploadBar" style="width:0"></span></div></div>' +
        '<button class="icon-btn" id="removeFile" aria-label="Remove file"><i class="fa-solid fa-xmark"></i></button></div>';

      document.getElementById("removeFile").addEventListener("click", function () {
        preview.hidden = true;
        preview.innerHTML = "";
        analyzeBtn.disabled = true;
        input.value = "";
      });

      /* Simulated upload progress — replace with XHR/fetch progress events */
      var pct = 0;
      var bar = document.getElementById("uploadBar");
      var status = document.getElementById("uploadStatus");
      var timer = setInterval(function () {
        pct = Math.min(100, pct + Math.random() * 18 + 6);
        bar.style.width = pct + "%";
        if (pct >= 100) {
          clearInterval(timer);
          status.innerHTML = '<span class="badge badge-success"><i class="fa-solid fa-check"></i> Uploaded</span> ' + fmtSize(file.size);
          analyzeBtn.disabled = false;
          window.App.toast("Resume uploaded successfully", "success");
        }
      }, 260);
    }

    zone.addEventListener("click", function () { input.click(); });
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

    analyzeBtn.addEventListener("click", function () {
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<span class="spinner"></span> Analyzing with AI agents…';
      setTimeout(function () {
        window.App.toast("Analysis complete — opening report", "info");
        setTimeout(function () { window.location.href = "analysis.html"; }, 700);
      }, 1900);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
