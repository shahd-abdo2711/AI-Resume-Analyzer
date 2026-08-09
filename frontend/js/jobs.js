/* =========================================================
   jobs.js — Job recommendations, search, filters, pagination
   ========================================================= */
(function () {
  "use strict";

  var JOBS = [
    { title: "Senior Frontend Engineer", company: "Nimbus Labs", logo: "NL", location: "San Francisco, CA", type: "Full-time", level: "Senior", salary: "$150k – $185k", match: 92, skills: ["React", "TypeScript", "Design Systems"], why: "Your design-system leadership at Brightwave maps directly onto their component platform team. 8 of 10 required skills matched." },
    { title: "UI Engineer, Design Systems", company: "Palette", logo: "PA", location: "Remote", type: "Full-time", level: "Mid", salary: "$130k – $160k", match: 88, skills: ["CSS", "React", "Accessibility"], why: "Strong accessibility and CSS depth in your resume align with their WCAG-first roadmap." },
    { title: "React Developer", company: "Northstar", logo: "NS", location: "Austin, TX", type: "Hybrid", level: "Mid", salary: "$120k – $145k", match: 84, skills: ["React", "Redux", "Testing"], why: "Solid React match; adding Playwright experience would push this above 90%." },
    { title: "Frontend Platform Engineer", company: "Corely", logo: "CO", location: "Remote", type: "Contract", level: "Senior", salary: "$95/hr", match: 79, skills: ["TypeScript", "Vite", "CI/CD"], why: "Great tooling fit, but the role expects advanced TypeScript which is currently a gap." },
    { title: "Product Engineer", company: "Havenly", logo: "HV", location: "New York, NY", type: "Full-time", level: "Mid", salary: "$125k – $150k", match: 76, skills: ["JavaScript", "Node.js", "Product Sense"], why: "Your product mindset fits; backend Node exposure is lighter than they prefer." },
    { title: "Web Performance Engineer", company: "Fleetwork", logo: "FW", location: "Remote", type: "Full-time", level: "Senior", salary: "$140k – $170k", match: 74, skills: ["Performance", "JavaScript", "Metrics"], why: "Your Lighthouse improvements are relevant; deeper profiling experience would help." },
    { title: "Junior Frontend Developer", company: "Bloomtech", logo: "BT", location: "Chicago, IL", type: "Full-time", level: "Junior", salary: "$85k – $100k", match: 68, skills: ["HTML", "CSS", "JavaScript"], why: "Below your seniority level, but a fast-growing team with strong mentorship culture." },
    { title: "Design Technologist", company: "Studio Arc", logo: "SA", location: "Remote", type: "Part-time", level: "Mid", salary: "$70/hr", match: 65, skills: ["CSS", "Figma", "Prototyping"], why: "Creative fit based on your portfolio projects; less engineering depth required." },
  ];

  var PER_PAGE = 4;
  var state = { q: "", type: "", level: "", location: "", page: 1 };

  function matchClass(m) { return m >= 85 ? "success" : m >= 75 ? "warning" : "muted"; }

  function cardHtml(j, withWhy) {
    return (
      '<article class="card card-lift animate-in">' +
      '<div class="row" style="align-items:flex-start;justify-content:space-between">' +
      '<div class="row" style="min-width:0"><div class="job-logo">' + j.logo + "</div>" +
      '<div style="min-width:0"><h3 style="font-size:15px">' + j.title + "</h3>" +
      '<div class="stat-label">' + j.company + "</div></div></div>" +
      '<span class="badge badge-' + matchClass(j.match) + '">' + j.match + "% match</span></div>" +
      '<div class="job-meta"><span><i class="fa-solid fa-location-dot"></i>' + j.location + "</span>" +
      '<span><i class="fa-solid fa-briefcase"></i>' + j.type + "</span>" +
      '<span><i class="fa-solid fa-layer-group"></i>' + j.level + "</span>" +
      '<span><i class="fa-solid fa-sack-dollar"></i>' + j.salary + "</span></div>" +
      '<div class="progress ' + matchClass(j.match) + '"><span data-progress="' + j.match + '"></span></div>' +
      '<div class="chips" style="margin:14px 0">' +
      j.skills.map(function (s) { return '<span class="badge badge-muted">' + s + "</span>"; }).join("") + "</div>" +
      (withWhy
        ? '<div class="card" style="background:var(--primary-soft);border:none;padding:13px;margin-bottom:14px">' +
          '<strong style="font-size:12px;color:var(--primary)"><i class="fa-solid fa-wand-magic-sparkles"></i> Why AI matched you</strong>' +
          '<p style="font-size:13px;margin-top:5px;color:var(--text)">' + j.why + "</p></div>"
        : "") +
      '<div class="row"><button class="btn btn-sm" data-apply="' + j.title + '">Apply now</button>' +
      '<button class="btn btn-sm btn-outline" data-save="' + j.title + '"><i class="fa-regular fa-bookmark"></i> Save</button></div></article>'
    );
  }

  function filtered() {
    return JOBS.filter(function (j) {
      var q = state.q.toLowerCase();
      var hay = (j.title + j.company + j.skills.join(" ")).toLowerCase();
      return (
        (!q || hay.indexOf(q) > -1) &&
        (!state.type || j.type === state.type) &&
        (!state.level || j.level === state.level) &&
        (!state.location || j.location.indexOf(state.location) > -1)
      );
    });
  }

  function renderGrid(target, items, withWhy) {
    target.innerHTML = items.length
      ? items.map(function (j) { return cardHtml(j, withWhy); }).join("")
      : '<div class="card text-center" style="grid-column:1/-1;padding:48px"><i class="fa-solid fa-magnifying-glass" style="font-size:26px;color:var(--muted)"></i><h3 style="margin-top:12px">No jobs found</h3><p>Try clearing a filter or searching another skill.</p></div>';
    if (window.App) window.App.animateMeters();
  }

  function initRecommendations() {
    var grid = document.getElementById("recoGrid");
    if (!grid) return;
    renderGrid(grid, JOBS.slice(0, 6), true);
  }

  function initSearch() {
    var grid = document.getElementById("jobsGrid");
    if (!grid) return;

    var pager = document.getElementById("pagination");
    var count = document.getElementById("resultCount");

    function draw() {
      var items = filtered();
      var pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * PER_PAGE;
      renderGrid(grid, items.slice(start, start + PER_PAGE), false);
      if (count) count.textContent = items.length + " job" + (items.length === 1 ? "" : "s") + " found";

      var html = '<button data-page="prev"><i class="fa-solid fa-chevron-left"></i></button>';
      for (var p = 1; p <= pages; p++) {
        html += '<button class="' + (p === state.page ? "active" : "") + '" data-page="' + p + '">' + p + "</button>";
      }
      pager.innerHTML = html + '<button data-page="next"><i class="fa-solid fa-chevron-right"></i></button>';
    }

    document.getElementById("searchInput").addEventListener("input", function (e) {
      state.q = e.target.value; state.page = 1; draw();
    });
    ["type", "level", "location"].forEach(function (key) {
      var sel = document.getElementById("filter-" + key);
      if (sel) sel.addEventListener("change", function (e) { state[key] = e.target.value; state.page = 1; draw(); });
    });
    var reset = document.getElementById("resetFilters");
    if (reset) reset.addEventListener("click", function () {
      state = { q: "", type: "", level: "", location: "", page: 1 };
      document.getElementById("searchInput").value = "";
      ["type", "level", "location"].forEach(function (k) {
        var s = document.getElementById("filter-" + k); if (s) s.value = "";
      });
      draw();
      window.App.toast("Filters cleared", "info");
    });

    pager.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-page]");
      if (!btn) return;
      var v = btn.getAttribute("data-page");
      var pages = Math.max(1, Math.ceil(filtered().length / PER_PAGE));
      if (v === "prev") state.page = Math.max(1, state.page - 1);
      else if (v === "next") state.page = Math.min(pages, state.page + 1);
      else state.page = Number(v);
      draw();
      window.scrollTo({ top: 200, behavior: "smooth" });
    });

    draw();
  }

  /* Apply / save actions shared by both pages */
  function initActions() {
    document.addEventListener("click", function (e) {
      var apply = e.target.closest("[data-apply]");
      if (apply) {
        window.App.modal({
          title: "Apply to " + apply.getAttribute("data-apply") + "?",
          body: "We'll attach your latest analyzed resume and an AI-tailored cover letter to this application.",
          confirm: "Send application",
          onConfirm: function () { window.App.toast("Application sent", "success"); },
        });
      }
      var save = e.target.closest("[data-save]");
      if (save) window.App.toast("Saved “" + save.getAttribute("data-save") + "” to your list", "info");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initRecommendations();
    initSearch();
    initActions();
  });
})();
