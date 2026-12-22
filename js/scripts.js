(function () {
  var root = document.documentElement;
  root.classList.add("js");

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
