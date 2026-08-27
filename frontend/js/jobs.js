/* =========================================================
   jobs.js — Job recommendations, search, filters, pagination
   ========================================================= */
(function () {
  "use strict";

  var JOBS = [
    // --- AI / Data Science Track ---
    { title: "Senior Data Scientist & AI Specialist", company: "Tensor AI Labs", logo: "TA", location: "Cairo / Remote", type: "Full-time", level: "Senior", salary: "$120k – $150k", match: 95, skills: ["Python", "SQL", "Machine Learning", "NLP"], why: "Your strong background in Python, Machine Learning, and NLP models matches 9 of 10 core requirements." },
    { title: "Machine Learning Engineer", company: "DeepData Intelligence", logo: "DD", location: "Remote", type: "Full-time", level: "Senior", salary: "$110k – $140k", match: 91, skills: ["PyTorch", "TensorFlow", "Python", "Deep Learning"], why: "Your experience building predictive models and Data Analysis aligns directly with their ML inference pipeline." },
    { title: "NLP & Conversational AI Engineer", company: "Cognitive Labs", logo: "CL", location: "Alexandria / Remote", type: "Full-time", level: "Mid", salary: "$95k – $125k", match: 87, skills: ["NLP", "Python", "Scikit-Learn", "RAG"], why: "Your Natural Language Processing projects and AI solution development fit their RAG platform team." },
    { title: "Data Analyst & Business Intelligence", company: "Insight Data Systems", logo: "ID", location: "Remote", type: "Contract", level: "Mid", salary: "$75/hr", match: 82, skills: ["SQL", "Python", "Pandas", "NumPy"], why: "Solid SQL database querying and data modeling depth maps onto their analytics engine." },

    // --- Frontend Track ---
    { title: "Senior Frontend Engineer", company: "Nimbus Labs", logo: "NL", location: "San Francisco, CA", type: "Full-time", level: "Senior", salary: "$150k – $185k", match: 92, skills: ["React", "TypeScript", "HTML", "CSS"], why: "Your design-system leadership and React expertise map directly onto their component platform team." },
    { title: "UI Engineer, Design Systems", company: "Palette", logo: "PA", location: "Remote", type: "Full-time", level: "Mid", salary: "$130k – $160k", match: 88, skills: ["CSS", "SASS", "React", "Tailwind"], why: "Strong accessibility and CSS depth in your resume align with their WCAG-first roadmap." },
    { title: "React & Next.js Developer", company: "Northstar", logo: "NS", location: "Austin, TX", type: "Hybrid", level: "Mid", salary: "$120k – $145k", match: 84, skills: ["React", "Next.js", "JavaScript"], why: "Solid React match; adding state management experience would push this above 90%." },

    // --- Backend & Full Stack Track ---
    { title: "Backend Engineer (FastAPI / Python)", company: "PyTech Corp", logo: "PT", location: "Cairo, Egypt", type: "Full-time", level: "Mid", salary: "$90k – $115k", match: 89, skills: ["Python", "FastAPI", "PostgreSQL", "Docker"], why: "Your REST API development and Python backend architecture fit their microservices squad." },
    { title: "Full Stack Engineer (Node & React)", company: "CodeCore", logo: "CC", location: "Remote", type: "Full-time", level: "Senior", salary: "$110k – $135k", match: 86, skills: ["React", "Node.js", "Express", "MongoDB"], why: "Your full stack projects and web application architecture map directly onto their API squad." },

    // --- Mobile Track ---
    { title: "Flutter & Mobile Developer", company: "AppVerse", logo: "AV", location: "Remote", type: "Full-time", level: "Mid", salary: "$95k – $120k", match: 85, skills: ["Flutter", "Dart", "REST API", "Mobile"], why: "Mobile application development and cross-platform architecture align with their mobile team." },

    // --- Cyber Security Track ---
    { title: "Cyber Security Analyst", company: "SecureNet", logo: "SN", location: "Cairo, Egypt", type: "Full-time", level: "Mid", salary: "$85k – $110k", match: 83, skills: ["Cyber Security", "Network Safety", "Linux", "Python"], why: "Security protocols and analytical troubleshooting match their SOC monitoring team." },

    // --- DevOps Track ---
    { title: "DevOps & Cloud Engineer", company: "CloudScale", logo: "CS", location: "Remote", type: "Full-time", level: "Senior", salary: "$130k – $160k", match: 80, skills: ["Docker", "Kubernetes", "AWS", "CI/CD"], why: "Cloud containerization and CI/CD automation align with their platform architecture." }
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

  async function initRecommendations() {
    var grid = document.getElementById("recoGrid");
    if (!grid) return;

    var recoPageSubtitle = document.getElementById("recoPageSubtitle");
    var topMatchPercent = document.getElementById("topMatchPercent");
    var topMatchRole = document.getElementById("topMatchRole");
    var aiMatchInsightsText = document.getElementById("aiMatchInsightsText");

    var activeJobs = JOBS; // fallback default

    try {
      var res = await apiFetch("/resumes/latest/analysis");
      if (res && res.ok) {
        var data = await res.json();
        var skillsPayload = typeof data.skills === "string" ? JSON.parse(data.skills) : (data.skills || {});
        var jobTitle = "Candidate";
        var skills = [];
        var scores = {};

        if (typeof skillsPayload === "object" && skillsPayload !== null && !Array.isArray(skillsPayload)) {
          jobTitle = skillsPayload.job_title || jobTitle;
          skills = skillsPayload.technical || [];
          scores = skillsPayload.scores || {};
        } else if (Array.isArray(skillsPayload)) {
          skills = skillsPayload;
        }

        var overallScore = scores.overall_score !== undefined ? scores.overall_score : 85;
        var atsReadability = scores.ats_readability !== undefined ? scores.ats_readability : 80;
        var keywordCoverage = scores.keyword_coverage !== undefined ? scores.keyword_coverage : 75;

        var topPercentEl = document.getElementById("topMatchPercent");
        var topRingEl = document.getElementById("recoTopMatchRing");
        if (topPercentEl) topPercentEl.textContent = overallScore + "%";
        if (topRingEl) topRingEl.style.setProperty("--val", overallScore);

        var techMatchEl = document.getElementById("recoTechMatchPercent");
        var techMeterEl = document.getElementById("recoTechMatchMeter");
        if (techMatchEl) techMatchEl.textContent = overallScore + "%";
        if (techMeterEl) techMeterEl.setAttribute("data-progress", overallScore);

        var expMatchEl = document.getElementById("recoExpMatchPercent");
        var expMeterEl = document.getElementById("recoExpMatchMeter");
        if (expMatchEl) expMatchEl.textContent = atsReadability + "%";
        if (expMeterEl) expMeterEl.setAttribute("data-progress", atsReadability);

        var domainMatchEl = document.getElementById("recoDomainMatchPercent");
        var domainMeterEl = document.getElementById("recoDomainMatchMeter");
        if (domainMatchEl) domainMatchEl.textContent = keywordCoverage + "%";
        if (domainMeterEl) domainMeterEl.setAttribute("data-progress", keywordCoverage);

        if (recoPageSubtitle) {
          recoPageSubtitle.textContent = "AI job recommendations tailored specifically for " + jobTitle + " based on your latest uploaded resume.";
        }
        if (topMatchRole) topMatchRole.textContent = jobTitle;
        if (aiMatchInsightsText) {
          aiMatchInsightsText.innerHTML = "Your latest resume demonstrates strong alignment with <strong>" + jobTitle + "</strong> positions. Top skills matched: <strong>" + (skills.slice(0, 4).join(", ") || "Technical Skills") + "</strong>.";
        }

        var titleLower = jobTitle.toLowerCase();
        if (titleLower.includes("data") || titleLower.includes("machine learning") || titleLower.includes("ai") || titleLower.includes("nlp")) {
          activeJobs = [
            {
              title: "Senior Data Scientist & AI Specialist",
              company: "Tensor AI Labs",
              logo: "TA",
              location: "Cairo / Remote",
              type: "Full-time",
              level: "Senior",
              salary: "$120k – $150k",
              match: 95,
              skills: skills.slice(0, 3).concat(["Deep Learning"]),
              why: "Your strong background in " + (skills[0] || "Python") + ", " + (skills[1] || "Machine Learning") + ", and NLP pipelines matches 9 of 10 core requirements."
            },
            {
              title: "Machine Learning Engineer",
              company: "DeepData Intelligence",
              logo: "DD",
              location: "Remote",
              type: "Full-time",
              level: "Mid-Senior",
              salary: "$110k – $140k",
              match: 91,
              skills: skills.slice(0, 3).concat(["PyTorch"]),
              why: "Your experience building predictive models and " + (skills[2] || "Data Analysis") + " aligns directly with their ML inference pipeline."
            },
            {
              title: "NLP & Conversational AI Engineer",
              company: "Cognitive Labs",
              logo: "CL",
              location: "Hybrid (Alexandria)",
              type: "Full-time",
              level: "Mid",
              salary: "$95k – $125k",
              match: 87,
              skills: ["NLP", "Python", "Transformers"],
              why: "Your Natural Language Processing projects and AI solution development fit their RAG platform team."
            },
            {
              title: "Data Analyst & Business Intelligence",
              company: "Insight Data Systems",
              logo: "ID",
              location: "Remote",
              type: "Contract",
              level: "Mid",
              salary: "$75/hr",
              match: 82,
              skills: ["SQL", "Python", "Pandas"],
              why: "Solid SQL database querying and data modeling depth maps onto their analytics engine."
            }
          ];
        } else if (titleLower.includes("frontend") || titleLower.includes("react") || titleLower.includes("web") || titleLower.includes("ui")) {
          activeJobs = [
            {
              title: "Senior Frontend Engineer",
              company: "Nimbus Labs",
              logo: "NL",
              location: "San Francisco, CA (Remote)",
              type: "Full-time",
              level: "Senior",
              salary: "$140k – $170k",
              match: 94,
              skills: skills.slice(0, 3).concat(["React", "CSS"]),
              why: "Your frontend expertise in " + (skills[0] || "JavaScript") + " and modern web design aligns with their UI component team."
            },
            {
              title: "React & UI Developer",
              company: "Palette Systems",
              logo: "PS",
              location: "Remote",
              type: "Full-time",
              level: "Mid",
              salary: "$115k – $135k",
              match: 89,
              skills: skills.slice(0, 3).concat(["HTML", "SASS"]),
              why: "Strong responsive web UI engineering in your resume fits their accessibility roadmap."
            },
            {
              title: "Full Stack Engineer (Node & React)",
              company: "CodeCore",
              logo: "CC",
              location: "Cairo, Egypt",
              type: "Full-time",
              level: "Mid-Senior",
              salary: "$90k – $110k",
              match: 85,
              skills: ["React", "Node.js", "Express"],
              why: "Your full stack projects and web application architecture map directly onto their API squad."
            }
          ];
        } else {
          activeJobs = [
            {
              title: jobTitle + " (Core Platform)",
              company: "TechNexus",
              logo: "TN",
              location: "Remote / Hybrid",
              type: "Full-time",
              level: "Mid-Senior",
              salary: "$100k – $130k",
              match: 92,
              skills: skills.slice(0, 3),
              why: "Your extracted technical skills (" + (skills.slice(0, 3).join(", ") || "Engineering") + ") match their core software development needs."
            },
            {
              title: "Software Engineer – AI & Cloud",
              company: "CloudScale",
              logo: "CS",
              location: "Remote",
              type: "Full-time",
              level: "Mid",
              salary: "$90k – $120k",
              match: 86,
              skills: skills.slice(0, 3),
              why: "Strong engineering background and project experience align with their platform architecture."
            }
          ];
        }
      }
    } catch(err) {
      console.error("Recommendations fetch error:", err);
    }

    renderGrid(grid, activeJobs, true);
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
