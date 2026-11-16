/* ==========================================================
   YOUR SPICES - Contact Page Script
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Settings (edit here) ---------- */
  const CONFIG = {
    // Paste your form service URL here (Formspree, Web3Forms, your own server...).
    // While it is empty the form only simulates sending, so no message is delivered.
    endpoint: "",
    maxMessage: 1000,
    minMessage: 10,
    phone: "+920000000000",     // used for the Call and WhatsApp links (digits, with country code)
    email: "info@yourspices.com"
  };

  const $ = function (s, c) { return (c || document).querySelector(s); };
  const $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Validation rules ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

  const rules = {
    cName: function (v) {
      if (v.trim().length < 2) return "Please enter your full name.";
      return "";
    },
    cEmail: function (v) {
      if (!v.trim()) return "Please enter your email address.";
      if (!EMAIL_RE.test(v.trim())) return "Please enter a valid email address.";
      return "";
    },
    cPhone: function (v) {
      if (v.trim() && !PHONE_RE.test(v.trim())) return "Please enter a valid phone number.";
      return "";
    },
    cSubject: function (v) {
      if (!v) return "Please select a topic.";
      return "";
    },
    cMessage: function (v) {
      const len = v.trim().length;
      if (len < CONFIG.minMessage) return "Please write at least " + CONFIG.minMessage + " characters.";
      return "";
    },
    cConsent: function (v, el) {
      if (!el.checked) return "Please tick the box to continue.";
      return "";
    }
  };

  function showError(id, message) {
    const input = $("#" + id);
    const out = $('[data-error-for="' + id + '"]');
    const field = input.closest(".ct-field");
    if (field) field.classList.toggle("is-invalid", !!message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (out) {
      out.textContent = message;
      out.setAttribute("role", message ? "alert" : "");
    }
  }

  function validateField(id) {
    const el = $("#" + id);
    const message = rules[id](el.value, el);
    showError(id, message);
    return !message;
  }

  function validateAll() {
    let firstBad = null;
    Object.keys(rules).forEach(function (id) {
      if (!validateField(id) && !firstBad) firstBad = $("#" + id);
    });
    return firstBad;
  }

  /* ---------- Form ---------- */
  function initForm() {
    const form = $("#contactForm");
    if (!form) return;

    const success = $("#success");
    const status = $("#formStatus");
    const btn = $("#submitBtn");
    const msg = $("#cMessage");
    const count = $("#msgCount");
    const orderField = $("#orderField");
    const subject = $("#cSubject");

    const updateCount = function () {
      count.textContent = msg.value.length + " / " + CONFIG.maxMessage;
    };
    msg.addEventListener("input", updateCount);
    updateCount();

    // Order number field only matters for order questions
    subject.addEventListener("change", function () {
      orderField.hidden = subject.value !== "Order status";
    });

    // Validate when leaving a field, and clear the error while fixing it
    Object.keys(rules).forEach(function (id) {
      const el = $("#" + id);
      el.addEventListener("blur", function () { if (el.type !== "checkbox") validateField(id); });
      el.addEventListener("input", function () {
        if (el.closest(".ct-field") && el.closest(".ct-field").classList.contains("is-invalid")) validateField(id);
      });
      el.addEventListener("change", function () {
        if (el.type === "checkbox" || el.tagName === "SELECT") validateField(id);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";

      // Honeypot: a bot filled the hidden field, pretend it worked
      if ($("#cWebsite").value) return showSuccess();

      const firstBad = validateAll();
      if (firstBad) {
        firstBad.focus();
        return;
      }
      send();
    });

    function payload() {
      const data = {};
      new FormData(form).forEach(function (value, key) {
        if (key !== "website") data[key] = typeof value === "string" ? value.trim() : value;
      });
      return data;
    }

    function send() {
      btn.disabled = true;
      btn.textContent = "Sending...";

      const done = CONFIG.endpoint
        ? fetch(CONFIG.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload())
          }).then(function (res) {
            if (!res.ok) throw new Error("Request failed");
          })
        : new Promise(function (resolve) { setTimeout(resolve, 600); });   // demo mode

      done.then(showSuccess).catch(function () {
        status.textContent = "Sorry, your message could not be sent. Please try again or email us at " + CONFIG.email + ".";
      }).then(function () {
        btn.disabled = false;
        btn.textContent = "Send Message";
      });
    }

    function showSuccess() {
      const name = $("#cName").value.trim().split(/\s+/)[0] || "friend";
      $("#successName").textContent = name;
      $("#successEmail").textContent = $("#cEmail").value.trim();
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }

    $("#againBtn").addEventListener("click", function () {
      form.reset();
      updateCount();
      orderField.hidden = true;
      Object.keys(rules).forEach(function (id) { showError(id, ""); });
      success.hidden = true;
      form.hidden = false;
      $("#cName").focus();
    });
  }

  /* ---------- Phone / WhatsApp links from CONFIG ---------- */
  function initContactLinks() {
    const digits = CONFIG.phone.replace(/[^\d]/g, "");
    $$('[data-contact="whatsapp"]').forEach(function (a) { a.href = "https://wa.me/" + digits; });
    $$('[data-contact="phone"]').forEach(function (a) {
      a.href = "tel:+" + digits;
      a.textContent = CONFIG.phone.replace(/^\+92(\d{3})(\d+)$/, "+92 $1 $2");
    });
  }

  /* ---------- FAQ: one answer open at a time ---------- */
  function initFaq() {
    const items = $$(".ct-faq__item");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) { if (other !== item) other.open = false; });
      });
    });
  }

  /* ---------- Header & footer ---------- */
  function initHeader() {
    const header = $("#header");
    const nav = $("#nav");
    const toggle = $("#menuToggle");
    if (!header || !nav || !toggle) return;

    const onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 10); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const closeMenu = function () {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    $$(".nav__link").forEach(function (link) { link.addEventListener("click", closeMenu); });
    window.addEventListener("resize", function () { if (window.innerWidth > 768) closeMenu(); });
  }

  function initFooter() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    const form = $("#newsletterForm");
    const input = $("#newsletterEmail");
    const msg = $("#newsletterMsg");
    if (!form || !input || !msg) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const valid = EMAIL_RE.test(input.value.trim());
      msg.classList.toggle("is-error", !valid);
      msg.textContent = valid ? "Thank you for subscribing!" : "Please enter a valid email address.";
      if (valid) form.reset();
    });
  }

  /* ---------- Image fallback (no broken images) ---------- */
  function initImageFallback() {
    document.addEventListener("error", function (event) {
      const img = event.target;
      if (!img || img.tagName !== "IMG" || img.dataset.fallback) return;
      img.dataset.fallback = "1";
      const label = (img.alt || "Your Spices").slice(0, 22).replace(/[<>&"]/g, "");
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">' +
        '<rect width="200" height="100" fill="#faf0e9"/>' +
        '<text x="100" y="56" font-family="Georgia,serif" font-size="15" fill="#1f4a14" text-anchor="middle">' +
        label + "</text></svg>";
      img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }, true);
  }

  /* ---------- Init ---------- */
  initImageFallback();
  initHeader();
  initContactLinks();
  initForm();
  initFaq();
  initFooter();
})();