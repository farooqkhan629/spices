/* ==========================================================
   YOUR SPICES - Main Script
   ========================================================== */
(function () {
  "use strict";

  const products = [
  { id: 1, name: "Turmeric Powder",   img: "assets/images/T1.jpg", price: 280, old: 320, rating: 5, isNew: true,  tabs: ["new"],              popular: true  },
  { id: 2, name: "Red Chilli Powder", img: "assets/images/R1.jpg", price: 350, old: 400, rating: 4, isNew: true,  tabs: ["new", "featured"], popular: false },
  { id: 3, name: "Black Pepper",      img: "assets/images/B1.jpg",      price: 520, old: 600, rating: 5, isNew: true,  tabs: ["new", "best"],     popular: true  },
  { id: 4, name: "Cumin Seeds",       img: "assets/images/cuminseeds.jpg",       price: 300, old: 340, rating: 4, isNew: true,  tabs: ["new"],              popular: false },
  { id: 5, name: "Coriander Powder",  img: "assets/images/coriander.jpg",  price: 240, old: 280, rating: 4, isNew: false, tabs: ["featured", "best"], popular: true  },
  { id: 6, name: "Garam Masala",      img: "assets/images/garamm.png",      price: 420, old: 480, rating: 5, isNew: false, tabs: ["featured", "best"], popular: true  },
  { id: 7, name: "Cinnamon Sticks",   img: "assets/images/.jpg",   price: 380, old: 430, rating: 4, isNew: false, tabs: ["featured"],         popular: false },
  { id: 8, name: "Green Cardamom",    img: "assets/images/gcardamom.jpg",    price: 890, old: 980, rating: 5, isNew: false, tabs: ["best"],             popular: false }
];

  const MAX_PER_GRID = 4;

  /* ---------- Helpers ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const formatPrice = (value) => "Rs. " + value.toLocaleString("en-US");

  const icons = {
    heart:
      '<svg viewBox="0 0 24 24" width="16" height="16" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    cart:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 8H6"/></svg>'
  };

  /* ---------- Product Card Template ---------- */
  function createCard(product, index) {
    const stars = Array.from({ length: 5 }, (_, i) =>
      `<span class="${i < product.rating ? "is-on" : ""}">★</span>`
    ).join("");

    return `
      <article class="product-card" style="animation-delay:${index * 0.07}s">
        <div class="product-card__media">
          ${product.isNew ? '<span class="product-card__badge">New</span>' : ""}
          <button class="product-card__wish" type="button" data-action="wish"
                  aria-label="Add ${product.name} to wishlist" aria-pressed="false">${icons.heart}</button>
          <img src="${product.img}" alt="${product.name}" loading="lazy">
          <div class="product-card__actions">
            <button class="product-card__action" type="button" data-action="cart"
                    aria-label="Add ${product.name} to cart">${icons.cart}</button>
          </div>
        </div>
        <div class="product-card__body">
          <div class="stars" role="img" aria-label="Rated ${product.rating} out of 5">${stars}</div>
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__price">
            <span class="now">${formatPrice(product.price)}</span>
            <del>${formatPrice(product.old)}</del>
          </p>
        </div>
      </article>`;
  }

  function renderGrid(container, list) {
    if (!container) return;
    container.innerHTML = list.slice(0, MAX_PER_GRID).map(createCard).join("");
  }

  /* ---------- Best Products Tabs ---------- */
  function initTabs() {
    const grid = $("#bestGrid");
    const buttons = $$(".tabs__btn");
    if (!grid || !buttons.length) return;

    const showTab = (tab) => {
      renderGrid(grid, products.filter((p) => p.tabs.includes(tab)));
      buttons.forEach((btn) => {
        const active = btn.dataset.tab === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    };

    buttons.forEach((btn) => btn.addEventListener("click", () => showTab(btn.dataset.tab)));
    showTab("new");
  }

  /* ---------- Popular Products ---------- */
  function initPopular() {
    renderGrid($("#popularGrid"), products.filter((p) => p.popular));
  }

  /* ---------- Cart & Wishlist (event delegation) ---------- */
  function initCardActions() {
    const cartCount = $("#cartCount");
    let count = 0;

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-action]");
      if (!trigger) return;

      if (trigger.dataset.action === "cart" && cartCount) {
        count += 1;
        cartCount.textContent = count;
      }

      if (trigger.dataset.action === "wish") {
        const pressed = trigger.getAttribute("aria-pressed") === "true";
        trigger.setAttribute("aria-pressed", String(!pressed));
      }
    });
  }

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

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    const input = $("#newsletterEmail");
    const msg = $("#newsletterMsg");
    if (!form || !input || !msg) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());

      msg.classList.toggle("is-error", !valid);
      msg.textContent = valid
        ? "Thank you for subscribing!"
        : "Please enter a valid email address.";

      if (valid) form.reset();
    });
  }

  /* ---------- Spice Map ---------- */
  function initSpiceMap() {
    const dots = $$(".map-dot");
    const items = $$(".map-list__item");
    if (!dots.length || !items.length) return;

    const setActive = (region) => {
      dots.forEach((dot) => dot.classList.toggle("is-active", dot.dataset.region === region));
      items.forEach((item) => item.classList.toggle("is-active", item.dataset.region === region));
    };

    items.forEach((item) => {
      item.addEventListener("mouseenter", () => setActive(item.dataset.region));
      item.addEventListener("focus", () => setActive(item.dataset.region));
      item.addEventListener("mouseleave", () => setActive(null));
      item.addEventListener("blur", () => setActive(null));
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = dot.classList.contains("is-active");
        setActive(isOpen ? null : dot.dataset.region);
      });
    });

    // Tap outside the map to close the tooltip (mobile)
    document.addEventListener("click", () => setActive(null));
  }

  /* ---------- Customer Reviews slider ---------- */
  function initReviews() {
    const track = $("#reviewsTrack");
    const prev = $("#reviewsPrev");
    const next = $("#reviewsNext");
    const dotsBox = $("#reviewsDots");
    if (!track || !prev || !next || !dotsBox) return;

    const cards = $$(".review", track);
    if (cards.length < 2) return;

    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const maxScroll = () => track.scrollWidth - track.clientWidth;

    dotsBox.innerHTML = cards.map(() => '<span class="reviews__dot"></span>').join("");
    const dots = $$(".reviews__dot", dotsBox);

    const update = () => {
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= maxScroll() - 2;
      const index = atEnd ? cards.length - 1 : Math.round(track.scrollLeft / step());

      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
      prev.disabled = atStart;
      next.disabled = atEnd;
    };

    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Init ---------- */
  function init() {
    initHeader();
    initTabs();
    initPopular();
    initCardActions();
    initNewsletter();
    initSpiceMap();
    initReviews();
    initYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* ==========================================================
   YOUR SPICES - Main Script
   ========================================================== */
(function () {
  "use strict";

  const products = [
  { id: 1, name: "Turmeric Powder",   img: "assets/images/T1.jpg", price: 280, old: 320, rating: 5, isNew: true,  tabs: ["new"],              popular: true  },
  { id: 2, name: "Red Chilli Powder", img: "assets/images/R1.jpg", price: 350, old: 400, rating: 4, isNew: true,  tabs: ["new", "featured"], popular: false },
  { id: 3, name: "Black Pepper",      img: "assets/images/B1.jpg",      price: 520, old: 600, rating: 5, isNew: true,  tabs: ["new", "best"],     popular: true  },
  { id: 4, name: "Cumin Seeds",       img: "assets/images/cuminseeds.jpg",       price: 300, old: 340, rating: 4, isNew: true,  tabs: ["new"],              popular: false },
  { id: 5, name: "Coriander Powder",  img: "assets/images/coriander.jpg",  price: 240, old: 280, rating: 4, isNew: false, tabs: ["featured", "best"], popular: true  },
  { id: 6, name: "Garam Masala",      img: "assets/images/garamm.png",      price: 420, old: 480, rating: 5, isNew: false, tabs: ["featured", "best"], popular: true  },
  { id: 7, name: "Cinnamon Sticks",   img: "assets/images/csticks.jpg",   price: 380, old: 430, rating: 4, isNew: false, tabs: ["featured"],         popular: false },
  { id: 8, name: "Green Cardamom",    img: "assets/images/gcardamom.jpg",    price: 890, old: 980, rating: 5, isNew: false, tabs: ["best"],             popular: false }
];

  const MAX_PER_GRID = 4;

  /* ---------- Helpers ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const formatPrice = (value) => "Rs. " + value.toLocaleString("en-US");

  const icons = {
    heart:
      '<svg viewBox="0 0 24 24" width="16" height="16" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    cart:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 8H6"/></svg>'
  };

  /* ---------- Product Card Template ---------- */
  function createCard(product, index) {
    const stars = Array.from({ length: 5 }, (_, i) =>
      `<span class="${i < product.rating ? "is-on" : ""}">★</span>`
    ).join("");

    return `
      <article class="product-card" style="animation-delay:${index * 0.07}s">
        <div class="product-card__media">
          ${product.isNew ? '<span class="product-card__badge">New</span>' : ""}
          <button class="product-card__wish" type="button" data-action="wish"
                  aria-label="Add ${product.name} to wishlist" aria-pressed="false">${icons.heart}</button>
          <img src="${product.img}" alt="${product.name}" loading="lazy">
          <div class="product-card__actions">
            <button class="product-card__action" type="button" data-action="cart"
                    aria-label="Add ${product.name} to cart">${icons.cart}</button>
          </div>
        </div>
        <div class="product-card__body">
          <div class="stars" role="img" aria-label="Rated ${product.rating} out of 5">${stars}</div>
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__price">
            <span class="now">${formatPrice(product.price)}</span>
            <del>${formatPrice(product.old)}</del>
          </p>
        </div>
      </article>`;
  }

  function renderGrid(container, list) {
    if (!container) return;
    container.innerHTML = list.slice(0, MAX_PER_GRID).map(createCard).join("");
  }

  /* ---------- Best Products Tabs ---------- */
  function initTabs() {
    const grid = $("#bestGrid");
    const buttons = $$(".tabs__btn");
    if (!grid || !buttons.length) return;

    const showTab = (tab) => {
      renderGrid(grid, products.filter((p) => p.tabs.includes(tab)));
      buttons.forEach((btn) => {
        const active = btn.dataset.tab === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    };

    buttons.forEach((btn) => btn.addEventListener("click", () => showTab(btn.dataset.tab)));
    showTab("new");
  }

  /* ---------- Popular Products ---------- */
  function initPopular() {
    renderGrid($("#popularGrid"), products.filter((p) => p.popular));
  }

  /* ---------- Cart & Wishlist (event delegation) ---------- */
  function initCardActions() {
    const cartCount = $("#cartCount");
    let count = 0;

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-action]");
      if (!trigger) return;

      if (trigger.dataset.action === "cart" && cartCount) {
        count += 1;
        cartCount.textContent = count;
      }

      if (trigger.dataset.action === "wish") {
        const pressed = trigger.getAttribute("aria-pressed") === "true";
        trigger.setAttribute("aria-pressed", String(!pressed));
      }
    });
  }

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

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    const input = $("#newsletterEmail");
    const msg = $("#newsletterMsg");
    if (!form || !input || !msg) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());

      msg.classList.toggle("is-error", !valid);
      msg.textContent = valid
        ? "Thank you for subscribing!"
        : "Please enter a valid email address.";

      if (valid) form.reset();
    });
  }

  /* ---------- Spice Map ---------- */
  function initSpiceMap() {
    const dots = $$(".map-dot");
    const items = $$(".map-list__item");
    if (!dots.length || !items.length) return;

    const setActive = (region) => {
      dots.forEach((dot) => dot.classList.toggle("is-active", dot.dataset.region === region));
      items.forEach((item) => item.classList.toggle("is-active", item.dataset.region === region));
    };

    items.forEach((item) => {
      item.addEventListener("mouseenter", () => setActive(item.dataset.region));
      item.addEventListener("focus", () => setActive(item.dataset.region));
      item.addEventListener("mouseleave", () => setActive(null));
      item.addEventListener("blur", () => setActive(null));
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = dot.classList.contains("is-active");
        setActive(isOpen ? null : dot.dataset.region);
      });
    });

    // Tap outside the map to close the tooltip (mobile)
    document.addEventListener("click", () => setActive(null));
  }

  /* ---------- Customer Reviews slider ---------- */
  function initReviews() {
    const track = $("#reviewsTrack");
    const prev = $("#reviewsPrev");
    const next = $("#reviewsNext");
    const dotsBox = $("#reviewsDots");
    if (!track || !prev || !next || !dotsBox) return;

    const cards = $$(".review", track);
    if (cards.length < 2) return;

    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const maxScroll = () => track.scrollWidth - track.clientWidth;

    dotsBox.innerHTML = cards.map(() => '<span class="reviews__dot"></span>').join("");
    const dots = $$(".reviews__dot", dotsBox);

    const update = () => {
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= maxScroll() - 2;
      const index = atEnd ? cards.length - 1 : Math.round(track.scrollLeft / step());

      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
      prev.disabled = atStart;
      next.disabled = atEnd;
    };

    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Feast capsule slider ---------- */
  function initCapsules() {
    const track = $("#capTrack");
    const dotsBox = $("#capDots");
    if (!track || !dotsBox) return;

    const cards = $$(".cp", track);
    if (cards.length < 2) return;

    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const maxScroll = () => track.scrollWidth - track.clientWidth;

    dotsBox.innerHTML = cards
      .map((_, i) => '<button type="button" class="fe__dot" aria-label="Show item ' + (i + 1) + '"></button>')
      .join("");
    const dots = $$(".fe__dot", dotsBox);

    const update = () => {
      const atEnd = track.scrollLeft >= maxScroll() - 2;
      const index = atEnd ? cards.length - 1 : Math.round(track.scrollLeft / step());
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
      cards.forEach((card, i) => card.classList.toggle("is-active", i === index));
    };

    dots.forEach((dot, i) =>
      dot.addEventListener("click", () => track.scrollTo({ left: i * step(), behavior: "smooth" }))
    );
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Init ---------- */
  function init() {
    initHeader();
    initTabs();
    initPopular();
    initCardActions();
    initNewsletter();
    initSpiceMap();
    initReviews();
    initCapsules();
    initYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();


  function init() {
    initHeader();
    initTabs();
    initPopular();
    initCardActions();
    initNewsletter();
    initNewsletterBanner();
    initSpiceMap();
    initReviews();
    initCapsules();
    initYear();
  }