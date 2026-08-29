import gsap from "gsap";

// --- Fallback Text Splitting Helper (guarantees zero crash if SplitText plugin is trial/missing) ---
function splitTextHelper(selector, options = {}) {
  const elements = document.querySelectorAll(selector);
  const chars = [];
  const words = [];
  const lines = [];

  elements.forEach((el) => {
    const text = el.innerText.trim();
    if (!text) return;

    if (options.type && options.type.includes("chars")) {
      const wordsArr = text.split(" ");
      el.innerHTML = wordsArr
        .map(
          (w) =>
            `<span class="word" style="display:inline-block;">` +
            w
              .split("")
              .map((c) => `<span class="char" style="display:inline-block;">${c}</span>`)
              .join("") +
            `</span>`,
        )
        .join(" ");

      el.querySelectorAll(".char").forEach((c) => chars.push(c));
      el.querySelectorAll(".word").forEach((w) => words.push(w));
    } else if (options.type && options.type.includes("words")) {
      const wordsArr = text.split(" ");
      el.innerHTML = wordsArr
        .map(
          (w) =>
            `<span class="nav-word-wrap" style="display:inline-block; overflow:hidden;"><span class="nav-word" style="display:inline-block;">${w}</span></span>`,
        )
        .join(" ");
      el.querySelectorAll(".nav-word").forEach((w) => words.push(w));
    } else if (options.type && options.type.includes("lines")) {
      el.innerHTML = `<span class="footer-line-wrap" style="display:inline-block; overflow:hidden;"><span class="footer-line" style="display:inline-block;">${text}</span></span>`;
      el.querySelectorAll(".footer-line").forEach((l) => lines.push(l));
    }
  });

  return { chars, words, lines };
}

// ========================================================
// INITIALIZE APPLICATION
// ========================================================
document.addEventListener("DOMContentLoaded", () => {
  document.fonts.ready.then(() => {
    initPreloaderAndHero();
    initChalkboardMenu();
    initOrderTray();
  });
});

// ========================================================
// PRELOADER & HERO ANIMATIONS
// ========================================================
function initPreloaderAndHero() {
  const navLinks = splitTextHelper(".nav-items a, .nav-items button", {
    type: "words",
  });

  const heading = splitTextHelper(".hero-header h1", {
    type: "lines, words, chars",
  });

  const footerText = splitTextHelper(".hero-footer p", {
    type: "lines",
  });

  gsap.set(".nav-logo img", { scale: 0 });
  if (navLinks.words.length) gsap.set(navLinks.words, { yPercent: 100 });
  if (heading.chars.length) gsap.set(heading.chars, { y: 50, opacity: 0, scale: 0.5 });
  if (footerText.lines.length) gsap.set(footerText.lines, { yPercent: 100 });

  const itemTargets = [
    { x: "-20vw", y: "-30vh", rotation: -20 },
    { x: "25vw", y: "-20vh", rotation: 15 },
    { x: "-32vw", y: "30vh", rotation: 12 },
    { x: "15vw", y: "25vh", rotation: -15 },
  ];

  const EXIT_DISTANCE = 3.5;
  const itemExits = itemTargets.map((target) => ({
    x: parseFloat(target.x) * EXIT_DISTANCE + "vw",
    y: parseFloat(target.y) * EXIT_DISTANCE + "vh",
    rotation: target.rotation * 2.5,
  }));

  const items = gsap.utils.toArray(".item");
  const floatingTweens = [];

  const tl = gsap.timeline({ delay: 0.3 });

  tl.to(".preloader-revealer", {
    clipPath: "circle(100% at 50% 50%)",
    duration: 0.85,
    stagger: 0.2,
    ease: "power2.inOut",
  });

  tl.set(".preloader-revealer", { display: "none" });

  items.forEach((item, i) => {
    const target = itemTargets[i];
    const image = item.querySelector("img");

    tl.to(
      item,
      {
        x: target.x,
        y: target.y,
        scale: 1,
        rotation: target.rotation,
        duration: 0.85,
        ease: "power3.out",
        onStart: () => {
          if (image) {
            floatingTweens[i] = gsap.to(image, {
              y: gsap.utils.random(-15, -25),
              duration: gsap.utils.random(1.5, 2.5),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: gsap.utils.random(0, 0.5),
            });
          }
        },
      },
      i === 0 ? "-=0.5" : "<0.075",
    );
  });

  tl.to(
    ".preloader-logo",
    { scale: 1, opacity: 1, duration: 0.85, ease: "power3.out" },
    "<",
  );

  tl.set(".preloader-bg", { display: "none" });
  tl.to({}, { duration: 0.6 });

  tl.add(() => floatingTweens.forEach((tween) => tween && tween.kill()));

  items.forEach((item, i) => {
    const exit = itemExits[i];
    tl.to(
      item,
      {
        x: exit.x,
        y: exit.y,
        scale: 2.5,
        rotation: exit.rotation,
        duration: 0.7,
        ease: "power2.in",
      },
      i === 0 ? ">" : "<0.075",
    );
  });

  tl.to(
    ".preloader-logo",
    { y: "-120vh", scale: 2.5, duration: 0.7, ease: "power2.in" },
    "<",
  );

  tl.to(
    ".nav-logo img",
    { scale: 1, duration: 0.7, ease: "power3.out" },
    "-=0.35",
  );

  if (navLinks.words.length) {
    tl.to(
      navLinks.words,
      { yPercent: 0, duration: 0.7, stagger: 0.04, ease: "power3.out" },
      "<0.1",
    );
  }

  if (heading.chars.length) {
    tl.to(
      heading.chars,
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1.2,
        stagger: 0.015,
        ease: "elastic.out(0.75, 0.3)",
      },
      "<0.1",
    );
  }

  if (footerText.lines.length) {
    tl.to(
      footerText.lines,
      { yPercent: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" },
      "<0.2",
    );
  }

  tl.to(".hero-img-bg", { scale: 1, duration: 0.9, ease: "power3.out" }, "<0.1");
  tl.to(
    ".hero-img img",
    { y: "-50%", duration: 0.9, ease: "power3.out" },
    "<0.25",
  );
  tl.fromTo(
    ".hero-actions, .hero-floating-tag",
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
    "-=0.3",
  );

  tl.set(".preloader", { display: "none" });
}

// ========================================================
// CHALKBOARD MENU OVERLAY LOGIC & ANIMATION
// ========================================================
function initChalkboardMenu() {
  const menuOverlay = document.getElementById("menu-overlay");
  const navMenuBtn = document.getElementById("nav-menu-btn");
  const heroExploreBtn = document.getElementById("hero-explore-btn");
  const menuCloseBtn = document.getElementById("menu-close-btn");
  const searchInput = document.getElementById("menu-search-input");
  const searchClearBtn = document.getElementById("search-clear-btn");
  const catTabs = document.querySelectorAll(".cat-tab");
  const menuRows = document.querySelectorAll(".menu-row");
  const menuCards = document.querySelectorAll(".menu-card");

  let isMenuOpen = false;

  function openMenu(originX = window.innerWidth * 0.9, originY = 50) {
    if (isMenuOpen) return;
    isMenuOpen = true;

    menuOverlay.classList.add("active");
    menuOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    gsap.fromTo(
      menuOverlay,
      {
        clipPath: `circle(0% at ${originX}px ${originY}px)`,
        opacity: 1,
      },
      {
        clipPath: `circle(160% at ${originX}px ${originY}px)`,
        duration: 0.75,
        ease: "power3.inOut",
      },
    );

    // Stagger in cards & emblem
    gsap.fromTo(
      ".menu-top-bar, .menu-category-tabs, .menu-card, .menu-center-emblem, .menu-bottom-bar",
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.04,
        ease: "power2.out",
        delay: 0.2,
      },
    );
  }

  function closeMenu() {
    if (!isMenuOpen) return;
    isMenuOpen = false;

    gsap.to(menuOverlay, {
      clipPath: `circle(0% at 90% 5%)`,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => {
        menuOverlay.classList.remove("active");
        menuOverlay.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      },
    });
  }

  // Trigger Open
  if (navMenuBtn) {
    navMenuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const rect = navMenuBtn.getBoundingClientRect();
      openMenu(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  if (heroExploreBtn) {
    heroExploreBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const rect = heroExploreBtn.getBoundingClientRect();
      openMenu(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  // Links with #menu
  document.querySelectorAll('a[href="#menu"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openMenu();
    });
  });

  // Trigger Close
  if (menuCloseBtn) {
    menuCloseBtn.addEventListener("click", closeMenu);
  }

  // Keyboard Escape to close
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("item-modal");
      const tray = document.getElementById("tray-drawer");
      const checkout = document.getElementById("checkout-modal");

      if (checkout && checkout.classList.contains("active")) {
        checkout.classList.remove("active");
      } else if (modal && modal.classList.contains("active")) {
        modal.classList.remove("active");
      } else if (tray && tray.classList.contains("active")) {
        tray.classList.remove("active");
      } else if (isMenuOpen) {
        closeMenu();
      }
    }
  });

  // Category Filtering
  catTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      catTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const selectedCat = tab.dataset.category;

      menuCards.forEach((card) => {
        const cardCat = card.dataset.category;
        if (selectedCat === "all" || cardCat === selectedCat) {
          card.style.display = "block";
          gsap.fromTo(card, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.35 });
        } else {
          card.style.display = "none";
        }
      });

      // Handle center emblem visibility
      const emblem = document.querySelector(".menu-center-emblem");
      if (emblem) {
        emblem.style.display =
          selectedCat === "all" || selectedCat === "frappuccino"
            ? "flex"
            : "none";
      }
    });
  });

  // Live Search
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();

      if (query.length > 0) {
        searchClearBtn.classList.add("visible");
      } else {
        searchClearBtn.classList.remove("visible");
      }

      menuRows.forEach((row) => {
        const name = (row.dataset.name || "").toLowerCase();
        const desc = (row.dataset.desc || "").toLowerCase();

        if (name.includes(query) || desc.includes(query)) {
          row.style.display = "flex";
          row.classList.toggle("highlight-match", query.length > 1);
        } else {
          row.style.display = "none";
          row.classList.remove("highlight-match");
        }
      });

      // Show/hide cards based on whether any item inside matches
      menuCards.forEach((card) => {
        const visibleRows = card.querySelectorAll(
          '.menu-row[style*="display: flex"], .menu-row:not([style*="display: none"])',
        );
        if (query.length === 0 || visibleRows.length > 0) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });

    searchClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchClearBtn.classList.remove("visible");
      searchInput.dispatchEvent(new Event("input"));
      searchInput.focus();
    });
  }

  // Customization addon items click
  document.querySelectorAll(".custom-addon-item").forEach((addon) => {
    addon.addEventListener("click", () => {
      const name = addon.dataset.name;
      const price = parseFloat(addon.dataset.price || "0");
      window.orderTrayAPI.addToTray({
        id: addon.dataset.id,
        name: name,
        size: "Regular",
        basePrice: price,
        addons: [],
        quantity: 1,
        totalPrice: price,
        img: "/item6.png",
      });
    });
  });

  // Initialize Item Customizer Modal Hookups
  initItemModal();
}

// ========================================================
// ITEM CUSTOMIZER MODAL
// ========================================================
function initItemModal() {
  const modal = document.getElementById("item-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalImg = document.getElementById("modal-item-img");
  const modalCat = document.getElementById("modal-item-cat");
  const modalName = document.getElementById("modal-item-name");
  const modalDesc = document.getElementById("modal-item-desc");
  const modalSizeContainer = document.getElementById("modal-size-container");
  const modalSizeTallP = document.getElementById("modal-size-tall-p");
  const modalSizeGrandeP = document.getElementById("modal-size-grande-p");
  const modalSizeVentiP = document.getElementById("modal-size-venti-p");
  const sizeBtns = document.querySelectorAll(".size-btn");
  const modalAddonsContainer = document.getElementById("modal-addons-container");
  const addonCheckboxes = document.querySelectorAll('.addon-check-pill input[type="checkbox"]');
  const qtyMinus = document.getElementById("qty-minus");
  const qtyPlus = document.getElementById("qty-plus");
  const qtyDisplay = document.getElementById("qty-display");
  const modalFinalPrice = document.getElementById("modal-final-price");
  const modalAddToCartBtn = document.getElementById("modal-add-to-cart-btn");

  let currentItem = null;
  let currentSize = "tall";
  let currentQty = 1;

  function recalculateModalPrice() {
    if (!currentItem) return;

    let base = 0;
    if (currentItem.prices[currentSize] !== undefined) {
      base = currentItem.prices[currentSize];
    } else if (currentItem.prices.single !== undefined) {
      base = currentItem.prices.single;
    }

    // Add selected addons
    let addonsTotal = 0;
    addonCheckboxes.forEach((cb) => {
      if (cb.checked) {
        addonsTotal += parseFloat(cb.dataset.price || "0");
      }
    });

    const itemUnitPrice = base + addonsTotal;
    const finalTotal = itemUnitPrice * currentQty;
    modalFinalPrice.textContent = `$${finalTotal.toFixed(2)}`;
  }

  function openItemModal(itemData, preselectedSize = "tall") {
    currentItem = itemData;
    currentQty = 1;
    currentSize = preselectedSize;
    qtyDisplay.textContent = "1";

    // Reset addons
    addonCheckboxes.forEach((cb) => (cb.checked = false));

    // Populate info
    modalName.textContent = itemData.name;
    modalCat.textContent = (itemData.category || "ARTISAN SPECIAL").toUpperCase();
    modalDesc.textContent = itemData.desc || "Prepared fresh with our signature artisan ingredients.";
    modalImg.src = itemData.img || "/item1.png";

    // Check if multi-size or single-price
    if (itemData.prices.tall !== undefined) {
      modalSizeContainer.style.display = "block";
      modalAddonsContainer.style.display = "block";
      modalSizeTallP.textContent = `$${itemData.prices.tall.toFixed(2)}`;
      modalSizeGrandeP.textContent = `$${itemData.prices.grande.toFixed(2)}`;
      modalSizeVentiP.textContent = `$${itemData.prices.venti.toFixed(2)}`;

      sizeBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.size === currentSize);
      });
    } else {
      modalSizeContainer.style.display = "none";
      if (itemData.category === "pastries" || itemData.category === "icecream") {
        modalAddonsContainer.style.display = "none";
      } else {
        modalAddonsContainer.style.display = "block";
      }
    }

    recalculateModalPrice();

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }

  // Size button selection
  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sizeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentSize = btn.dataset.size;
      recalculateModalPrice();
    });
  });

  // Addon checkbox changes
  addonCheckboxes.forEach((cb) => {
    cb.addEventListener("change", recalculateModalPrice);
  });

  // Quantity changes
  qtyMinus.addEventListener("click", () => {
    if (currentQty > 1) {
      currentQty--;
      qtyDisplay.textContent = currentQty;
      recalculateModalPrice();
    }
  });

  qtyPlus.addEventListener("click", () => {
    if (currentQty < 20) {
      currentQty++;
      qtyDisplay.textContent = currentQty;
      recalculateModalPrice();
    }
  });

  // Add to Cart from modal
  modalAddToCartBtn.addEventListener("click", () => {
    if (!currentItem) return;

    let base = 0;
    let sizeLabel = "Standard";

    if (currentItem.prices[currentSize] !== undefined) {
      base = currentItem.prices[currentSize];
      sizeLabel = currentSize.toUpperCase();
    } else if (currentItem.prices.single !== undefined) {
      base = currentItem.prices.single;
    }

    const selectedAddons = [];
    let addonsTotal = 0;
    addonCheckboxes.forEach((cb) => {
      if (cb.checked) {
        const price = parseFloat(cb.dataset.price || "0");
        selectedAddons.push({ name: cb.dataset.name, price });
        addonsTotal += price;
      }
    });

    const unitPrice = base + addonsTotal;

    window.orderTrayAPI.addToTray({
      id: `${currentItem.id}-${currentSize}-${Date.now()}`,
      name: currentItem.name,
      size: sizeLabel,
      basePrice: base,
      addons: selectedAddons,
      quantity: currentQty,
      totalPrice: unitPrice * currentQty,
      img: currentItem.img,
    });

    closeModal();
  });

  // Hook up menu-row and price-pill clicks
  document.querySelectorAll(".menu-row").forEach((row) => {
    const rowId = row.dataset.id;
    const name = row.dataset.name;
    const category = row.dataset.category;
    const img = row.dataset.img;
    const desc = row.dataset.desc;

    const prices = {};
    if (row.dataset.pTall) {
      prices.tall = parseFloat(row.dataset.pTall);
      prices.grande = parseFloat(row.dataset.pGrande);
      prices.venti = parseFloat(row.dataset.pVenti);
    } else if (row.dataset.price) {
      prices.single = parseFloat(row.dataset.price);
    }

    const itemObj = { id: rowId, name, category, img, desc, prices };

    // Clicking anywhere on the row opens modal
    row.addEventListener("click", (e) => {
      const pricePill = e.target.closest(".price-pill");
      if (pricePill && pricePill.dataset.size) {
        openItemModal(itemObj, pricePill.dataset.size);
      } else {
        openItemModal(itemObj, "tall");
      }
    });
  });
}

// ========================================================
// ORDER TRAY (CART) SYSTEM
// ========================================================
function initOrderTray() {
  const trayDrawer = document.getElementById("tray-drawer");
  const trayBackdrop = document.getElementById("tray-backdrop");
  const trayCloseBtn = document.getElementById("tray-close-btn");
  const navOrderBtn = document.getElementById("nav-order-btn");
  const menuOpenTrayBtn = document.getElementById("menu-open-tray-btn");
  const bottomViewTrayBtn = document.getElementById("bottom-view-tray-btn");
  const emptyExploreBtn = document.getElementById("empty-explore-btn");
  const trayItemsList = document.getElementById("tray-items-list");
  const trayEmptyState = document.getElementById("tray-empty-state");
  const traySubtotal = document.getElementById("tray-subtotal");
  const trayTax = document.getElementById("tray-tax");
  const trayTotal = document.getElementById("tray-total");
  const bottomTrayTotal = document.getElementById("bottom-tray-total");
  const trayCheckoutBtn = document.getElementById("tray-checkout-btn");
  const checkoutModal = document.getElementById("checkout-modal");
  const checkoutDoneBtn = document.getElementById("checkout-done-btn");
  const receiptSummary = document.getElementById("success-receipt-summary");
  const countBadges = document.querySelectorAll(".tray-count-badge");

  let tray = [];

  function updateTrayUI() {
    // Total count
    const totalCount = tray.reduce((sum, item) => sum + item.quantity, 0);
    countBadges.forEach((badge) => {
      badge.textContent = totalCount;
      gsap.fromTo(badge, { scale: 1.4 }, { scale: 1, duration: 0.3 });
    });

    // Subtotal & Tax
    const subtotal = tray.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = subtotal * 0.085;
    const grandTotal = subtotal + tax;

    const formattedSub = `$${subtotal.toFixed(2)}`;
    const formattedTax = `$${tax.toFixed(2)}`;
    const formattedTotal = `$${grandTotal.toFixed(2)}`;

    if (traySubtotal) traySubtotal.textContent = formattedSub;
    if (trayTax) trayTax.textContent = formattedTax;
    if (trayTotal) trayTotal.textContent = formattedTotal;
    if (bottomTrayTotal) bottomTrayTotal.textContent = formattedTotal;

    // Render items list
    if (tray.length === 0) {
      trayItemsList.innerHTML = "";
      trayItemsList.appendChild(trayEmptyState);
      trayEmptyState.style.display = "flex";
      if (trayCheckoutBtn) trayCheckoutBtn.disabled = true;
    } else {
      trayEmptyState.style.display = "none";
      trayItemsList.innerHTML = "";
      if (trayCheckoutBtn) trayCheckoutBtn.disabled = false;

      tray.forEach((item, idx) => {
        const card = document.createElement("div");
        card.className = "tray-item-card";

        const addonsText = item.addons && item.addons.length
          ? `<div class="tray-item-addons">+ ${item.addons.map((a) => a.name).join(", ")}</div>`
          : "";

        card.innerHTML = `
          <div class="tray-item-thumb">
            <img src="${item.img || "/item1.png"}" alt="${item.name}" />
          </div>
          <div class="tray-item-details">
            <h4 class="tray-item-name">${item.name}</h4>
            <div class="tray-item-meta">${item.size ? `Size: ${item.size}` : ""}</div>
            ${addonsText}
          </div>
          <div class="tray-item-actions">
            <div class="tray-item-price">$${item.totalPrice.toFixed(2)}</div>
            <div class="tray-qty-ctrl">
              <button type="button" class="tray-qty-btn" data-action="dec" data-idx="${idx}">−</button>
              <span class="tray-qty-num">${item.quantity}</span>
              <button type="button" class="tray-qty-btn" data-action="inc" data-idx="${idx}">+</button>
            </div>
          </div>
        `;
        trayItemsList.appendChild(card);
      });

      // Hookup quantity buttons inside tray
      trayItemsList.querySelectorAll(".tray-qty-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const action = btn.dataset.action;
          const idx = parseInt(btn.dataset.idx, 10);
          const currentItem = tray[idx];

          if (action === "inc") {
            currentItem.quantity++;
            const unit = currentItem.totalPrice / (currentItem.quantity - 1);
            currentItem.totalPrice = unit * currentItem.quantity;
          } else if (action === "dec") {
            if (currentItem.quantity > 1) {
              const unit = currentItem.totalPrice / currentItem.quantity;
              currentItem.quantity--;
              currentItem.totalPrice = unit * currentItem.quantity;
            } else {
              tray.splice(idx, 1);
            }
          }
          updateTrayUI();
        });
      });
    }
  }

  function openTray() {
    trayDrawer.classList.add("active");
    trayDrawer.setAttribute("aria-hidden", "false");
  }

  function closeTray() {
    trayDrawer.classList.remove("active");
    trayDrawer.setAttribute("aria-hidden", "true");
  }

  if (navOrderBtn) navOrderBtn.addEventListener("click", openTray);
  if (menuOpenTrayBtn) menuOpenTrayBtn.addEventListener("click", openTray);
  if (bottomViewTrayBtn) bottomViewTrayBtn.addEventListener("click", openTray);
  if (trayCloseBtn) trayCloseBtn.addEventListener("click", closeTray);
  if (trayBackdrop) trayBackdrop.addEventListener("click", closeTray);

  if (emptyExploreBtn) {
    emptyExploreBtn.addEventListener("click", () => {
      closeTray();
      const menuBtn = document.getElementById("nav-menu-btn");
      if (menuBtn) menuBtn.click();
    });
  }

  // Checkout flow
  if (trayCheckoutBtn) {
    trayCheckoutBtn.addEventListener("click", () => {
      if (tray.length === 0) return;

      const subtotal = tray.reduce((sum, item) => sum + item.totalPrice, 0);
      const tax = subtotal * 0.085;
      const grandTotal = subtotal + tax;

      // Populate receipt
      receiptSummary.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:700; border-bottom:1px solid rgba(245,225,191,0.2); padding-bottom:0.5rem; margin-bottom:0.5rem;">
          <span>ORDER #FKF-${Math.floor(1000 + Math.random() * 9000)}</span>
          <span style="color:var(--base-200);">TABLE / COUNTER</span>
        </div>
        ${tray
          .map(
            (it) => `
          <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;">
            <span>${it.quantity}x ${it.name} (${it.size})</span>
            <strong>$${it.totalPrice.toFixed(2)}</strong>
          </div>
        `,
          )
          .join("")}
        <div style="border-top:1px dashed var(--base-200); margin-top:0.6rem; padding-top:0.6rem; display:flex; justify-content:space-between; font-size:1.1rem; font-weight:800; color:var(--base-200);">
          <span>TOTAL PAID</span>
          <span>$${grandTotal.toFixed(2)}</span>
        </div>
      `;

      closeTray();
      checkoutModal.classList.add("active");
      checkoutModal.setAttribute("aria-hidden", "false");

      // Reset tray
      tray = [];
      updateTrayUI();
    });
  }

  if (checkoutDoneBtn) {
    checkoutDoneBtn.addEventListener("click", () => {
      checkoutModal.classList.remove("active");
      checkoutModal.setAttribute("aria-hidden", "true");
    });
  }

  // Global Tray API
  window.orderTrayAPI = {
    addToTray: (item) => {
      tray.push(item);
      updateTrayUI();
      openTray();
    },
    getTray: () => tray,
  };

  updateTrayUI();
}
