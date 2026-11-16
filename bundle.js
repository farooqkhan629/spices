/* ==========================================================
   YOUR SPICES - Bundle Builder Script
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Settings (edit here) ---------- */
  const CONFIG = {
    currency: "Rs. ",
    imgPath: "assets/images/",
    imgExt: ".png",
    freeShipping: 2000,
    giftFee: 150,
    minJars: 3,
    maxPerProduct: 10,
    boxTiers: { 4: 5, 6: 10, 8: 15, 10: 20 },
    freeTiers: [
      { jars: 3, off: 5 },
      { jars: 5, off: 10 },
      { jars: 8, off: 15 },
      { jars: 12, off: 20 }
    ]
  };

  /* ---------- Product images (edit here) ----------
     Har product ki image ka file naam yahan likho (product id : "file-name").
     Folder CONFIG.imgPath se aata hai. Jis product ka naam yahan nahi hoga,
     uski image product ke naam se khud banegi (Turmeric Powder -> turmeric-powder.png).
     Ye list shop.js wali IMAGES list jaisi hi rakho, taake dono pages par same image aaye.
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
    15: "mustard-seeds.png",
    16: "fenal.jpg",
    15: "musturd.png",
    16: "fenal.png",
    17: "driedoregano.png",
    18: "garamm.png",
    19: "biryani.png",
    20: "chana.jpg",
    21: "nihari.jpg",
    22: "kabab.jpg",
    23: "sajji.jpg"
  };

  const KEYS = { draft: "ys_bundle_draft", saved: "ys_custom_bundles" };
  const CAT_LABEL = { powder: "Powder", whole: "Whole Spice", blend: "Masala Blend", herb: "Herb & Seed" };

  /* ---------- Products (same as the shop page) ---------- */
  const RAW = [
    [1, "Turmeric Powder", "powder", 280, 1],
    [2, "Red Chilli Powder", "powder", 350, 1],
    [3, "Coriander Powder", "powder", 240, 1],
    [4, "Cumin Powder", "powder", 320, 1],
    [5, "Black Pepper Powder", "powder", 520, 1],
    [6, "Kashmiri Chilli Powder", "powder", 450, 1],
    [7, "Chilli Flakes", "powder", 280, 1],
    [8, "Whole Black Pepper", "whole", 560, 1],
    [9, "Cumin Seeds", "whole", 300, 1],
    [10, "Green Cardamom", "whole", 890, 1],
    [11, "Cinnamon Sticks", "whole", 380, 1],
    [12, "Cloves", "whole", 640, 1],
    [13, "Star Anise", "whole", 420, 0],
    [14, "Bay Leaves", "herb", 160, 1],
    [15, "Mustard Seeds", "herb", 180, 1],
    [16, "Fennel Seeds", "herb", 260, 1],
    [17, "Dried Oregano", "herb", 220, 1],
    [18, "Garam Masala", "blend", 420, 1],
    [19, "Biryani Masala", "blend", 380, 1],
    [20, "Chana Masala", "blend", 340, 1],
    [21, "Nihari Masala", "blend", 360, 1],
    [22, "Chapli Kebab Masala", "blend", 330, 1],
    [23, "Sajji Masala", "blend", 400, 1]
  ];

  const PRODUCTS = RAW.map(function (r) {
    return {
      id: r[0],
      name: r[1],
      cat: r[2],
      price: r[3],
      inStock: !!r[4],
      img: CONFIG.imgPath + (IMAGES[r[0]] || r[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + CONFIG.imgExt)
    };
  });
  const BY_ID = new Map(PRODUCTS.map(function (p) { return [p.id, p]; }));

  /* ---------- Helpers ---------- */
  const $ = function (s, c) { return (c || document).querySelector(s); };
  const $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  const money = function (n) { return CONFIG.currency + Math.round(n).toLocaleString("en-US"); };
  const plural = function (n) { return n + (n === 1 ? " jar" : " jars"); };
  const BOX_SIZES = Object.keys(CONFIG.boxTiers).map(Number).sort(function (a, b) { return a - b; });

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  const store = {
    get: function (key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  /* ---------- State ---------- */
  const picks = new Map();            // product id -> quantity (insertion order = order added)
  const state = {
    mode: "box",
    boxSize: 6,
    cat: "all",
    q: "",
    name: "",
    gift: false,
    note: ""
  };
  let saved = [];

  /* ---------- Calculations ---------- */
  function jars() {
    let n = 0;
    picks.forEach(function (q) { n += q; });
    return n;
  }

  function subtotal() {
    let t = 0;
    picks.forEach(function (q, id) { t += BY_ID.get(id).price * q; });
    return t;
  }

  function limit() {
    return state.mode === "box" ? state.boxSize : Infinity;
  }

  function percent() {
    const n = jars();
    if (state.mode === "box") return n === state.boxSize ? CONFIG.boxTiers[state.boxSize] : 0;
    let off = 0;
    CONFIG.freeTiers.forEach(function (t) { if (n >= t.jars) off = t.off; });
    return off;
  }

  function nextTier() {
    const n = jars();
    for (let i = 0; i < CONFIG.freeTiers.length; i++) {
      if (n < CONFIG.freeTiers[i].jars) return CONFIG.freeTiers[i];
    }
    return null;
  }

  function totals() {
    const sub = subtotal();
    const pct = percent();
    const discount = Math.round(sub * pct / 100);
    const giftFee = state.gift && jars() > 0 ? CONFIG.giftFee : 0;
    return { sub: sub, pct: pct, discount: discount, giftFee: giftFee, total: sub - discount + giftFee };
  }

  function canAdd() {
    const n = jars();
    return state.mode === "box" ? n === state.boxSize : n >= CONFIG.minJars;
  }

  /* ---------- Toast ---------- */
  function toast(message) {
    const wrap = $("#toasts");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () { el.remove(); }, 320);
    }, 2200);
  }

  /* ---------- Changing the bundle ---------- */
  function change(id, delta) {
    const p = BY_ID.get(id);
    if (!p) return;
    const qty = picks.get(id) || 0;

    if (delta > 0) {
      if (!p.inStock) return toast(p.name + " is out of stock.");
      if (jars() >= limit()) return toast("Your box is full. Remove a jar or pick a bigger box.");
      if (qty >= CONFIG.maxPerProduct) return toast("Maximum " + CONFIG.maxPerProduct + " jars of one spice.");
      picks.set(id, qty + 1);
    } else {
      if (qty <= 1) picks.delete(id);
      else picks.set(id, qty - 1);
    }
    persist();
    render();
  }

  /* When the box gets smaller, remove the most recently added jars */
  function trim() {
    let extra = jars() - limit();
    if (extra <= 0) return false;
    const ids = Array.from(picks.keys()).reverse();
    for (let i = 0; i < ids.length && extra > 0; i++) {
      const qty = picks.get(ids[i]);
      const remove = Math.min(qty, extra);
      extra -= remove;
      if (qty - remove <= 0) picks.delete(ids[i]);
      else picks.set(ids[i], qty - remove);
    }
    return true;
  }

  function persist() {
    store.set(KEYS.draft, {
      mode: state.mode,
      boxSize: state.boxSize,
      name: state.name,
      gift: state.gift,
      note: state.note,
      picks: Array.from(picks.entries())
    });
  }

  function restore() {
    const d = store.get(KEYS.draft, null);
    if (d && typeof d === "object") {
      if (d.mode === "box" || d.mode === "free") state.mode = d.mode;
      if (BOX_SIZES.indexOf(d.boxSize) !== -1) state.boxSize = d.boxSize;
      state.name = typeof d.name === "string" ? d.name.slice(0, 40) : "";
      state.gift = !!d.gift;
      state.note = typeof d.note === "string" ? d.note.slice(0, 160) : "";
      if (Array.isArray(d.picks)) {
        d.picks.forEach(function (pair) {
          const id = Number(pair && pair[0]);
          const qty = Math.min(Number(pair && pair[1]) || 0, CONFIG.maxPerProduct);
          if (BY_ID.has(id) && BY_ID.get(id).inStock && qty > 0) picks.set(id, qty);
        });
      }
    }

    // Optional links: bundle.html?mode=free  or  bundle.html?mode=box&size=8
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      const size = Number(params.get("size"));
      if (mode === "box" || mode === "free") state.mode = mode;
      if (BOX_SIZES.indexOf(size) !== -1) state.boxSize = size;
    } catch (e) { /* ignore */ }

    trim();
    saved = store.get(KEYS.saved, []);
    if (!Array.isArray(saved)) saved = [];
  }

  /* ---------- Rendering: mode + options ---------- */
  function renderModes() {
    $$(".bb-mode").forEach(function (btn) {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    $("#boxOptions").hidden = state.mode !== "box";
    $("#freeOptions").hidden = state.mode !== "free";

    $("#boxSizes").innerHTML = BOX_SIZES.map(function (s) {
      return '<button type="button" class="bb-size' + (s === state.boxSize ? " is-active" : "") +
        '" data-act="size" data-size="' + s + '">' + s + " jars<small>" + CONFIG.boxTiers[s] + "% off</small></button>";
    }).join("");

    const n = jars();
    $("#freeTiers").innerHTML = CONFIG.freeTiers.map(function (t) {
      return '<span class="bb-tier' + (n >= t.jars ? " is-reached" : "") + '">' +
        t.jars + "+ jars: <strong>" + t.off + "% off</strong></span>";
    }).join("");
  }

  /* ---------- Rendering: product picker ---------- */
  function visibleProducts() {
    const q = state.q.trim().toLowerCase();
    return PRODUCTS.filter(function (p) {
      return (state.cat === "all" || p.cat === state.cat) && (!q || p.name.toLowerCase().indexOf(q) !== -1);
    });
  }

  function renderPicker() {
    const list = visibleProducts();
    const full = jars() >= limit();

    $("#pickerEmpty").hidden = list.length > 0;
    $("#productGrid").innerHTML = list.map(function (p) {
      const qty = picks.get(p.id) || 0;
      const atMax = qty >= CONFIG.maxPerProduct;
      let control;

      if (!p.inStock) {
        control = '<button type="button" class="bb-add" disabled>Out of stock</button>';
      } else if (qty === 0) {
        control = '<button type="button" class="bb-add" data-act="inc" data-id="' + p.id + '"' +
          (full ? " disabled" : "") + ">" + (full ? "Box full" : "Add") + "</button>";
      } else {
        control = '<div class="bb-stepper">' +
          '<button type="button" data-act="dec" data-id="' + p.id + '" aria-label="Remove one ' + esc(p.name) + '">&minus;</button>' +
          "<span>" + qty + "</span>" +
          '<button type="button" data-act="inc" data-id="' + p.id + '" aria-label="Add one ' + esc(p.name) + '"' +
          (full || atMax ? " disabled" : "") + ">+</button></div>";
      }

      return '<article class="bb-card' + (qty ? " is-picked" : "") + (p.inStock ? "" : " is-out") + '">' +
        '<div class="bb-card__media"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
        (p.inStock ? "" : '<span class="bb-card__badge">Sold out</span>') +
        (qty ? '<span class="bb-card__count">' + qty + "</span>" : "") + "</div>" +
        '<div class="bb-card__body"><h3 class="bb-card__name">' + esc(p.name) + "</h3>" +
        '<p class="bb-card__meta">' + CAT_LABEL[p.cat] + "</p>" +
        '<p class="bb-card__price">' + money(p.price) + "</p>" +
        '<div class="bb-card__control">' + control + "</div></div></article>";
    }).join("");
  }

  /* ---------- Rendering: summary ---------- */
  function renderSummary() {
    const n = jars();
    const t = totals();
    const isBox = state.mode === "box";

    $("#sumCount").textContent = plural(n);

    // Slots (box mode)
    const slots = $("#slots");
    slots.hidden = !isBox;
    if (isBox) {
      const flat = [];
      picks.forEach(function (q, id) { for (let i = 0; i < q; i++) flat.push(id); });
      let html = "";
      for (let i = 0; i < state.boxSize; i++) {
        const id = flat[i];
        if (id) {
          const p = BY_ID.get(id);
          html += '<div class="bb-slot is-filled" role="button" tabindex="0" data-act="dec" data-id="' + id +
            '" aria-label="Remove ' + esc(p.name) + '"><img src="' + p.img + '" alt=""></div>';
        } else {
          html += '<div class="bb-slot">' + (i + 1) + "</div>";
        }
      }
      slots.innerHTML = html;
    }

    // Progress (free mode)
    const progress = $("#progress");
    progress.hidden = isBox;
    if (!isBox) {
      const top = CONFIG.freeTiers[CONFIG.freeTiers.length - 1].jars;
      $("#progressFill").style.width = Math.min(100, (n / top) * 100) + "%";
    }

    // Hint
    const hint = $("#hint");
    let text = "";
    let done = false;
    if (isBox) {
      const left = state.boxSize - n;
      if (left > 0) text = "Add " + plural(left) + " more to fill your box and get " + CONFIG.boxTiers[state.boxSize] + "% off.";
      else { text = "Box full! You save " + t.pct + "%."; done = true; }
    } else {
      const next = nextTier();
      if (n === 0) text = "Add at least " + plural(CONFIG.minJars) + " to create your bundle.";
      else if (n < CONFIG.minJars) text = "Add " + plural(CONFIG.minJars - n) + " more to create your bundle.";
      else if (next) text = "Add " + plural(next.jars - n) + " more to unlock " + next.off + "% off." + (t.pct ? " Now saving " + t.pct + "%." : "");
      else { text = "Top discount unlocked! You save " + t.pct + "%."; done = true; }
    }
    hint.textContent = text;
    hint.classList.toggle("is-done", done);

    // Items list
    const full = n >= limit();
    $("#items").innerHTML = Array.from(picks.entries()).map(function (pair) {
      const p = BY_ID.get(pair[0]);
      const q = pair[1];
      return '<li class="bb-item"><img src="' + p.img + '" alt="">' +
        '<div><p class="bb-item__name">' + esc(p.name) + '</p><p class="bb-item__meta">' + money(p.price) + " each</p></div>" +
        '<div class="bb-mini"><button type="button" data-act="dec" data-id="' + p.id + '" aria-label="Remove one ' + esc(p.name) + '">&minus;</button>' +
        "<span>" + q + "</span>" +
        '<button type="button" data-act="inc" data-id="' + p.id + '" aria-label="Add one ' + esc(p.name) + '"' +
        (full || q >= CONFIG.maxPerProduct ? " disabled" : "") + ">+</button></div></li>";
    }).join("");

    // Fields
    $("#giftFeeText").textContent = money(CONFIG.giftFee);
    $("#giftNoteWrap").hidden = !state.gift;

    // Totals
    let rows = '<div><dt>Subtotal</dt><dd>' + money(t.sub) + "</dd></div>";
    if (t.pct) rows += '<div class="is-save"><dt>Bundle discount (' + t.pct + "%)</dt><dd>-" + money(t.discount) + "</dd></div>";
    if (t.giftFee) rows += "<div><dt>Gift box</dt><dd>" + money(t.giftFee) + "</dd></div>";
    rows += '<div class="is-total"><dt>Total</dt><dd>' + money(t.total) + "</dd></div>";
    rows += '<div class="is-note">' + (t.total >= CONFIG.freeShipping
      ? "You qualify for free delivery."
      : "Free delivery on orders over " + money(CONFIG.freeShipping) + ".") + "</div>";
    $("#totals").innerHTML = rows;

    // Add button
    const btn = $("#addBtn");
    btn.disabled = !canAdd();
    btn.textContent = canAdd() ? "Add Bundle to Cart" : (isBox ? "Fill your box to continue" : "Add " + plural(Math.max(0, CONFIG.minJars - n)) + " more");

    // Mobile bar
    $("#barJars").textContent = plural(n) + (isBox ? " of " + state.boxSize : "");
    $("#barTotal").textContent = money(t.total);
  }

  /* ---------- Rendering: saved bundles ---------- */
  function renderSaved() {
    const section = $("#saved");
    section.hidden = saved.length === 0;
    $("#bundleCount").textContent = saved.length;
    if (!saved.length) return;

    $("#savedList").innerHTML = saved.map(function (b) {
      return '<article class="bb-bundle"><div class="bb-bundle__head"><div>' +
        '<h3 class="bb-bundle__name">' + esc(b.name) + "</h3>" +
        '<p class="bb-bundle__meta">' + (b.mode === "box" ? "Fixed Box" : "Free Build") + " &middot; " + plural(b.jars) + "</p></div>" +
        (b.percent ? '<span class="bb-bundle__tag">' + b.percent + "% off</span>" : "") + "</div>" +
        '<ul class="bb-bundle__items">' + b.items.map(function (i) {
          return "<li><span>" + esc(i.name) + " &times; " + i.qty + "</span><span>" + money(i.price * i.qty) + "</span></li>";
        }).join("") + "</ul>" +
        (b.gift ? '<p class="bb-bundle__gift">Gift box' + (b.note ? ": &ldquo;" + esc(b.note) + "&rdquo;" : "") + "</p>" : "") +
        '<div class="bb-bundle__foot"><p class="bb-bundle__price">' + money(b.total) +
        (b.discount ? "<del>" + money(b.subtotal + (b.gift ? CONFIG.giftFee : 0)) + "</del>" : "") + "</p>" +
        '<button type="button" class="bb-link" data-act="saved-remove" data-sid="' + b.sid + '">Remove</button></div></article>';
    }).join("");

    $("#savedTotal").textContent = money(saved.reduce(function (sum, b) { return sum + b.total; }, 0));
  }

  function render() {
    renderModes();
    renderPicker();
    renderSummary();
  }

  /* ---------- Saving a bundle ---------- */
  function addBundle() {
    if (!canAdd()) return;
    const t = totals();
    const sid = Date.now() + "-" + Math.floor(Math.random() * 1000);
    const name = state.name.trim() || "My Custom Bundle " + (saved.length + 1);

    saved.push({
      sid: sid,
      name: name,
      mode: state.mode,
      jars: jars(),
      percent: t.pct,
      subtotal: t.sub,
      discount: t.discount,
      gift: state.gift,
      note: state.gift ? state.note.trim() : "",
      total: t.total,
      items: Array.from(picks.entries()).map(function (pair) {
        const p = BY_ID.get(pair[0]);
        return { id: p.id, name: p.name, qty: pair[1], price: p.price };
      })
    });
    store.set(KEYS.saved, saved);

    clearDraft(true);
    renderSaved();
    toast("\u201C" + name + "\u201D added to My Bundles.");
    closeSummary();
    const target = $("#saved");
    if (target) setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
  }

  function clearDraft(silent) {
    picks.clear();
    state.name = "";
    state.gift = false;
    state.note = "";
    $("#bName").value = "";
    $("#giftBox").checked = false;
    $("#giftNote").value = "";
    persist();
    render();
    if (!silent) toast("Bundle cleared.");
  }

  /* ---------- Mobile summary sheet ---------- */
  function openSummary() {
    $("#summary").classList.add("is-open");
    $("#overlay").classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  function closeSummary() {
    $("#summary").classList.remove("is-open");
    $("#overlay").classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }

  /* ---------- Events ---------- */
  function keepFocus(fn) {
    const a = document.activeElement;
    const act = a && a.dataset ? a.dataset.act : null;
    const id = a && a.dataset ? a.dataset.id : null;
    const inPicker = a && a.closest ? !!a.closest("#productGrid") : false;
    const inItems = a && a.closest ? !!a.closest("#items") : false;
    fn();
    if (!act || !id) return;
    const scope = inPicker ? "#productGrid" : inItems ? "#items" : "#slots";
    const next = $(scope + ' [data-act="' + act + '"][data-id="' + id + '"]:not(:disabled)');
    if (next) next.focus();
  }

  function onClick(event) {
    const el = event.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;

    switch (act) {
      case "mode":
        state.mode = el.dataset.mode;
        trim();
        persist();
        render();
        break;
      case "size": {
        const size = Number(el.dataset.size);
        const before = jars();
        state.boxSize = size;
        const trimmed = trim();
        persist();
        render();
        if (trimmed) toast("Removed " + plural(before - jars()) + " to fit the " + size + "-jar box.");
        break;
      }
      case "cat":
        state.cat = el.dataset.cat;
        $$(".bb-cat").forEach(function (b) {
          const on = b === el;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        renderPicker();
        break;
      case "inc":
        keepFocus(function () { change(Number(el.dataset.id), 1); });
        break;
      case "dec":
        keepFocus(function () { change(Number(el.dataset.id), -1); });
        break;
      case "summary-open":
        openSummary();
        break;
      case "summary-close":
        closeSummary();
        break;
      case "add-bundle":
        addBundle();
        break;
      case "clear":
        if (jars() === 0) toast("Your bundle is already empty.");
        else clearDraft(false);
        break;
      case "goto-saved":
        if (!saved.length) {
          event.preventDefault();
          toast("You have no saved bundles yet.");
        }
        break;
      case "saved-remove":
        saved = saved.filter(function (b) { return b.sid !== el.dataset.sid; });
        store.set(KEYS.saved, saved);
        renderSaved();
        break;
      case "saved-clear":
        saved = [];
        store.set(KEYS.saved, saved);
        renderSaved();
        toast("All bundles removed.");
        break;
      case "checkout":
        toast("Checkout will be connected soon.");
        break;
      default:
        break;
    }
  }

  function bindEvents() {
    document.addEventListener("click", onClick);

    // Filled slots can be removed with the keyboard too
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeSummary();
      if ((event.key === "Enter" || event.key === " ") && event.target.classList && event.target.classList.contains("bb-slot")) {
        event.preventDefault();
        event.target.click();
      }
    });

    $("#bSearch").addEventListener("input", function (e) {
      state.q = e.target.value;
      renderPicker();
    });

    $("#bName").addEventListener("input", function (e) {
      state.name = e.target.value;
      persist();
    });

    $("#giftBox").addEventListener("change", function (e) {
      state.gift = e.target.checked;
      persist();
      renderSummary();
    });

    $("#giftNote").addEventListener("input", function (e) {
      state.note = e.target.value;
      persist();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) closeSummary();
    });
  }

  /* ---------- Image fallback (no broken images) ---------- */
  function initImageFallback() {
    document.addEventListener("error", function (event) {
      const img = event.target;
      if (!img || img.tagName !== "IMG" || img.dataset.fallback) return;
      img.dataset.fallback = "1";
      const label = (img.alt || "Your Spices").slice(0, 22).replace(/[<>&"]/g, "");
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
        '<rect width="200" height="200" fill="#faf0e9"/>' +
        '<text x="100" y="104" font-family="Georgia,serif" font-size="15" fill="#1f4a14" text-anchor="middle">' +
        label + "</text></svg>";
      img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }, true);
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
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      msg.classList.toggle("is-error", !valid);
      msg.textContent = valid ? "Thank you for subscribing!" : "Please enter a valid email address.";
      if (valid) form.reset();
    });
  }

  /* ---------- Init ---------- */
  function init() {
    initImageFallback();
    initHeader();
    initFooter();
    restore();

    $("#bName").value = state.name;
    $("#giftBox").checked = state.gift;
    $("#giftNote").value = state.note;

    bindEvents();
    render();
    renderSaved();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();