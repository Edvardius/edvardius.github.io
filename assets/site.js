// Shared script for all pages: language switch, contact e-mail, reveal animation,
// stat counters and project filters.
(function () {
    "use strict";

    // ---------- Language ----------
    // Polish is the default. Content for both languages lives in the HTML
    // (elements marked data-l="pl" / data-l="en"); CSS hides the inactive one.
    var root = document.documentElement;

    function readSavedLang() {
        try { return localStorage.getItem("lang"); } catch (e) { return null; }
    }

    function saveLang(lang) {
        try { localStorage.setItem("lang", lang); } catch (e) { /* storage unavailable */ }
    }

    function setLanguage(lang) {
        var isEn = lang === "en";
        root.classList.toggle("en", isEn);
        root.lang = isEn ? "en" : "pl";

        var title = root.getAttribute(isEn ? "data-title-en" : "data-title-pl");
        if (title) { document.title = title; }

        // Attributes that cannot be expressed with data-l elements (alt, aria-label).
        document.querySelectorAll("[data-alt-en]").forEach(function (el) {
            if (!el.hasAttribute("data-alt-pl")) { el.setAttribute("data-alt-pl", el.getAttribute("alt") || ""); }
            el.setAttribute("alt", el.getAttribute(isEn ? "data-alt-en" : "data-alt-pl"));
        });

        var select = document.getElementById("lang-select");
        if (select) { select.value = isEn ? "en" : "pl"; }
    }

    var select = document.getElementById("lang-select");
    if (select) {
        select.addEventListener("change", function () {
            setLanguage(select.value);
            saveLang(select.value);
        });
    }
    setLanguage(readSavedLang() === "en" ? "en" : "pl");

    // ---------- Contact e-mail (assembled at runtime to reduce spam harvesting) ----------
    document.querySelectorAll("[data-mail]").forEach(function (el) {
        var address = ["mtyszkiewicz", "gmail.com"].join("@");
        el.setAttribute("href", "mailto:" + address);
        if (el.hasAttribute("data-mail-text")) { el.textContent = address; }
    });

    // ---------- Current year in the footer ----------
    document.querySelectorAll("[data-year]").forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    // ---------- Reveal on scroll + stat counters ----------
    function animateCounter(el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        var prefix = el.getAttribute("data-prefix") || "";
        var suffix = el.getAttribute("data-suffix") || "";
        var duration = 1200;
        var start = null;

        function format(n) { return n.toLocaleString("pl-PL").replace(/ /g, " "); }

        function step(ts) {
            if (start === null) { start = ts; }
            var progress = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = prefix + format(Math.round(target * eased)) + suffix;
            if (progress < 1) { requestAnimationFrame(step); }
        }
        requestAnimationFrame(step);
    }

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if ("IntersectionObserver" in window && !reduceMotion) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) { return; }
                entry.target.classList.add("visible");
                entry.target.querySelectorAll("[data-count]").forEach(animateCounter);
                observer.unobserve(entry.target);
            });
        // Threshold 0: a ratio threshold never fires for sections taller than
        // the viewport (e.g. the long project list on phones).
        }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
        document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });
    } else {
        document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
        document.querySelectorAll("[data-count]").forEach(function (el) {
            el.textContent = (el.getAttribute("data-prefix") || "") +
                parseInt(el.getAttribute("data-count"), 10).toLocaleString("pl-PL").replace(/ /g, " ") +
                (el.getAttribute("data-suffix") || "");
        });
    }

    // ---------- Project filters ----------
    var filterButtons = document.querySelectorAll(".filter");
    filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var category = btn.getAttribute("data-filter");
            filterButtons.forEach(function (b) { b.classList.toggle("active", b === btn); });
            document.querySelectorAll(".project").forEach(function (card) {
                var cats = (card.getAttribute("data-cat") || "").split(" ");
                card.classList.toggle("hidden", category !== "all" && cats.indexOf(category) === -1);
            });
        });
    });
})();
