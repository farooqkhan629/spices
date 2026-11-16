/* ==========================================================
   YOUR SPICES - About Page Script
   ========================================================== */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* Tells the CSS that JavaScript is running (used by the reveal effect) */
  document.documentElement.classList.add("js");

  /* ---------- Header: scroll shadow & mobile menu ---------- */
  function initHeader() {
    const header = $("#header");
    const nav = $("#nav");
    const toggle = $("#menuToggle");
    if (!header || !nav || !toggle) return;

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const closeMenu = () => {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    $$(".nav__link").forEach((link) => link.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((item, i) => {
      // Small stagger for items that sit next to each other
      item.style.transitionDelay = (i % 4) * 0.08 + "s";
      observer.observe(item);
    });
  }

  /* ---------- FAQ: only one answer open at a time ---------- */
  function initFaq() {
    const items = $$("#faq .ab-faq__item");
    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ---------- Image fallback (no broken images) ---------- */
  function initImageFallback() {
    document.addEventListener(
      "error",
      (event) => {
        const img = event.target;
        if (!img || img.tagName !== "IMG" || img.dataset.fallback) return;
        img.dataset.fallback = "1";
        const label = (img.alt || "Your Spices").slice(0, 28).replace(/[<>&"]/g, "");
        const svg =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
          '<rect width="400" height="300" fill="#faf0e9"/>' +
          '<text x="200" y="158" font-family="Georgia,serif" font-size="22" fill="#1f4a14" text-anchor="middle">' +
          label + "</text></svg>";
        img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
      },
      true
    );
  }

  /* ---------- Footer: year & newsletter ---------- */
  function initFooter() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    const form = $("#newsletterForm");
    const input = $("#newsletterEmail");
    const msg = $("#newsletterMsg");
    if (!form || !input || !msg) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      msg.classList.toggle("is-error", !valid);
      msg.textContent = valid ? "Thank you for subscribing!" : "Please enter a valid email address.";
      if (valid) form.reset();
    });
  }

  /* ---------- Init ---------- */
  initImageFallback();
  initHeader();
  initReveal();
  initFaq();
  initFooter();
})();