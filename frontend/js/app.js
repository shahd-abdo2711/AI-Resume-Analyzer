// /* =========================================================
//    app.js — Shared shell & UI kit
//    - Sidebar + navbar injection (data-page attribute on <body>)
//    - Mobile drawer, dropdowns, ripple, toasts, modal
//    - Small helpers used across pages
//    ========================================================= */
// (function () {
//   "use strict";

//   /* ---------- Navigation model ---------- */
//   var NAV = [
//     { id: "dashboard", label: "Dashboard", icon: "fa-gauge-high", href: "dashboard.html" },
//     { id: "upload", label: "Upload Resume", icon: "fa-cloud-arrow-up", href: "upload.html" },
//     { id: "analysis", label: "Resume Analysis", icon: "fa-file-lines", href: "analysis.html" },
//     { id: "recommendations", label: "Recommendations", icon: "fa-wand-magic-sparkles", href: "recommendations.html" },
//     { id: "improvement", label: "Resume Improvement", icon: "fa-arrow-trend-up", href: "improvement.html" },
//     { id: "jobs", label: "Job Search", icon: "fa-magnifying-glass", href: "jobs.html" },
//   ];
//   var NAV_ACCOUNT = [
//     { id: "profile", label: "Profile", icon: "fa-user", href: "profile.html" },
//     { id: "settings", label: "Settings", icon: "fa-gear", href: "profile.html#settings" },
//   ];

//   var USER = { name: "Sarah Mitchell", initials: "SM", role: "Frontend Engineer" };

//   /* ---------- Shell rendering ---------- */
//   function navHtml(items, active) {
//     return items
//       .map(function (i) {
//         return (
//           '<a class="nav-link' + (i.id === active ? " active" : "") + '" href="' + i.href + '">' +
//           '<i class="fa-solid ' + i.icon + '"></i><span>' + i.label + "</span></a>"
//         );
//       })
//       .join("");
//   }

//   function renderShell() {
//     var page = document.body.getAttribute("data-page");
//     if (!page) return;
//     var title = document.body.getAttribute("data-title") || "";

//     var sidebar = document.createElement("aside");
//     sidebar.className = "app-sidebar";
//     sidebar.id = "sidebar";
//     sidebar.innerHTML =
//       '<a class="brand" href="index.html"><span class="brand-logo"><i class="fa-solid fa-brain"></i></span>' +
//       '<span>Resume<span class="gradient-text">AI</span></span></a>' +
//       '<p class="nav-label">Workspace</p>' + navHtml(NAV, page) +
//       '<p class="nav-label">Account</p>' + navHtml(NAV_ACCOUNT, page) +
//       '<div class="sidebar-foot card" style="margin-top:auto;background:var(--primary-soft);border:none">' +
//       '<p style="font-size:13px;color:var(--text);font-weight:600">Pro plan</p>' +
//       '<p style="font-size:12px;margin:4px 0 10px">12 of 20 AI analyses used</p>' +
//       '<div class="progress"><span style="width:60%"></span></div></div>';

//     var backdrop = document.createElement("div");
//     backdrop.className = "backdrop";
//     backdrop.id = "backdrop";

//     var navbar = document.createElement("header");
//     navbar.className = "app-navbar";
//     navbar.innerHTML =
//       '<button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>' +
//       '<strong class="hide-sm">' + title + "</strong>" +
//       '<div class="nav-spacer"></div>' +
//       '<div class="input-icon hide-sm" style="width:260px"><i class="fa-solid fa-magnifying-glass"></i>' +
//       '<input class="input" type="search" placeholder="Search jobs, skills..." aria-label="Search"></div>' +
//       '<button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode"><i data-theme-icon class="fa-solid fa-moon"></i></button>' +
//       '<button class="icon-btn" aria-label="Notifications"><i class="fa-solid fa-bell"></i></button>' +
//       '<div class="dropdown" id="userMenu"><button class="avatar" data-dropdown aria-label="Account menu">' + USER.initials + "</button>" +
//       '<div class="dropdown-menu"><div style="padding:8px 11px"><strong style="font-size:14px">' + USER.name +
//       '</strong><div class="stat-label">' + USER.role + "</div></div>" +
//       '<a class="dropdown-item" href="profile.html"><i class="fa-solid fa-user"></i>Profile</a>' +
//       '<a class="dropdown-item" href="profile.html#settings"><i class="fa-solid fa-gear"></i>Settings</a>' +
//       '<a class="dropdown-item" href="login.html"><i class="fa-solid fa-right-from-bracket"></i>Logout</a></div></div>';

//     var main = document.querySelector(".app-main");
//     document.body.insertBefore(sidebar, main);
//     document.body.insertBefore(backdrop, main);
//     main.insertBefore(navbar, main.firstChild);

//     /* Mobile drawer */
//     document.getElementById("menuBtn").addEventListener("click", function () {
//       sidebar.classList.add("open");
//       backdrop.classList.add("show");
//     });
//     backdrop.addEventListener("click", function () {
//       sidebar.classList.remove("open");
//       backdrop.classList.remove("show");
//     });
//   }

//   /* ---------- Dropdowns ---------- */
//   function initDropdowns() {
//     document.addEventListener("click", function (e) {
//       var trigger = e.target.closest("[data-dropdown]");
//       document.querySelectorAll(".dropdown.open").forEach(function (d) {
//         if (!trigger || d !== trigger.closest(".dropdown")) d.classList.remove("open");
//       });
//       if (trigger) trigger.closest(".dropdown").classList.toggle("open");
//     });
//   }

//   /* ---------- Button ripple ---------- */
//   function initRipple() {
//     document.addEventListener("click", function (e) {
//       var btn = e.target.closest(".btn");
//       if (!btn) return;
//       var r = btn.getBoundingClientRect();
//       var size = Math.max(r.width, r.height);
//       var span = document.createElement("span");
//       span.className = "ripple";
//       span.style.width = span.style.height = size + "px";
//       span.style.left = e.clientX - r.left - size / 2 + "px";
//       span.style.top = e.clientY - r.top - size / 2 + "px";
//       btn.appendChild(span);
//       setTimeout(function () { span.remove(); }, 600);
//     });
//   }

//   /* ---------- Toast ---------- */
//   var ICONS = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" };
//   function toast(message, type) {
//     type = type || "success";
//     var stack = document.querySelector(".toast-stack");
//     if (!stack) {
//       stack = document.createElement("div");
//       stack.className = "toast-stack";
//       document.body.appendChild(stack);
//     }
//     var el = document.createElement("div");
//     el.className = "toast " + type;
//     el.innerHTML = '<i class="fa-solid ' + (ICONS[type] || ICONS.info) + '"></i><span>' + message + "</span>";
//     stack.appendChild(el);
//     setTimeout(function () {
//       el.classList.add("hide");
//       setTimeout(function () { el.remove(); }, 300);
//     }, 3200);
//   }

//   /* ---------- Modal ---------- */
//   function modal(opts) {
//     var root = document.createElement("div");
//     root.className = "modal-root open";
//     root.innerHTML =
//       '<div class="modal-bg"></div><div class="modal"><h3>' + opts.title + "</h3>" +
//       '<p style="margin:10px 0 22px">' + opts.body + "</p>" +
//       '<div class="row" style="justify-content:flex-end">' +
//       '<button class="btn btn-outline" data-close>Cancel</button>' +
//       '<button class="btn" data-confirm>' + (opts.confirm || "Confirm") + "</button></div></div>";
//     document.body.appendChild(root);
//     function close() { root.remove(); }
//     root.querySelector(".modal-bg").addEventListener("click", close);
//     root.querySelector("[data-close]").addEventListener("click", close);
//     root.querySelector("[data-confirm]").addEventListener("click", function () {
//       close();
//       if (opts.onConfirm) opts.onConfirm();
//     });
//   }

//   /* ---------- Progress bars & charts animation ---------- */
//   function animateMeters() {
//     requestAnimationFrame(function () {
//       document.querySelectorAll("[data-progress]").forEach(function (el) {
//         el.style.width = el.getAttribute("data-progress") + "%";
//       });
//       document.querySelectorAll("[data-bar]").forEach(function (el) {
//         el.style.height = el.getAttribute("data-bar") + "%";
//       });
//     });
//   }

//   /* ---------- Demo form guard (prototype only) ---------- */
//   function initDemoForms() {
//     document.querySelectorAll("form[data-demo]").forEach(function (form) {
//       form.addEventListener("submit", function (e) {
//         e.preventDefault();
//         var go = form.getAttribute("data-go");
//         toast(form.getAttribute("data-message") || "Saved successfully", "success");
//         if (go) setTimeout(function () { window.location.href = go; }, 700);
//       });
//     });
//   }

//   /* ---------- Public API ---------- */
//   window.App = { toast: toast, modal: modal, user: USER, animateMeters: animateMeters };

//   document.addEventListener("DOMContentLoaded", function () {
//     renderShell();
//     initDropdowns();
//     initRipple();
//     initDemoForms();
//     animateMeters();
//   });
// })();






/* =========================================================
   app.js — Shared shell, UI kit & API helpers

   - Sidebar + navbar injection
   - Mobile drawer
   - Dropdowns
   - Ripple effects
   - Toast notifications
   - Modal
   - Progress / chart animations
   - FastAPI connection helpers
   - Authentication helpers
   ========================================================= */

(function () {
  "use strict";

  /* =========================================================
     Backend API Configuration
     ========================================================= */

  var API_BASE_URL = "http://127.0.0.1:8000";


  /* =========================================================
     Navigation model
     ========================================================= */

  var NAV = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "fa-gauge-high",
      href: "dashboard.html"
    },
    {
      id: "upload",
      label: "Upload Resume",
      icon: "fa-cloud-arrow-up",
      href: "upload.html"
    },
    {
      id: "analysis",
      label: "Resume Analysis",
      icon: "fa-file-lines",
      href: "analysis.html"
    },
    {
      id: "recommendations",
      label: "Recommendations",
      icon: "fa-wand-magic-sparkles",
      href: "recommendations.html"
    },
    {
      id: "improvement",
      label: "Resume Improvement",
      icon: "fa-arrow-trend-up",
      href: "improvement.html"
    },
    {
      id: "jobs",
      label: "Job Search",
      icon: "fa-magnifying-glass",
      href: "jobs.html"
    }
  ];


  var NAV_ACCOUNT = [
    {
      id: "profile",
      label: "Profile",
      icon: "fa-user",
      href: "profile.html"
    },
    {
      id: "settings",
      label: "Settings",
      icon: "fa-gear",
      href: "profile.html#settings"
    }
  ];


  /* =========================================================
     Temporary user
     This will later be replaced with real user data
     from /auth/me
     ========================================================= */

  var USER = {
    name: "Sarah Mitchell",
    initials: "SM",
    role: "Frontend Engineer"
  };


  /* =========================================================
     Authentication / Token Helpers
     ========================================================= */

  function getToken() {
    return localStorage.getItem("access_token");
  }


  function setToken(token) {
    localStorage.setItem("access_token", token);
  }


  function removeToken() {
    localStorage.removeItem("access_token");
  }


  function getStoredUser() {
    var user = localStorage.getItem("user");

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch (error) {
      return null;
    }
  }


  function setStoredUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
  }


  /* =========================================================
     API Request Helper
     ========================================================= */

  async function apiFetch(endpoint, options) {
    options = options || {};

    var headers = options.headers || {};

    var token = getToken();

    /*
     * Add Authorization header automatically
     * if the user is logged in.
     */
    if (token) {
      headers["Authorization"] = "Bearer " + token;
    }


    /*
     * Do NOT add application/json when sending FormData.
     *
     * This is important for resume upload because
     * PDF/DOCX files will be sent using FormData.
     */
    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }


    options.headers = headers;


    try {
      var response = await fetch(API_BASE_URL + endpoint, options);

      var data = null;


      /*
       * Try to read JSON response.
       */
      try {
        data = await response.json();
      } catch (error) {
        data = null;
      }


      /*
       * Handle HTTP errors.
       */
      if (!response.ok) {
        var message = "Something went wrong.";

        if (data) {
          if (data.detail) {
            message = data.detail;
          } else if (data.message) {
            message = data.message;
          }
        }

        throw new Error(message);
      }


      return data;

    } catch (error) {

      console.error("API Error:", error);

      throw error;
    }
  }


  /* =========================================================
     Authentication
     ========================================================= */

  function logout() {

    removeToken();

    localStorage.removeItem("user");

    window.location.href = "login.html";
  }


  async function getCurrentUser() {

    return await apiFetch("/auth/me", {
      method: "GET"
    });
  }


  /*
   * Protect pages that require authentication.
   */
  function requireAuth() {

    var token = getToken();

    if (!token) {

      window.location.href = "login.html";

      return false;
    }

    return true;
  }


  /* =========================================================
     Navigation HTML
     ========================================================= */

  function navHtml(items, active) {

    return items
      .map(function (item) {

        return (
          '<a class="nav-link' +
          (item.id === active ? " active" : "") +
          '" href="' +
          item.href +
          '">' +
          '<i class="fa-solid ' +
          item.icon +
          '"></i>' +
          "<span>" +
          item.label +
          "</span>" +
          "</a>"
        );

      })
      .join("");
  }


  /* =========================================================
     Shell Rendering
     ========================================================= */

  function renderShell() {

    var page = document.body.getAttribute("data-page");

    if (!page) {
      return;
    }


    var title =
      document.body.getAttribute("data-title") || "";


    /* ---------- Sidebar ---------- */

    var sidebar = document.createElement("aside");

    sidebar.className = "app-sidebar";

    sidebar.id = "sidebar";


    sidebar.innerHTML =
      '<a class="brand" href="index.html">' +

      '<span class="brand-logo">' +
      '<i class="fa-solid fa-brain"></i>' +
      "</span>" +

      "<span>Resume<span class=\"gradient-text\">AI</span></span>" +

      "</a>" +

      '<p class="nav-label">Workspace</p>' +

      navHtml(NAV, page) +

      '<p class="nav-label">Account</p>' +

      navHtml(NAV_ACCOUNT, page) +

      '<div class="sidebar-foot card" style="margin-top:auto;background:var(--primary-soft);border:none">' +

      '<p style="font-size:13px;color:var(--text);font-weight:600">' +
      "Pro plan" +
      "</p>" +

      '<p style="font-size:12px;margin:4px 0 10px">' +
      "12 of 20 AI analyses used" +
      "</p>" +

      '<div class="progress">' +
      '<span style="width:60%"></span>' +
      "</div>" +

      "</div>";


    /* ---------- Mobile Backdrop ---------- */

    var backdrop = document.createElement("div");

    backdrop.className = "backdrop";

    backdrop.id = "backdrop";


    /* ---------- Navbar ---------- */

    var navbar = document.createElement("header");

    navbar.className = "app-navbar";


    navbar.innerHTML =

      '<button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu">' +
      '<i class="fa-solid fa-bars"></i>' +
      "</button>" +


      '<strong class="hide-sm">' +
      title +
      "</strong>" +


      '<div class="nav-spacer"></div>' +


      '<div class="input-icon hide-sm" style="width:260px">' +

      '<i class="fa-solid fa-magnifying-glass"></i>' +

      '<input class="input" type="search" placeholder="Search jobs, skills..." aria-label="Search">' +

      "</div>" +


      '<button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode">' +

      '<i data-theme-icon class="fa-solid fa-moon"></i>' +

      "</button>" +


      '<button class="icon-btn" aria-label="Notifications">' +

      '<i class="fa-solid fa-bell"></i>' +

      "</button>" +


      '<div class="dropdown" id="userMenu">' +

      '<button class="avatar" data-dropdown aria-label="Account menu">' +

      USER.initials +

      "</button>" +


      '<div class="dropdown-menu">' +

      '<div style="padding:8px 11px">' +

      '<strong style="font-size:14px">' +

      USER.name +

      "</strong>" +

      '<div class="stat-label">' +

      USER.role +

      "</div>" +

      "</div>" +


      '<a class="dropdown-item" href="profile.html">' +

      '<i class="fa-solid fa-user"></i>' +

      "Profile" +

      "</a>" +


      '<a class="dropdown-item" href="profile.html#settings">' +

      '<i class="fa-solid fa-gear"></i>' +

      "Settings" +

      "</a>" +


      '<a class="dropdown-item" href="#" id="logoutBtn">' +

      '<i class="fa-solid fa-right-from-bracket"></i>' +

      "Logout" +

      "</a>" +


      "</div>" +

      "</div>";


    /* ---------- Main ---------- */

    var main = document.querySelector(".app-main");


    if (!main) {
      console.error(
        "app.js: .app-main element was not found."
      );

      return;
    }


    document.body.insertBefore(sidebar, main);

    document.body.insertBefore(backdrop, main);

    main.insertBefore(navbar, main.firstChild);


    /* =========================================================
       Mobile Drawer
       ========================================================= */

    var menuBtn =
      document.getElementById("menuBtn");


    if (menuBtn) {

      menuBtn.addEventListener("click", function () {

        sidebar.classList.add("open");

        backdrop.classList.add("show");

      });

    }


    backdrop.addEventListener("click", function () {

      sidebar.classList.remove("open");

      backdrop.classList.remove("show");

    });


    /* =========================================================
       Logout
       ========================================================= */

    var logoutBtn =
      document.getElementById("logoutBtn");


    if (logoutBtn) {

      logoutBtn.addEventListener("click", function (e) {

        e.preventDefault();

        logout();

      });

    }

  }


  /* =========================================================
     Dropdowns
     ========================================================= */

  function initDropdowns() {

    document.addEventListener("click", function (e) {

      var trigger =
        e.target.closest("[data-dropdown]");


      document
        .querySelectorAll(".dropdown.open")
        .forEach(function (dropdown) {

          if (
            !trigger ||
            dropdown !== trigger.closest(".dropdown")
          ) {

            dropdown.classList.remove("open");

          }

        });


      if (trigger) {

        trigger
          .closest(".dropdown")
          .classList.toggle("open");

      }

    });

  }


  /* =========================================================
     Button Ripple
     ========================================================= */

  function initRipple() {

    document.addEventListener("click", function (e) {

      var btn =
        e.target.closest(".btn");


      if (!btn) {
        return;
      }


      var rect =
        btn.getBoundingClientRect();


      var size =
        Math.max(rect.width, rect.height);


      var span =
        document.createElement("span");


      span.className = "ripple";


      span.style.width =
        span.style.height =
        size + "px";


      span.style.left =
        e.clientX -
        rect.left -
        size / 2 +
        "px";


      span.style.top =
        e.clientY -
        rect.top -
        size / 2 +
        "px";


      btn.appendChild(span);


      setTimeout(function () {

        span.remove();

      }, 600);

    });

  }


  /* =========================================================
     Toast Notifications
     ========================================================= */

  var ICONS = {

    success: "fa-circle-check",

    error: "fa-circle-exclamation",

    info: "fa-circle-info"

  };


  function toast(message, type) {

    type = type || "success";


    var stack =
      document.querySelector(".toast-stack");


    if (!stack) {

      stack =
        document.createElement("div");

      stack.className =
        "toast-stack";

      document.body.appendChild(stack);

    }


    var el =
      document.createElement("div");


    el.className =
      "toast " + type;


    el.innerHTML =

      '<i class="fa-solid ' +
      (ICONS[type] || ICONS.info) +
      '"></i>' +

      "<span>" +
      message +
      "</span>";


    stack.appendChild(el);


    setTimeout(function () {

      el.classList.add("hide");


      setTimeout(function () {

        el.remove();

      }, 300);

    }, 3200);

  }


  /* =========================================================
     Modal
     ========================================================= */

  function modal(opts) {

    var root =
      document.createElement("div");


    root.className =
      "modal-root open";


    root.innerHTML =

      '<div class="modal-bg"></div>' +

      '<div class="modal">' +

      '<div class="modal-header">' +

      "<h3>" +
      opts.title +
      "</h3>" +

      '<button class="icon-btn" data-close>' +
      '<i class="fa-solid fa-xmark"></i>' +
      "</button>" +

      "</div>" +


      '<div class="modal-body">' +

      opts.body +

      "</div>" +


      '<div class="modal-actions">' +

      '<button class="btn btn-secondary" data-close>' +
      "Cancel" +
      "</button>" +

      '<button class="btn btn-primary" data-confirm>' +

      (opts.confirm || "Confirm") +

      "</button>" +

      "</div>" +

      "</div>";


    document.body.appendChild(root);


    function close() {

      root.remove();

    }


    root
      .querySelector(".modal-bg")
      .addEventListener("click", close);


    root
      .querySelector("[data-close]")
      .addEventListener("click", close);


    root
      .querySelector("[data-confirm]")
      .addEventListener("click", function () {

        close();


        if (opts.onConfirm) {

          opts.onConfirm();

        }

      });

  }


  /* =========================================================
     Progress Bars & Charts Animation
     ========================================================= */

  function animateMeters() {

    requestAnimationFrame(function () {


      document
        .querySelectorAll("[data-progress]")
        .forEach(function (el) {

          el.style.width =
            el.getAttribute("data-progress") + "%";

        });


      document
        .querySelectorAll("[data-bar]")
        .forEach(function (el) {

          el.style.height =
            el.getAttribute("data-bar") + "%";

        });

    });

  }


  /* =========================================================
     Demo Form Guard
     ========================================================= */

  function initDemoForms() {

    document
      .querySelectorAll("form[data-demo]")
      .forEach(function (form) {

        form.addEventListener(
          "submit",
          function (e) {

            e.preventDefault();


            var go =
              form.getAttribute("data-go");


            toast(
              form.getAttribute("data-message") ||
              "Saved successfully",
              "success"
            );


            if (go) {

              setTimeout(function () {

                window.location.href = go;

              }, 700);

            }

          }
        );

      });

  }


  /* =========================================================
     Public API
     ========================================================= */

  window.App = {

    /* UI */
    toast: toast,
    modal: modal,
    user: USER,
    animateMeters: animateMeters,

    /* Backend */
    API_BASE_URL: API_BASE_URL,
    apiFetch: apiFetch,

    /* Token */
    getToken: getToken,
    setToken: setToken,
    removeToken: removeToken,

    /* Authentication */
    logout: logout,
    requireAuth: requireAuth,
    getCurrentUser: getCurrentUser,

    /* User */
    getStoredUser: getStoredUser,
    setStoredUser: setStoredUser

  };


  /* =========================================================
     Initialize Application
     ========================================================= */

  document.addEventListener(
    "DOMContentLoaded",
    function () {

      renderShell();

      initDropdowns();

      initRipple();

      initDemoForms();

      animateMeters();

    }
  );

})();