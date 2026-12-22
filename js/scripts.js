(function () {
  var root = document.documentElement;
  root.classList.add("js");

  // Light / dark theme. The head script already set data-theme; this keeps
  // the toggle, the browser bar colour and system changes in step.
  // Phone / tablet menu.
  var nav = document.getElementById("nav");
  var menuBtn = document.getElementById("menu-toggle");
  function setMenu(open) {
    if (!nav || !menuBtn) return;
    nav.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(!nav.classList.contains("menu-open"));
    });
    document.querySelectorAll("#nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("menu-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("menu-open") && !nav.contains(e.target)) setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080) setMenu(false);
    });
  }

  var toggle = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    var dark = t === "dark";
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#131a24" : "#f4ede3");
    if (toggle) {
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
  }
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", next); } catch (e) {}
      var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) { applyTheme(next); return; }
      if (document.startViewTransition) {
        // The new theme grows out of the toggle as a circle.
        var r = toggle.getBoundingClientRect();
        var x = r.left + r.width / 2, y = r.top + r.height / 2;
        var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        var vt = document.startViewTransition(function () { applyTheme(next); });
        vt.ready.then(function () {
          root.animate(
            { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
            { duration: 550, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        });
      } else {
        // Older browsers: a short colour cross-fade.
        root.classList.add("theme-fade");
        applyTheme(next);
        setTimeout(function () { root.classList.remove("theme-fade"); }, 450);
      }
    });
  }
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    var follow = function (e) {
      var saved = null;
      try { saved = localStorage.getItem("theme"); } catch (err) {}
      if (saved !== "light" && saved !== "dark") applyTheme(e.matches ? "dark" : "light");
    };
    if (mq.addEventListener) mq.addEventListener("change", follow);
    else if (mq.addListener) mq.addListener(follow);
  }

  // Stagger reveals that share a parent.
  var items = document.querySelectorAll(".reveal");
  items.forEach(function (el) {
    var siblings = el.parentElement.querySelectorAll(":scope > .reveal");
    var i = Array.prototype.indexOf.call(siblings, el);
    if (i > 0) el.style.setProperty("--d", Math.min(i * 0.08, 0.5) + "s");
  });

  // Anything already on screen at load is shown by a plain timer, so the
  // hero never depends on IntersectionObserver (which can stall in
  // background tabs and some in-app browsers).
  setTimeout(function () {
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    });
  }, 60);

  // Last-resort safety net: never leave content hidden.
  setTimeout(function () {
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.5) el.classList.add("in");
    });
  }, 2500);

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Nav background and mobile call button once past the hero.
  var nav = document.getElementById("nav");
  var fab = document.querySelector(".fab");
  var visit = document.getElementById("visit");
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 24);
    var nearVisit = visit && visit.getBoundingClientRect().top < window.innerHeight * 0.8;
    fab.classList.toggle("show", y > window.innerHeight * 0.7 && !nearVisit);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
