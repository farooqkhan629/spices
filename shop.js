/* ==========================================================
   YOUR SPICES - Shop Page Script
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Settings (edit these) ---------- */
  const CONFIG = {
    currency: "Rs. ",
    imgPath: "assets/images/",      // folder that holds product images
    imgExt: ".png",                 // product image extension
    pageSize: 12,                   // products per page
    freeShipping: 2000,             // free delivery above this subtotal
    shippingFee: 200,               // delivery charge below that
    saleEnd: "2026-11-30T23:59:59", // mega sale end date/time
    coupons: { SPICE10: 10, WELCOME5: 5 } // code: percent off
  };

  const KEYS = { cart: "ys_cart", wish: "ys_wish", coupon: "ys_coupon" };

  /* ---------- Product images (edit here) ----------
     Har product ki image ka file naam yahan likho (product id : "file-name").
     Folder CONFIG.imgPath se aata hai. Jis product ka naam yahan nahi hoga,
     uski image product ke naam se khud banegi (Turmeric Powder -> turmeric-powder.png).
  --------------------------------------------------- */
  const IMAGES = {
    1:  "T1.jpg",
    2:  "R1.jpg",
    3:  "coriander.jpg",
    4:  "cuminseeds.jpg",
    5:  "B1.jpg",
    6:  "kmirch.jpg",
    7:  "chilliflakes.png",
    8:  "B1.jpg",
    9:  "cuminseeds.jpg",
    10: "gcardamom.jpg",
    11: "csticks.jpg",
    12: "cloves.jpg",
    13: "staranise.jpg",
    14: "bayleaves.png",
    15: "musturd.png",
    16: "fenal.png",
    17: "driedoregano.png",
    18: "garamm.png",
    19: "biryani.png",
    20: "chana.jpg",
    21: "nihari.jpg",
    22: "kabab.jpg",
    23: "sajji.jpg",
    24: "kitchen.png",
    25: "4pack.jpg",
    26: "bbq4.jpg",
    27: "starterbox.jpg",
    28: "familypack.jpg"
  };

  const CATS = {
    powder: "Ground Powders",
    whole: "Whole Spices",
    blend: "Masala Blends",
    herb: "Herbs & Seeds",
    bundle: "Bundles"
  };

  /* ---------- Helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => CONFIG.currency + Math.round(n).toLocaleString("en-US");
  const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const clamp = (n) => Math.min(99, Math.max(1, n));

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) { /* storage blocked: ignore */ }
    }
  };

  const ICON = {
    heart:
      '<svg viewBox="0 0 24 24" width="17" height="17" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>'
  };

  /* ---------- Product Data ----------
     P(id, name, category, price, old price, rating, reviews, weight, description, options)
     Image file = IMAGES[id] (see above), otherwise the slug of the name
  ------------------------------------ */
  const P = (id, name, cat, price, old, rating, reviews, weight, desc, o = {}) =>
    Object.assign(
      {
        id, name, cat, price, old, rating, reviews, weight, desc,
        type: cat === "bundle" ? "bundle" : "single",
        stock: true, isNew: false, best: false, deal: false, mega: false, items: null,
        img: CONFIG.imgPath + (IMAGES[id] || slug(name) + CONFIG.imgExt)
      },
      o
    );

  const PRODUCTS = [
    P(1, "Turmeric Powder", "powder", 280, 320, 5, 214, "200g", "Bright, earthy haldi with a warm golden colour and no added colours.", { best: true, isNew: true }),
    P(2, "Red Chilli Powder", "powder", 350, 400, 4.5, 186, "200g", "Vibrant heat and deep red colour, ground from sun-dried chillies.", { best: true, deal: true }),
    P(3, "Coriander Powder", "powder", 240, 280, 4, 132, "200g", "Fresh, citrusy and mildly sweet. The base of every great curry.", {}),
    P(4, "Cumin Powder", "powder", 320, 360, 4.5, 98, "200g", "Warm, nutty zeera ground fresh to lock in the aroma.", { deal: true }),
    P(5, "Black Pepper Powder", "powder", 520, 600, 5, 167, "100g", "Sharp, bold and aromatic. Freshly milled from whole peppercorns.", { isNew: true }),
    P(6, "Kashmiri Chilli Powder", "powder", 450, 520, 4.5, 121, "200g", "Rich red colour with gentle heat, perfect for karahi and tandoori.", { mega: true, isNew: true }),
    P(7, "Chilli Flakes", "powder", 280, 330, 4, 76, "100g", "Crushed red chilli flakes for pizza, pasta, salads and marinades.", {}),
    P(8, "Whole Black Pepper", "whole", 560, 650, 5, 143, "100g", "Plump peppercorns with a strong, lingering heat.", {}),
    P(9, "Cumin Seeds", "whole", 300, 340, 4.5, 109, "200g", "Aromatic whole zeera for tadka, rice and raita.", { deal: true }),
    P(10, "Green Cardamom", "whole", 890, 980, 5, 201, "50g", "Fragrant elaichi pods, hand-selected for chai, desserts and biryani.", { mega: true, best: true }),
    P(11, "Cinnamon Sticks", "whole", 380, 430, 4, 88, "100g", "Sweet, woody dalchini sticks for curries, tea and rice.", {}),
    P(12, "Cloves", "whole", 640, 720, 4.5, 64, "50g", "Intense, warming laung with a rich aroma.", { deal: true }),
    P(13, "Star Anise", "whole", 420, 480, 4, 52, "50g", "Star-shaped badiyan with a sweet liquorice note.", { stock: false }),
    P(14, "Bay Leaves", "herb", 160, 190, 4, 47, "25g", "Dried tej patta that adds a subtle depth to slow-cooked dishes.", {}),
    P(15, "Mustard Seeds", "herb", 180, 210, 4, 71, "200g", "Crisp, pungent seeds that bring depth to every tadka.", { deal: true }),
    P(16, "Fennel Seeds", "herb", 260, 300, 4.5, 83, "200g", "Sweet, cooling saunf, great after meals or in curries.", {}),
    P(17, "Dried Oregano", "herb", 220, 260, 4, 39, "50g", "Fragrant dried oregano for pizza, pasta and grills.", { isNew: true }),
    P(18, "Garam Masala", "blend", 420, 480, 5, 238, "100g", "A warm, rich blend of whole spices ground to perfection.", { best: true }),
    P(19, "Biryani Masala", "blend", 380, 440, 4.5, 192, "100g", "The aromatic blend behind a perfect, fragrant biryani.", { best: true }),
    P(20, "Chana Masala", "blend", 340, 390, 4, 77, "100g", "Tangy, spicy mix for authentic chickpea curry.", {}),
    P(21, "Nihari Masala", "blend", 360, 420, 4.5, 69, "100g", "Slow-cook spice mix for rich, traditional nihari.", { isNew: true }),
    P(22, "Chapli Kebab Masala", "blend", 330, 380, 4.5, 58, "100g", "Coarse, flavourful blend for juicy chapli kebabs.", {}),
    P(23, "Sajji Masala", "blend", 400, 460, 4, 41, "100g", "Balochi-style seasoning for roast chicken and lamb.", { isNew: true }),
    P(24, "Essential Kitchen Bundle", "bundle", 990, 1190, 5, 156, "4 jars", "Everyday cooking essentials in one value pack.", {
      best: true, deal: true, items: ["Turmeric Powder", "Red Chilli Powder", "Coriander Powder", "Cumin Powder"]
    }),
    P(25, "Biryani Lovers Pack", "bundle", 1790, 2290, 5, 94, "4 packs", "Everything you need for a fragrant, restaurant-style biryani.", {
      deal: true, items: ["Biryani Masala", "Green Cardamom", "Cloves", "Cinnamon Sticks"]
    }),
    P(26, "BBQ & Kebab Bundle", "bundle", 1190, 1500, 4.5, 61, "4 packs", "Fire up the grill with our best barbecue seasonings.", {
      deal: true, isNew: true, items: ["Chapli Kebab Masala", "Sajji Masala", "Chilli Flakes", "Black Pepper Powder"]
    }),
    P(27, "Whole Spice Starter Box", "bundle", 2490, 3200, 4.5, 87, "6 jars", "Six essential whole spices to stock a complete kitchen.", {
      mega: true, items: ["Whole Black Pepper", "Cumin Seeds", "Green Cardamom", "Cinnamon Sticks", "Cloves", "Star Anise"]
    }),
    P(28, "Family Mega Pack", "bundle", 3490, 4800, 5, 129, "10 jars", "Our biggest bundle: ten best-selling spices for the whole family.", {
      mega: true, best: true,
      items: ["Turmeric Powder", "Red Chilli Powder", "Coriander Powder", "Cumin Powder", "Garam Masala", "Biryani Masala", "Whole Black Pepper", "Cumin Seeds", "Green Cardamom", "Cinnamon Sticks"]
    })
  ];

  const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));
  const discount = (p) => (p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0);
  const PRICE_MAX = Math.ceil(Math.max.apply(null, PRODUCTS.map((p) => p.price)) / 100) * 100;

  /* ---------- State ---------- */
  const state = {
    view: "all", cats: new Set(), q: "", maxPrice: PRICE_MAX,
    minRating: 0, sale: false, stock: false, wishOnly: false,
    sort: "featured", layout: "grid", page: 1
  };

  const validIds = (list) => list.filter((id) => byId(id));
  let wish = new Set(validIds((store.get(KEYS.wish, []) || []).map(Number)));
  let coupon = String(store.get(KEYS.coupon, "") || "");
  if (!CONFIG.coupons[coupon]) coupon = "";

  let cart = {};
  (function loadCart() {
    const saved = store.get(KEYS.cart, {}) || {};
    Object.keys(saved).forEach((id) => {
      const qty = parseInt(saved[id], 10);
      if (byId(id) && byId(id).stock && qty > 0) cart[id] = clamp(qty);
    });
  })();

  /* ---------- Elements ---------- */
  const el = {
    header: $("#header"), nav: $("#nav"), menuToggle: $("#menuToggle"),
    grid: $("#shopGrid"), megaGrid: $("#megaGrid"), empty: $("#emptyState"),
    count: $("#resultCount"), chips: $("#chips"), pagination: $("#pagination"),
    tabs: $("#shopTabs"), sort: $("#sortSelect"), filters: $("#filters"),
    overlay: $("#overlay"), drawer: $("#cartDrawer"), cartBody: $("#cartBody"),
    cartFoot: $("#cartFoot"), cartCount: $("#cartCount"), wishCount: $("#wishCount"),
    drawerCount: $("#drawerCount"), wishBtn: $("#wishBtn"),
    modal: $("#quickView"), qvBody: $("#qvBody"), toasts: $("#toasts"),
    search: $("#fSearch"), price: $("#fPrice"), priceOut: $("#fPriceOut"),
    sale: $("#fSale"), stockBox: $("#fStock"),
    shipBar: $("#shipBar"), totals: $("#cartTotals"),
    couponForm: $("#couponForm"), couponInput: $("#couponInput"), couponMsg: $("#couponMsg"),
    shop: $("#shop")
  };

  /* ---------- Image fallback (no broken images) ---------- */
  function placeholder(name) {
    const label = name.length > 26 ? name.slice(0, 25) + "…" : name;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
      '<rect width="400" height="400" fill="#faf0e9"/>' +
      '<circle cx="200" cy="170" r="84" fill="#1f4a14"/>' +
      '<text x="200" y="202" font-family="Georgia,serif" font-size="92" font-weight="700" fill="#e8a317" text-anchor="middle">' +
      esc(name.charAt(0)) + "</text>" +
      '<text x="200" y="322" font-family="Arial,sans-serif" font-size="22" fill="#6f6f6f" text-anchor="middle">' +
      esc(label) + "</text></svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img && img.tagName === "IMG" && !img.dataset.fallback) {
        img.dataset.fallback = "1";
        img.src = placeholder(img.alt || "Spice");
      }
    },
    true
  );

  /* ---------- Toast ---------- */
  function toast(message) {
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    el.toasts.appendChild(node);
    setTimeout(() => {
      node.classList.add("is-leaving");
      setTimeout(() => node.remove(), 320);
    }, 2400);
  }

  /* ---------- Card templates ---------- */
  function starsHTML(rating) {
    const on = Math.round(rating);
    return (
      '<span class="stars" role="img" aria-label="Rated ' + rating + ' out of 5">' +
      [1, 2, 3, 4, 5].map((i) => '<span class="' + (i <= on ? "is-on" : "") + '">★</span>').join("") +
      "</span>"
    );
  }

  function qtyHTML(disabled) {
    const d = disabled ? " disabled" : "";
    return (
      '<div class="qty">' +
      '<button type="button" data-act="dec" aria-label="Decrease quantity"' + d + ">−</button>" +
      '<input type="number" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantity"' + d + ">" +
      '<button type="button" data-act="inc" aria-label="Increase quantity"' + d + ">+</button>" +
      "</div>"
    );
  }

  function cardHTML(p, i) {
    const d = discount(p);
    const wished = wish.has(p.id);
    const badges = [];
    if (!p.stock) {
      badges.push('<span class="badge badge--out">Out of Stock</span>');
    } else {
      if (d > 0) badges.push('<span class="badge badge--sale">-' + d + "%</span>");
      if (p.type === "bundle") badges.push('<span class="badge badge--bundle">Bundle</span>');
      else if (p.isNew) badges.push('<span class="badge badge--new">New</span>');
      else if (p.best) badges.push('<span class="badge">Best Seller</span>');
    }

    return (
      '<article class="p-card' + (p.stock ? "" : " is-out") + '" data-pid="' + p.id + '" style="animation-delay:' + (i * 0.05).toFixed(2) + 's">' +
      '<div class="p-card__media">' +
      '<div class="p-card__badges">' + badges.slice(0, 2).join("") + "</div>" +
      '<button class="p-card__wish" type="button" data-act="wish" data-id="' + p.id + '" aria-pressed="' + wished +
      '" aria-label="Toggle wishlist for ' + esc(p.name) + '">' + ICON.heart + "</button>" +
      '<img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
      '<button class="p-card__quick" type="button" data-act="view" data-id="' + p.id + '">Quick View</button>' +
      "</div>" +
      '<div class="p-card__body">' +
      '<span class="p-card__cat">' + CATS[p.cat] + "</span>" +
      '<h3 class="p-card__name"><button type="button" data-act="view" data-id="' + p.id + '">' + esc(p.name) + "</button></h3>" +
      '<div class="p-card__rating">' + starsHTML(p.rating) + "<span>" + p.rating.toFixed(1) + " (" + p.reviews + ")</span></div>" +
      '<p class="p-card__weight">' + esc(p.weight) + "</p>" +
      '<p class="p-card__price"><span class="now">' + fmt(p.price) + "</span>" + (d > 0 ? "<del>" + fmt(p.old) + "</del>" : "") + "</p>" +
      '<div class="p-card__actions">' + qtyHTML(!p.stock) +
      '<button class="btn-add" type="button" data-act="add"' + (p.stock ? "" : " disabled") + ">" +
      (p.stock ? "Add to Cart" : "Sold Out") + "</button></div>" +
      "</div></article>"
    );
  }

  /* ---------- Filtering, sorting ---------- */
  function matches(p) {
    if (state.view === "single" && p.type !== "single") return false;
    if (state.view === "bundle" && p.type !== "bundle") return false;
    if (state.view === "deal" && !p.deal) return false;
    if (state.view === "mega" && !p.mega) return false;
    if (state.cats.size && !state.cats.has(p.cat)) return false;
    if (state.q) {
      const hay = (p.name + " " + CATS[p.cat] + " " + (p.items || []).join(" ")).toLowerCase();
      if (!hay.includes(state.q)) return false;
    }
    if (p.price > state.maxPrice) return false;
    if (p.rating < state.minRating) return false;
    if (state.sale && discount(p) < 15) return false;
    if (state.stock && !p.stock) return false;
    if (state.wishOnly && !wish.has(p.id)) return false;
    return true;
  }

  function sortList(list) {
    const l = list.slice();
    switch (state.sort) {
      case "price-asc": return l.sort((a, b) => a.price - b.price);
      case "price-desc": return l.sort((a, b) => b.price - a.price);
      case "rating": return l.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      case "discount": return l.sort((a, b) => discount(b) - discount(a));
      case "name": return l.sort((a, b) => a.name.localeCompare(b.name));
      default: return l;
    }
  }

  /* ---------- Render ---------- */
  function render() {
    const list = sortList(PRODUCTS.filter(matches));
    const pages = Math.max(1, Math.ceil(list.length / CONFIG.pageSize));
    if (state.page > pages) state.page = pages;
    const start = (state.page - 1) * CONFIG.pageSize;
    const slice = list.slice(start, start + CONFIG.pageSize);

    el.grid.innerHTML = slice.map(cardHTML).join("");
    el.grid.classList.toggle("shop-grid--list", state.layout === "list");
    el.grid.hidden = !list.length;
    el.empty.hidden = list.length > 0;
    el.count.textContent = list.length
      ? "Showing " + (start + 1) + "–" + (start + slice.length) + " of " + list.length + " products"
      : "No products found";

    renderPagination(pages);
    renderChips();
    renderTabs();
  }

  function renderMega() {
    el.megaGrid.innerHTML = PRODUCTS.filter((p) => p.mega).slice(0, 4).map(cardHTML).join("");
  }

  function renderTabs() {
    const counts = {
      all: PRODUCTS.length,
      single: PRODUCTS.filter((p) => p.type === "single").length,
      bundle: PRODUCTS.filter((p) => p.type === "bundle").length,
      deal: PRODUCTS.filter((p) => p.deal).length,
      mega: PRODUCTS.filter((p) => p.mega).length
    };
    $$("[data-count]").forEach((n) => (n.textContent = counts[n.dataset.count]));
    $$(".shop-tabs__btn", el.tabs).forEach((b) => {
      const active = b.dataset.view === state.view;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-cat-count]").forEach((n) => {
      n.textContent = PRODUCTS.filter((p) => p.cat === n.dataset.catCount).length;
    });
  }

  function renderPagination(pages) {
    if (pages <= 1) {
      el.pagination.innerHTML = "";
      return;
    }
    let html =
      '<button class="page-btn" type="button" data-act="page" data-page="' + (state.page - 1) + '" aria-label="Previous page"' +
      (state.page === 1 ? " disabled" : "") + ">‹</button>";
    for (let i = 1; i <= pages; i++) {
      html +=
        '<button class="page-btn' + (i === state.page ? " is-active" : "") + '" type="button" data-act="page" data-page="' + i +
        '" aria-label="Page ' + i + '"' + (i === state.page ? ' aria-current="page"' : "") + ">" + i + "</button>";
    }
    html +=
      '<button class="page-btn" type="button" data-act="page" data-page="' + (state.page + 1) + '" aria-label="Next page"' +
      (state.page === pages ? " disabled" : "") + ">›</button>";
    el.pagination.innerHTML = html;
  }

  function renderChips() {
    const c = [];
    if (state.q) c.push(["q", 'Search: "' + state.q + '"']);
    state.cats.forEach((k) => c.push(["cat:" + k, CATS[k]]));
    if (state.maxPrice < PRICE_MAX) c.push(["price", "Under " + fmt(state.maxPrice)]);
    if (state.minRating) c.push(["rating", state.minRating + "★ & up"]);
    if (state.sale) c.push(["sale", "15% off or more"]);
    if (state.stock) c.push(["stock", "In stock"]);
    if (state.wishOnly) c.push(["wish", "Wishlist"]);

    el.chips.innerHTML = c.length
      ? c.map((x) => '<button type="button" class="chip" data-act="chip" data-key="' + esc(x[0]) + '">' + esc(x[1]) + ' <span aria-hidden="true">×</span></button>').join("") +
        '<button type="button" class="chip chip--clear" data-act="clear-filters">Clear all</button>'
      : "";
  }

  /* Push state values back into the filter controls */
  function syncControls() {
    el.search.value = state.q;
    $$('input[name="cat"]').forEach((i) => (i.checked = state.cats.has(i.value)));
    el.price.value = state.maxPrice;
    el.priceOut.textContent = fmt(state.maxPrice);
    $$('input[name="rating"]').forEach((i) => (i.checked = Number(i.value) === state.minRating));
    el.sale.checked = state.sale;
    el.stockBox.checked = state.stock;
    el.sort.value = state.sort;
    el.wishBtn.setAttribute("aria-pressed", String(state.wishOnly));
    $$(".layout-toggle__btn").forEach((b) => {
      const on = b.dataset.layout === state.layout;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  function clearFilters(resetView) {
    state.cats.clear();
    state.q = "";
    state.maxPrice = PRICE_MAX;
    state.minRating = 0;
    state.sale = false;
    state.stock = false;
    state.wishOnly = false;
    if (resetView) state.view = "all";
    state.page = 1;
    syncControls();
    render();
  }

  function setView(view) {
    state.view = view;
    state.page = 1;
    render();
  }

  /* ---------- Wishlist ---------- */
  function updateWishUI() {
    el.wishCount.textContent = wish.size;
  }

  function toggleWish(id) {
    id = Number(id);
    const p = byId(id);
    if (!p) return;
    if (wish.has(id)) {
      wish.delete(id);
      toast("Removed from wishlist");
    } else {
      wish.add(id);
      toast(p.name + " saved to wishlist");
    }
    store.set(KEYS.wish, Array.from(wish));
    updateWishUI();
    $$('[data-act="wish"][data-id="' + id + '"]').forEach((b) => b.setAttribute("aria-pressed", String(wish.has(id))));
    if (state.wishOnly) render();
  }

  /* ---------- Cart ---------- */
  function saveCart() {
    store.set(KEYS.cart, cart);
  }

  function cartLines() {
    return Object.keys(cart)
      .map((id) => ({ p: byId(id), qty: cart[id] }))
      .filter((l) => l.p);
  }

  function addToCart(id, qty) {
    const p = byId(id);
    if (!p || !p.stock) return;
    cart[p.id] = clamp((cart[p.id] || 0) + qty);
    saveCart();
    renderCart();
    toast(qty + " × " + p.name + " added to cart");
  }

  function setCartQty(id, qty) {
    if (qty < 1) delete cart[id];
    else cart[id] = clamp(qty);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const lines = cartLines();
    const count = lines.reduce((s, l) => s + l.qty, 0);
    el.cartCount.textContent = count;
    el.drawerCount.textContent = "(" + count + ")";

    if (!lines.length) {
      el.cartBody.innerHTML =
        '<div class="cart-empty"><p>Your cart is empty.<br>Add some spices to get started.</p>' +
        '<button type="button" class="btn btn--brown" data-act="close-all">Continue Shopping</button></div>';
      el.cartFoot.hidden = true;
      return;
    }

    el.cartBody.innerHTML =
      "<ul>" +
      lines.map((l) =>
        '<li class="ci">' +
        '<img src="' + l.p.img + '" alt="' + esc(l.p.name) + '">' +
        "<div>" +
        '<h3 class="ci__name">' + esc(l.p.name) + "</h3>" +
        '<p class="ci__meta">' + esc(l.p.weight) + " · " + fmt(l.p.price) + "</p>" +
        '<div class="qty">' +
        '<button type="button" data-act="cart-dec" data-id="' + l.p.id + '" aria-label="Decrease quantity">−</button>' +
        '<span class="qty__num" aria-live="polite">' + l.qty + "</span>" +
        '<button type="button" data-act="cart-inc" data-id="' + l.p.id + '" aria-label="Increase quantity"' + (l.qty >= 99 ? " disabled" : "") + ">+</button>" +
        "</div></div>" +
        '<div class="ci__side"><span class="ci__total">' + fmt(l.p.price * l.qty) + "</span>" +
        '<button type="button" class="ci__remove" data-act="cart-remove" data-id="' + l.p.id + '">Remove</button></div>' +
        "</li>"
      ).join("") +
      "</ul>";

    const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const mrp = lines.reduce((s, l) => s + l.p.old * l.qty, 0);
    const savings = mrp - subtotal;
    const percent = CONFIG.coupons[coupon] || 0;
    const couponOff = Math.round((subtotal * percent) / 100);
    const shipping = subtotal >= CONFIG.freeShipping ? 0 : CONFIG.shippingFee;
    const total = subtotal - couponOff + shipping;
    const remaining = CONFIG.freeShipping - subtotal;

    el.shipBar.innerHTML =
      '<p class="ship__text">' +
      (remaining > 0
        ? "Add <strong>" + fmt(remaining) + "</strong> more for free delivery"
        : "<strong>You've unlocked free delivery!</strong>") +
      "</p>" +
      '<div class="ship__track"><div class="ship__fill" style="width:' + Math.min(100, (subtotal / CONFIG.freeShipping) * 100).toFixed(0) + '%"></div></div>';

    el.totals.innerHTML =
      "<div><dt>Subtotal</dt><dd>" + fmt(subtotal) + "</dd></div>" +
      (savings > 0 ? '<div class="is-save"><dt>You save</dt><dd>' + fmt(savings) + "</dd></div>" : "") +
      (couponOff > 0 ? '<div class="is-save"><dt>Coupon (' + esc(coupon) + ")</dt><dd>-" + fmt(couponOff) + "</dd></div>" : "") +
      "<div><dt>Delivery</dt><dd>" + (shipping ? fmt(shipping) : "Free") + "</dd></div>" +
      '<div class="is-total"><dt>Total</dt><dd>' + fmt(total) + "</dd></div>";

    el.cartFoot.hidden = false;
  }

  function applyCoupon(code) {
    code = code.trim().toUpperCase();
    el.couponMsg.classList.remove("is-error");
    if (!code) {
      el.couponMsg.classList.add("is-error");
      el.couponMsg.textContent = "Please enter a coupon code.";
      return;
    }
    if (!CONFIG.coupons[code]) {
      el.couponMsg.classList.add("is-error");
      el.couponMsg.textContent = "Invalid coupon code.";
      return;
    }
    coupon = code;
    store.set(KEYS.coupon, coupon);
    el.couponMsg.textContent = "Coupon applied: " + CONFIG.coupons[code] + "% off!";
    el.couponInput.value = "";
    renderCart();
  }

  /* ---------- Quick View ---------- */
  function openQuickView(id) {
    const p = byId(id);
    if (!p) return;
    const d = discount(p);
    el.qvBody.innerHTML =
      '<div class="qv__media"><img src="' + p.img + '" alt="' + esc(p.name) + '"></div>' +
      '<div class="qv__info" data-pid="' + p.id + '">' +
      '<span class="p-card__cat">' + CATS[p.cat] + "</span>" +
      '<h2 class="qv__title" id="qvTitle">' + esc(p.name) + "</h2>" +
      '<div class="qv__rating">' + starsHTML(p.rating) + "<span>" + p.rating.toFixed(1) + " (" + p.reviews + " reviews)</span></div>" +
      '<p class="qv__price"><span class="now">' + fmt(p.price) + "</span>" +
      (d > 0 ? "<del>" + fmt(p.old) + '</del><span class="qv__save">Save ' + d + "%</span>" : "") + "</p>" +
      '<p class="qv__desc">' + esc(p.desc) + "</p>" +
      (p.items
        ? '<div class="qv__includes"><h4>Includes</h4><ul>' + p.items.map((i) => "<li>" + esc(i) + "</li>").join("") + "</ul></div>"
        : "") +
      '<div class="qv__meta">' +
      "<p><span>Pack size</span><b>" + esc(p.weight) + "</b></p>" +
      "<p><span>Availability</span>" + (p.stock ? '<b class="in">In stock</b>' : '<b class="out">Out of stock</b>') + "</p>" +
      "<p><span>Category</span><b>" + CATS[p.cat] + "</b></p></div>" +
      '<div class="qv__actions">' + qtyHTML(!p.stock) +
      '<button class="btn-add" type="button" data-act="add"' + (p.stock ? "" : " disabled") + ">" + (p.stock ? "Add to Cart" : "Sold Out") + "</button>" +
      '<button class="p-card__wish qv__wish" type="button" data-act="wish" data-id="' + p.id + '" aria-pressed="' + wish.has(p.id) +
      '" aria-label="Toggle wishlist">' + ICON.heart + "</button></div></div>";

    openLayer("modal");
  }

  /* ---------- Layers (filters, cart, modal) ---------- */
  let lastFocus = null;

  function openLayer(name) {
    closeAll(true);
    lastFocus = document.activeElement;
    const node = name === "filters" ? el.filters : name === "cart" ? el.drawer : el.modal;
    node.classList.add("is-open");
    if (name !== "modal") el.overlay.classList.add("is-open");
    if (name !== "filters") node.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("no-scroll");
    const focusTarget = $(".icon-close, .btn-add, button", node);
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 50);
  }

  function closeAll(silent) {
    [el.filters, el.drawer, el.modal].forEach((n) => n.classList.remove("is-open"));
    el.drawer.setAttribute("aria-hidden", "true");
    el.modal.setAttribute("aria-hidden", "true");
    el.overlay.classList.remove("is-open");
    document.documentElement.classList.remove("no-scroll");
    if (!silent && lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", (event) => {
    const t = event.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act;

    switch (act) {
      case "inc":
      case "dec": {
        const input = $("input", t.closest(".qty"));
        if (input) input.value = clamp((parseInt(input.value, 10) || 1) + (act === "inc" ? 1 : -1));
        break;
      }
      case "add": {
        const scope = t.closest("[data-pid]");
        if (!scope) break;
        const input = $(".qty input", scope);
        const qty = input ? clamp(parseInt(input.value, 10) || 1) : 1;
        addToCart(scope.dataset.pid, qty);
        if (input) input.value = 1;
        break;
      }
      case "wish": toggleWish(t.dataset.id); break;
      case "view": openQuickView(t.dataset.id); break;

      case "cart-open": event.preventDefault(); openLayer("cart"); break;
      case "cart-inc": setCartQty(t.dataset.id, (cart[t.dataset.id] || 0) + 1); break;
      case "cart-dec": setCartQty(t.dataset.id, (cart[t.dataset.id] || 0) - 1); break;
      case "cart-remove": setCartQty(t.dataset.id, 0); break;
      case "cart-clear":
        cart = {};
        saveCart();
        renderCart();
        break;
      case "checkout": toast("Checkout page is coming soon."); break;

      case "close-all": closeAll(); break;
      case "filter-open": openLayer("filters"); break;
      case "filter-close": closeAll(); break;

      case "page":
        if (!t.disabled) {
          state.page = Number(t.dataset.page);
          render();
          el.shop.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        break;

      case "layout":
        state.layout = t.dataset.layout;
        syncControls();
        render();
        break;

      case "goto-view":
        setView(t.dataset.view);
        el.shop.scrollIntoView({ behavior: "smooth", block: "start" });
        break;

      case "wish-filter":
        if (!state.wishOnly && !wish.size) {
          toast("Your wishlist is empty. Tap the heart on a product.");
          break;
        }
        state.wishOnly = !state.wishOnly;
        state.page = 1;
        syncControls();
        render();
        if (state.wishOnly) el.shop.scrollIntoView({ behavior: "smooth", block: "start" });
        break;

      case "chip": {
        const key = t.dataset.key;
        if (key === "q") state.q = "";
        else if (key.indexOf("cat:") === 0) state.cats.delete(key.slice(4));
        else if (key === "price") state.maxPrice = PRICE_MAX;
        else if (key === "rating") state.minRating = 0;
        else if (key === "sale") state.sale = false;
        else if (key === "stock") state.stock = false;
        else if (key === "wish") state.wishOnly = false;
        state.page = 1;
        syncControls();
        render();
        break;
      }

      case "clear-filters": clearFilters(false); break;
      case "reset-all": clearFilters(true); break;
      default: break;
    }
  });

  /* Quantity typed by hand */
  document.addEventListener("change", (event) => {
    const input = event.target;
    if (input.matches(".qty input")) input.value = clamp(parseInt(input.value, 10) || 1);
  });

  /* Tabs */
  el.tabs.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-view]");
    if (btn) setView(btn.dataset.view);
  });

  /* Filters */
  let searchTimer;
  el.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = el.search.value.trim().toLowerCase();
      state.page = 1;
      render();
    }, 200);
  });

  $$('input[name="cat"]').forEach((box) =>
    box.addEventListener("change", () => {
      box.checked ? state.cats.add(box.value) : state.cats.delete(box.value);
      state.page = 1;
      render();
    })
  );

  el.price.addEventListener("input", () => {
    el.priceOut.textContent = fmt(Number(el.price.value));
  });
  el.price.addEventListener("change", () => {
    state.maxPrice = Number(el.price.value);
    state.page = 1;
    render();
  });

  $$('input[name="rating"]').forEach((radio) =>
    radio.addEventListener("change", () => {
      state.minRating = Number(radio.value);
      state.page = 1;
      render();
    })
  );

  el.sale.addEventListener("change", () => {
    state.sale = el.sale.checked;
    state.page = 1;
    render();
  });

  el.stockBox.addEventListener("change", () => {
    state.stock = el.stockBox.checked;
    state.page = 1;
    render();
  });

  el.sort.addEventListener("change", () => {
    state.sort = el.sort.value;
    state.page = 1;
    render();
  });

  /* Coupon */
  el.couponForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyCoupon(el.couponInput.value);
  });

  /* Escape closes layers */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAll();
  });

  /* ---------- Countdown ---------- */
  function initCountdown() {
    const box = $("#countdown");
    const end = new Date(CONFIG.saleEnd).getTime();
    if (!box || isNaN(end)) return;

    const nodes = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
    const pad = (n) => String(n).padStart(2, "0");
    let timer;

    const tick = () => {
      const diff = end - Date.now();
      if (diff <= 0) {
        clearInterval(timer);
        box.innerHTML = '<p class="countdown__ended">This sale has ended. New deals coming soon!</p>';
        return;
      }
      const secs = Math.floor(diff / 1000);
      nodes.d.textContent = pad(Math.floor(secs / 86400));
      nodes.h.textContent = pad(Math.floor((secs % 86400) / 3600));
      nodes.m.textContent = pad(Math.floor((secs % 3600) / 60));
      nodes.s.textContent = pad(secs % 60);
    };

    timer = setInterval(tick, 1000);
    tick();
  }

  /* ---------- Header ---------- */
  function initHeader() {
    const onScroll = () => el.header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const closeMenu = () => {
      el.nav.classList.remove("is-open");
      el.menuToggle.classList.remove("is-open");
      el.menuToggle.setAttribute("aria-expanded", "false");
    };

    el.menuToggle.addEventListener("click", () => {
      const open = el.nav.classList.toggle("is-open");
      el.menuToggle.classList.toggle("is-open", open);
      el.menuToggle.setAttribute("aria-expanded", String(open));
    });

    $$(".nav__link").forEach((link) => link.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
      if (window.innerWidth > 1024) el.filters.classList.remove("is-open");
    });
  }

  /* ---------- Footer ---------- */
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

  /* ---------- Start ---------- */
  function init() {
    el.price.max = PRICE_MAX;
    el.price.value = PRICE_MAX;

    // Optional links like shop.html?view=bundle&cat=blend&q=garam
    const params = new URLSearchParams(window.location.search);
    const view = params.get("view");
    if (["all", "single", "bundle", "deal", "mega"].indexOf(view) > -1) state.view = view;
    const cat = params.get("cat");
    if (cat && CATS[cat]) state.cats.add(cat);
    const q = params.get("q");
    if (q) state.q = q.trim().toLowerCase();
    if (state.q) state.q = state.q.slice(0, 60);

    initHeader();
    initFooter();
    initCountdown();
    updateWishUI();
    syncControls();
    if (state.q) el.search.value = state.q;
    render();
    renderMega();
    renderCart();
  }

  init();
})();