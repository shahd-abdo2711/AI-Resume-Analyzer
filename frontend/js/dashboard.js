/* =========================================================
   dashboard.js — Dashboard data rendering
   Loads current user from FastAPI + renders dashboard data
   ========================================================= */

(function () {
    "use strict";


    // =========================================================
    // Load Current User
    // =========================================================

   async function loadCurrentUser() {
    try {
        const response = await apiFetch("/auth/me");

        if (!response) {
            return;
        }

        if (!response.ok) {
            console.error("Failed to get current user");
            return;
        }

        const user = await response.json();

        console.log("Current user:", user);

        // =========================
        // Display user's name
        // =========================

        const welcomeUser = document.getElementById("welcomeUser");

        if (welcomeUser && user.full_name) {
            welcomeUser.textContent =
                "Welcome back, " + user.full_name;
        }

    } catch (error) {
        console.error(
            "Failed to load current user:",
            error
        );
    }
}



    // =========================================================
    // Dashboard Dummy Data
    // =========================================================

    var DATA = {

        stats: [

            {
                label: "Resume Score",
                value: "86",
                suffix: "/100",
                icon: "fa-file-circle-check",
                trend: "+8 this week"
            },

            {
                label: "Best Job Match",
                value: "92",
                suffix: "%",
                icon: "fa-bullseye",
                trend: "Senior Frontend Dev"
            },

            {
                label: "Recommended Jobs",
                value: "24",
                suffix: "",
                icon: "fa-briefcase",
                trend: "6 new today"
            },

            {
                label: "Missing Skills",
                value: "5",
                suffix: "",
                icon: "fa-lightbulb",
                trend: "2 high priority"
            }

        ],


        uploads: [

            {
                name: "Sarah_Mitchell_Frontend.pdf",
                date: "Aug 2, 2026",
                size: "412 KB",
                score: 86,
                status: "Analyzed"
            },

            {
                name: "Sarah_Mitchell_2026.docx",
                date: "Jul 21, 2026",
                size: "228 KB",
                score: 78,
                status: "Analyzed"
            },

            {
                name: "Portfolio_Resume_v3.pdf",
                date: "Jun 30, 2026",
                size: "509 KB",
                score: 71,
                status: "Archived"
            }

        ],


        jobs: [

            {
                title: "Senior Frontend Engineer",
                company: "Nimbus Labs",
                match: 92
            },

            {
                title: "UI Engineer, Design Systems",
                company: "Palette",
                match: 88
            },

            {
                title: "React Developer",
                company: "Northstar",
                match: 84
            }

        ],


        missing: [

            {
                skill: "TypeScript (advanced)",
                level: 45,
                priority: "High"
            },

            {
                skill: "AWS / Cloud basics",
                level: 30,
                priority: "High"
            },

            {
                skill: "Testing (Playwright)",
                level: 55,
                priority: "Medium"
            },

            {
                skill: "GraphQL",
                level: 62,
                priority: "Low"
            }

        ],


        activity: [
            40,
            62,
            48,
            78,
            66,
            88,
            74
        ]

    };



    // =========================================================
    // Badge Helper
    // =========================================================

    function badgeFor(status) {

        return status === "Analyzed"
            ? "badge-success"
            : "badge-muted";

    }



    // =========================================================
    // Render Dashboard
    // =========================================================

    function render() {


        // Load logged-in user
        loadCurrentUser();



        // =====================================================
        // Statistics Cards
        // =====================================================

        var stats =
            document.getElementById("statsGrid");


        if (stats) {

            stats.innerHTML = DATA.stats

                .map(function (s, i) {

                    return (

                        '<article class="card card-lift animate-in d' +
                        (i + 1) +
                        '">' +

                        '<div class="row" style="justify-content:space-between;align-items:flex-start">' +

                        '<div>' +

                        '<div class="stat-label">' +
                        s.label +
                        "</div>" +

                        '<div class="stat-value">' +
                        s.value +

                        '<small style="font-size:15px;color:var(--muted)">' +
                        s.suffix +
                        "</small>" +

                        "</div>" +

                        "</div>" +

                        '<div class="stat-icon">' +

                        '<i class="fa-solid ' +
                        s.icon +
                        '"></i>' +

                        "</div>" +

                        "</div>" +

                        '<div class="stat-label" style="margin-top:10px">' +

                        '<i class="fa-solid fa-arrow-trend-up" style="color:var(--success)"></i> ' +

                        s.trend +

                        "</div>" +

                        "</article>"

                    );

                })

                .join("");

        }



        // =====================================================
        // Recent Uploads
        // =====================================================

        var uploads =
            document.getElementById("uploadsBody");


        if (uploads) {

            uploads.innerHTML = DATA.uploads

                .map(function (u) {

                    return (

                        "<tr>" +

                        "<td>" +

                        "<i class='fa-solid fa-file-pdf' " +
                        "style='color:var(--danger);margin-right:8px'></i>" +

                        u.name +

                        "</td>" +

                        "<td>" +
                        u.date +
                        "</td>" +

                        "<td>" +
                        u.size +
                        "</td>" +

                        "<td>" +

                        "<strong>" +
                        u.score +
                        "</strong>/100" +

                        "</td>" +

                        '<td>' +

                        '<span class="badge ' +
                        badgeFor(u.status) +
                        '">' +

                        u.status +

                        "</span>" +

                        "</td>" +

                        '<td>' +

                        '<a class="link" href="analysis.html">' +

                        "View" +

                        "</a>" +

                        "</td>" +

                        "</tr>"

                    );

                })

                .join("");

        }



        // =====================================================
        // Recommended Jobs
        // =====================================================

        var jobs =
            document.getElementById("topJobs");


        if (jobs) {

            jobs.innerHTML = DATA.jobs

                .map(function (j) {

                    return (

                        '<div class="mini-row">' +

                        '<div>' +

                        '<strong style="font-size:14px">' +

                        j.title +

                        "</strong>" +

                        '<div class="stat-label">' +

                        j.company +

                        "</div>" +

                        "</div>" +

                        '<span class="badge badge-success">' +

                        j.match +

                        "% match" +

                        "</span>" +

                        "</div>"

                    );

                })

                .join("");

        }



        // =====================================================
        // Missing Skills
        // =====================================================

        var missing =
            document.getElementById("missingSkills");


        if (missing) {

            missing.innerHTML = DATA.missing

                .map(function (m) {

                    var cls =
                        m.priority === "High"
                            ? "danger"
                            : m.priority === "Medium"
                                ? "warning"
                                : "success";


                    return (

                        "<div>" +

                        '<div class="row" style="justify-content:space-between">' +

                        '<span style="font-size:14px;font-weight:500">' +

                        m.skill +

                        "</span>" +

                        '<span class="badge badge-' +
                        cls +
                        '">' +

                        m.priority +

                        "</span>" +

                        "</div>" +

                        '<div class="progress ' +
                        cls +
                        '" style="margin-top:8px">' +

                        '<span data-progress="' +
                        m.level +
                        '"></span>' +

                        "</div>" +

                        "</div>"

                    );

                })

                .join("");

        }



        // =====================================================
        // Activity Chart
        // =====================================================

        var chart =
            document.getElementById("activityChart");


        if (chart) {

            chart.innerHTML = DATA.activity

                .map(function (v) {

                    return (

                        '<span data-bar="' +
                        v +
                        '" style="height:0"></span>'

                    );

                })

                .join("");

        }



        // =====================================================
        // Animate Progress Bars
        // =====================================================

        if (window.App) {

            window.App.animateMeters();

        }

    }



    // =========================================================
    // Start Dashboard
    // =========================================================

    document.addEventListener(
        "DOMContentLoaded",
        render
    );


})();