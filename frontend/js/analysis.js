/* =========================================================
   analysis.js — Parsed resume data + AI suggestions (dummy)
   ========================================================= */
(function () {
  "use strict";

  var RESUME = {
    profile: {
      "Full name": "Sarah Mitchell",
      Email: "sarah.mitchell@example.com",
      Phone: "+1 (415) 220-8842",
      Location: "San Francisco, CA",
      LinkedIn: "linkedin.com/in/sarahmitchell",
      Portfolio: "sarahmitchell.dev",
    },
    technical: [
      { name: "JavaScript", level: 92 }, { name: "React", level: 88 },
      { name: "CSS / Design Systems", level: 90 }, { name: "TypeScript", level: 64 },
      { name: "Node.js", level: 58 }, { name: "Testing", level: 55 },
    ],
    soft: ["Communication", "Mentoring", "Problem Solving", "Ownership", "Collaboration", "Time Management"],
    education: [
      { title: "B.Sc. Computer Science", org: "University of California, Davis", period: "2016 — 2020", note: "GPA 3.8 · Dean's List" },
      { title: "Frontend Nanodegree", org: "Udacity", period: "2021", note: "Advanced React & Performance" },
    ],
    experience: [
      { title: "Frontend Engineer", org: "Brightwave", period: "2022 — Present", note: "Led migration of a 60-screen dashboard to a component library, cutting UI bugs by 38%." },
      { title: "Junior Web Developer", org: "Cobalt Studio", period: "2020 — 2022", note: "Built 20+ responsive marketing sites; improved Lighthouse scores to 95+ average." },
    ],
    projects: [
      { title: "Atlas Design System", note: "Open-source component library with 1.2k GitHub stars.", tags: ["React", "Storybook", "a11y"] },
      { title: "TrackMyLearning", note: "PWA for tracking course progress with offline sync.", tags: ["JavaScript", "IndexedDB"] },
    ],
    summary:
      "Frontend engineer with 5+ years building accessible, high-performance web interfaces. Strong in React and design systems, with proven leadership on cross-team UI projects. Best positioned for senior frontend or UI platform roles.",
    suggestions: [
      { type: "success", text: "Strong quantified impact in your Brightwave role — keep this style across all bullets." },
      { type: "warning", text: "Add a dedicated TypeScript section; 78% of matched jobs require it explicitly." },
      { type: "warning", text: "Your summary is missing target keywords: 'design systems', 'performance optimization'." },
      { type: "danger", text: "No cloud experience detected. Add AWS or Vercel deployment work to reach senior roles." },
      { type: "success", text: "Resume length (2 pages) and structure are ATS-friendly." },
    ],
  };

  function list(items, fn) { return items.map(fn).join(""); }

  function render() {
    var root = document.getElementById("analysisRoot");
    if (!root) return;

    var el = document.getElementById("profileInfo");
    if (el) {
      el.innerHTML = list(Object.keys(RESUME.profile), function (k) {
        return '<div class="mini-row"><span class="stat-label">' + k + "</span><strong style='font-size:14px'>" + RESUME.profile[k] + "</strong></div>";
      });
    }

    el = document.getElementById("techSkills");
    if (el) {
      el.innerHTML = list(RESUME.technical, function (s) {
        var cls = s.level >= 80 ? "success" : s.level >= 60 ? "warning" : "danger";
        return (
          '<div><div class="row" style="justify-content:space-between"><span style="font-size:14px;font-weight:500">' + s.name +
          '</span><span class="stat-label">' + s.level + '%</span></div><div class="progress ' + cls +
          '" style="margin-top:7px"><span data-progress="' + s.level + '"></span></div></div>'
        );
      });
    }

    el = document.getElementById("softSkills");
    if (el) {
      el.innerHTML = list(RESUME.soft, function (s) { return '<span class="badge">' + s + "</span>"; });
    }

    ["education", "experience"].forEach(function (key) {
      var node = document.getElementById(key);
      if (!node) return;
      node.innerHTML = list(RESUME[key], function (i) {
        return (
          '<div class="timeline-item"><strong style="font-size:14px">' + i.title + "</strong>" +
          '<div class="stat-label">' + i.org + " · " + i.period + "</div>" +
          '<p style="font-size:13px;margin-top:6px">' + i.note + "</p></div>"
        );
      });
    });

    el = document.getElementById("projects");
    if (el) {
      el.innerHTML = list(RESUME.projects, function (p) {
        return (
          '<article class="card card-lift"><strong style="font-size:14px">' + p.title + "</strong>" +
          '<p style="font-size:13px;margin:6px 0 12px">' + p.note + "</p>" +
          '<div class="chips">' + list(p.tags, function (t) { return '<span class="badge badge-muted">' + t + "</span>"; }) + "</div></article>"
        );
      });
    }

    el = document.getElementById("aiSummary");
    if (el) el.textContent = RESUME.summary;

    el = document.getElementById("aiSuggestions");
    if (el) {
      var icons = { success: "fa-circle-check", warning: "fa-triangle-exclamation", danger: "fa-circle-xmark" };
      var colors = { success: "var(--success)", warning: "var(--warning)", danger: "var(--danger)" };
      el.innerHTML = list(RESUME.suggestions, function (s) {
        return (
          '<li class="row" style="align-items:flex-start;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">' +
          '<i class="fa-solid ' + icons[s.type] + '" style="color:' + colors[s.type] + ';margin-top:4px"></i>' +
          '<span style="flex:1;font-size:14px">' + s.text + "</span></li>"
        );
      });
    }

    if (window.App) window.App.animateMeters();
  }

  document.addEventListener("DOMContentLoaded", render);
})();
