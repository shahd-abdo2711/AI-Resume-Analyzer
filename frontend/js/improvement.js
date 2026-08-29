 
(function () {
  "use strict";

  function parseJson(str, fallback) {
    if (!str) return fallback;
    if (typeof str === "object") return str;
    try {
      return JSON.parse(str);
    } catch (e) {
      return fallback;
    }
  }

  function list(items, fn) {
    if (!Array.isArray(items)) return "";
    return items.map(fn).join("");
  }

  async function render() {
    var missingSkillsContainer = document.getElementById("missingSkillsList");
    var roadmapContainer = document.getElementById("careerRoadmapList");
    var coursesContainer = document.getElementById("suggestedCoursesList");
    var certsContainer = document.getElementById("suggestedCertsList");
    var advisorNoteEl = document.getElementById("advisorNote");

    var jobTitle = "Data Scientist & AI Engineer";
    var detectedSkills = [];
    var planData = null;
    var hasResume = false;

    try {
      // 1. Fetch latest resume info
      var resumeRes = await apiFetch("/resumes/latest");
      if (resumeRes && resumeRes.ok) {
        hasResume = true;
        var resumeData = await resumeRes.json();

        // 2. Fetch latest resume analysis
        var analysisRes = await apiFetch("/resumes/latest/analysis");
        var skillsPayload = {};

        if (analysisRes && analysisRes.ok) {
          var analysisData = await analysisRes.json();
          skillsPayload = parseJson(analysisData.skills, {});
          if (typeof skillsPayload === "object" && skillsPayload !== null && !Array.isArray(skillsPayload)) {
            jobTitle = skillsPayload.job_title || jobTitle;
            detectedSkills = skillsPayload.technical || [];
          } else if (Array.isArray(skillsPayload)) {
            detectedSkills = skillsPayload;
          }
        }

        // 3. Fetch live AI Improvement Plan from Agent
        var planRes = await apiFetch("/resumes/latest/improvement");
        if (planRes && planRes.ok) {
          try {
            planData = await planRes.json();
          } catch (e) {
            planData = null;
          }
        }
      } else {
        if (window.App && window.App.toast) {
          window.App.toast("Upload your resume to personalize your improvement plan!", "info");
        }
      }

      if (!planData) {
        planData = getPlanForDomain(jobTitle, detectedSkills);
      }

      // Update Page Subtitle
      var planLead = document.getElementById("planLead");
      if (planLead) {
        planLead.textContent = hasResume
          ? "Tailored 6-month career growth roadmap optimized for " + jobTitle + " roles."
          : "Sample 6-month career growth roadmap for " + jobTitle + " (Upload your resume to personalize).";
      }

      var missingSkills = planData.missing_skills || planData.missingSkills || [];
      var certifications = planData.certifications || [];
      var courses = planData.courses || [];
      var roadmap = planData.roadmap || [];
      var advisorNote = planData.advisor_note || planData.advisorNote || "";

      // Render Missing Skills
      if (missingSkillsContainer) {
        missingSkillsContainer.innerHTML = list(missingSkills, function (item) {
          var badgeClass = item.priority === "High" ? "danger" : item.priority === "Medium" ? "warning" : "success";
          var progress = item.progress || item.level || 45;
          return (
            '<div><div class="row" style="justify-content:space-between">' +
            '<span style="font-size:14px;font-weight:500">' + item.skill + '</span>' +
            '<span class="badge badge-' + badgeClass + '">' + item.priority + '</span></div>' +
            '<div class="progress ' + badgeClass + '" style="margin-top:8px"><span data-progress="' + progress + '"></span></div>' +
            '<p style="font-size:13px;margin-top:6px;color:var(--muted)">' + item.reason + '</p></div>'
          );
        });
      }

      // Render Suggested Certifications
      if (certsContainer) {
        certsContainer.innerHTML = list(certifications, function (c) {
          var bClass = c.impact === "High" ? "danger" : "warning";
          return (
            '<div class="mini-row"><div><strong style="font-size:14px">' + c.name + '</strong>' +
            '<div class="stat-label">' + c.provider + ' · ' + c.duration + '</div></div>' +
            '<span class="badge badge-' + bClass + '">' + c.impact + ' impact</span></div>'
          );
        });
      }

      // Render Suggested Courses
      if (coursesContainer) {
        coursesContainer.innerHTML = list(courses, function (c) {
          var boost = c.score_boost || c.scoreBoost || 5;
          return (
            '<tr><td>' + c.name + '</td><td>' + c.provider + '</td><td>' + c.length + '</td>' +
            '<td><span class="badge badge-danger">+' + boost + ' pts</span></td></tr>'
          );
        });
      }

      // Render Career Roadmap Timeline
      if (roadmapContainer) {
        roadmapContainer.innerHTML = list(roadmap, function (r) {
          return (
            '<div class="timeline-item"><strong style="font-size:14px;color:var(--primary)">' + r.step + ' — ' + r.title + '</strong>' +
            '<p style="font-size:13px;margin-top:4px;line-height:1.5">' + r.desc + '</p></div>'
          );
        });
      }

      // Render AI Advisor Note
      if (advisorNoteEl) {
        advisorNoteEl.textContent = advisorNote;
      }

      if (window.App) window.App.animateMeters();

    } catch (err) {
      console.error("Error loading improvement plan:", err);
    }
  }

  function getPlanForDomain(title, skills) {
    var lowerTitle = (title || "").toLowerCase();
    var isDataAI = lowerTitle.includes("data") || lowerTitle.includes("ai") || lowerTitle.includes("machine learning");
    var isBackend = lowerTitle.includes("backend") || lowerTitle.includes("python") || lowerTitle.includes("node");

    if (isDataAI) {
      return {
        missingSkills: [
          { skill: "MLOps & Model Deployment (FastAPI / Docker)", priority: "High", progress: 35, reason: "Required in 82% of Senior AI & Data Science positions." },
          { skill: "PyTorch & Deep Neural Networks", priority: "High", progress: 40, reason: "Key requirement for advanced AI engineering roles." },
          { skill: "Big Data & Distributed Processing (Spark / SQL)", priority: "Medium", progress: 55, reason: "Essential for handling large-scale production datasets." },
          { skill: "Model Monitoring & Experiment Tracking (MLflow)", priority: "Low", progress: 65, reason: "Differentiator for lead AI positions." }
        ],
        certifications: [
          { name: "AWS Certified Machine Learning Specialty", provider: "Amazon Web Services", duration: "6–8 weeks", impact: "High" },
          { name: "Deep Learning Specialization", provider: "DeepLearning.AI / Coursera", duration: "8 weeks", impact: "High" },
          { name: "TensorFlow Developer Certificate", provider: "Google", duration: "4 weeks", impact: "Medium" }
        ],
        courses: [
          { name: "MLOps Specialization", provider: "Coursera", length: "15h", scoreBoost: "8" },
          { name: "Practical Deep Learning for Coders", provider: "Fast.ai", length: "20h", scoreBoost: "6" },
          { name: "Production ML System Design", provider: "Google Cloud", length: "10h", scoreBoost: "5" }
        ],
        roadmap: [
          { step: "Month 1", title: "Model Packaging & REST APIs", desc: "Wrap ML models into async FastAPI endpoints and containerize using Docker." },
          { step: "Month 2–3", title: "Deep Learning & PyTorch", desc: "Master Transformer architectures, Fine-tuning LLMs, and computer vision models." },
          { step: "Month 4", title: "MLOps & Automated Pipelines", desc: "Build automated CI/CD data pipelines and experiment tracking with MLflow." },
          { step: "Month 5–6", title: "Senior AI Applications", desc: "Deploy scalable AI microservices on Cloud (AWS/GCP) and target 85%+ match roles." }
        ],
        advisorNote: "Prioritize MLOps & Docker model packaging before cloud certifications — it demonstrates production-ready AI engineering skills to recruiters."
      };
    } else if (isBackend) {
      return {
        missingSkills: [
          { skill: "Docker & Container Orchestration", priority: "High", progress: 30, reason: "Crucial for modern microservices backend deployment." },
          { skill: "Redis Caching & Performance Tuning", priority: "High", progress: 45, reason: "Required for high-throughput API design." },
          { skill: "CI/CD Automated Testing (GitHub Actions)", priority: "Medium", progress: 50, reason: "Industry standard for continuous deployment." }
        ],
        certifications: [
          { name: "AWS Certified Solutions Architect", provider: "AWS", duration: "8 weeks", impact: "High" },
          { name: "Certified Kubernetes Administrator (CKA)", provider: "CNCF", duration: "10 weeks", impact: "High" }
        ],
        courses: [
          { name: "Docker and Kubernetes Developer Guide", provider: "Udemy", length: "18h", scoreBoost: "7" },
          { name: "High-Performance Redis", provider: "Redis University", length: "8h", scoreBoost: "5" }
        ],
        roadmap: [
          { step: "Month 1", title: "API Optimization & Caching", desc: "Integrate Redis caching and database query indexing." },
          { step: "Month 2–3", title: "Docker & Microservices", desc: "Decompose monolithic APIs into containerized microservices." },
          { step: "Month 4–6", title: "CI/CD & Cloud Infrastructure", desc: "Automate build workflows with GitHub Actions and deploy on AWS." }
        ],
        advisorNote: "Focus on Docker containerization first to validate backend infrastructure capabilities."
      };
    } else {
      return {
        missingSkills: [
          { skill: "Advanced TypeScript", priority: "High", progress: 40, reason: "Required by 78% of modern developer roles." },
          { skill: "Cloud Deployment (AWS / Vercel)", priority: "High", progress: 35, reason: "Key requirement for senior developer positions." }
        ],
        certifications: [
          { name: "AWS Cloud Practitioner", provider: "AWS", duration: "4 weeks", impact: "High" }
        ],
        courses: [
          { name: "Total TypeScript", provider: "Matt Pocock", length: "12h", scoreBoost: "6" }
        ],
        roadmap: [
          { step: "Month 1–2", title: "TypeScript Mastery", desc: "Refactor projects to strict TypeScript interfaces." },
          { step: "Month 3–6", title: "Cloud & CI/CD Pipelines", desc: "Deploy full-stack applications with automated testing." }
        ],
        advisorNote: "Master core strongly-typed design principles to increase ATS match scores."
      };
    }
  }

  document.addEventListener("DOMContentLoaded", render);
})();
