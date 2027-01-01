// Tech-X-Ventures main site — 1 Jan 2027 design methods pass.
// Hand-written equivalents, no libraries: hero 3D tilt uses CSS 3D
// transforms (not Three.js); scroll reveal uses IntersectionObserver
// (not GSAP ScrollTrigger). CSP stays script-src 'self' friendly.
(function () {
  "use strict";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Mobile navigation menu toggle */
  var menuToggle = document.getElementById("menuToggle");
  var navMenu = document.getElementById("navMenu");
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      var isOpen = navMenu.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Portal parallax — desktop fine pointer only, rAF throttled */
  var portal = document.querySelector(".cosmic-portal-container");
  if (portal && finePointer && !reducedMotion && window.innerWidth > 900) {
    var ticking = false;
    window.addEventListener("mousemove", function (e) {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var x = (window.innerWidth / 2 - e.clientX) / 45;
        var y = (window.innerHeight / 2 - e.clientY) / 45;
        portal.style.transform = "translate(calc(-50% + " + x + "px), calc(-50% + " + y + "px))";
        ticking = false;
      });
    }, { passive: true });
  }

  /* Method 5: hero 3D tilt cards following the cursor (CSS 3D + JS) */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".glass-info-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("tilting");
        card.style.transform =
          "rotateY(" + (px * 14).toFixed(2) + "deg) rotateX(" + (-py * 14).toFixed(2) + "deg) translateY(-2px)";
      });
      card.addEventListener("mouseleave", function () {
        card.classList.remove("tilting");
        card.style.transform = "";
      });
    });
  }

  /* Method 6: scroll reveal (IntersectionObserver, once, staggered) */
  var revealTargets = document.querySelectorAll(
    ".content-section .section-tag, .content-section .section-heading, " +
    ".glow-box, .focus-card, .tech-category, .project-box, " +
    ".roadmap-row, .collab-hero, .contact-card"
  );
  if (!reducedMotion && "IntersectionObserver" in window) {
    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", (i % 4) * 70 + "ms");
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  }
  /* No JS / reduced motion: .reveal is never added, content stays visible. */

  /* Animated counters — instant final value under reduced motion */
  var statNumbers = document.querySelectorAll(".stat-number");
  function setFinal(counter) {
    var target = parseFloat(counter.getAttribute("data-target"));
    var suffix = counter.getAttribute("data-suffix") || "";
    if (!isNaN(target)) counter.textContent = target + suffix;
  }
  function animateCounters() {
    statNumbers.forEach(function (counter) {
      if (reducedMotion) { setFinal(counter); return; }
      var target = parseFloat(counter.getAttribute("data-target"));
      var suffix = counter.getAttribute("data-suffix") || "";
      if (isNaN(target)) return;
      var current = 0, steps = 30, increment = target / steps;
      var timer = setInterval(function () {
        current += increment;
        if (current >= target) {
          counter.textContent = target + suffix;
          clearInterval(timer);
        } else {
          counter.textContent = Math.round(current) + suffix;
        }
      }, 30);
    });
  }

  /* Active nav highlighting on scroll, rAF throttled */
  var sections = document.querySelectorAll("section[id]");
  var navLinks = document.querySelectorAll("#navMenu a");
  var scrollTicking = false;
  window.addEventListener("scroll", function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      var scrollY = window.pageYOffset;
      sections.forEach(function (current) {
        var sectionHeight = current.offsetHeight;
        var sectionTop = current.offsetTop - 120;
        var sectionId = current.getAttribute("id");
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + sectionId);
          });
        }
      });
      scrollTicking = false;
    });
  }, { passive: true });

  window.addEventListener("DOMContentLoaded", function () {
    animateCounters();
    var yearElement = document.getElementById("year");
    if (yearElement) yearElement.textContent = new Date().getFullYear();
  });
})();
