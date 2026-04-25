/* ═══════════════════════════════════════════════
   FreelanceHub — Frontend Logic
   ═══════════════════════════════════════════════ */

const API = "http://localhost:3000/api";

// ─── State ────────────────────────────────────────
const state = {
  services: [],
  filtered: [],
  saved: [],
  hired: [],
  searchQuery: "",
  activeCategory: "All",
  sortBy: "default",
  filterPrice: "all",
  draggingId: null,
};

// ─── DOM Refs ──────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ─── Router ────────────────────────────────────────
function navigate(pageId) {
  $$(".page").forEach((p) => p.classList.remove("active"));
  $$(".nav-links a").forEach((a) => {
    a.classList.toggle("active", a.dataset.page === pageId);
  });
  const page = $(`#page-${pageId}`);
  if (page) page.classList.add("active");
  if (pageId === "dashboard") renderDashboard();
  window.scrollTo(0, 0);
}

// ─── API Helpers ───────────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "API error");
  return data;
}

// ─── Toast Notifications ───────────────────────────
function toast(message, type = "info") {
  const icons = { success: "✅", error: "❌", info: "ℹ️" };
  const container = $("#toast-container");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ─── Load Services ─────────────────────────────────
async function loadServices() {
  const grid = $("#services-grid");
  grid.innerHTML = `<div class="spinner-wrap"><div class="spinner"></div></div>`;
  try {
    const data = await apiFetch("/services");
    state.services = data.data;
    applyFilters();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><div class="empty-title">Could not load services</div><div class="empty-sub">${err.message}</div></div>`;
  }
}

// ─── Filter & Sort ─────────────────────────────────
function applyFilters() {
  let results = [...state.services];

  // Search
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    results = results.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.tags && s.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }

  // Category
  if (state.activeCategory !== "All") {
    results = results.filter((s) => s.category === state.activeCategory);
  }

  // Price filter
  if (state.filterPrice !== "all") {
    const [min, max] = state.filterPrice.split("-").map(Number);
    results = results.filter((s) =>
      max ? s.price >= min && s.price <= max : s.price >= min
    );
  }

  // Sort
  if (state.sortBy === "price-asc") results.sort((a, b) => a.price - b.price);
  else if (state.sortBy === "price-desc") results.sort((a, b) => b.price - a.price);
  else if (state.sortBy === "rating") results.sort((a, b) => b.rating - a.rating);
  else if (state.sortBy === "reviews") results.sort((a, b) => b.reviews - a.reviews);

  state.filtered = results;
  renderServices();
}

// ─── Render Services ───────────────────────────────
function renderServices() {
  // Render into both home grid and services page grid
  const gridAll = $("#services-grid-all");
  if (gridAll) {
    if (!state.filtered.length) {
      gridAll.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No services found</div><div class="empty-sub">Try adjusting your search or filters.</div></div>`;
    } else {
      gridAll.innerHTML = state.filtered.map(cardHTML).join("");
    }
  }

  const grid = $("#services-grid");
  // Home page grid shows only featured
  const featured = state.filtered.filter((s) => s.featured);
  if (!featured.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No services found</div><div class="empty-sub">Try adjusting your search or filters.</div></div>`;
  } else {
    grid.innerHTML = featured.map(cardHTML).join("");
  }

  updateBadges();
}

function cardHTML(s) {
  return `
    <div class="service-card" 
         draggable="true" 
         data-id="${s.id}"
         ondragstart="onDragStart(event, ${s.id})"
         ondragend="onDragEnd(event)">
      ${s.featured ? `<span class="card-featured-badge">⭐ Featured</span>` : ""}
      <div class="card-image">${s.image}</div>
      <div class="card-body">
        <div class="card-category">${s.category}</div>
        <div class="card-title">${s.title}</div>
        <div class="card-seller">
          <div class="seller-avatar">${s.sellerAvatar}</div>
          <span class="seller-name">${s.seller}</span>
        </div>
        <div class="card-footer">
          <div class="card-price">$${s.price} <span>starting at</span></div>
          <div class="card-rating">
            <span class="star">★</span> ${s.rating} (${s.reviews})
          </div>
        </div>
      </div>
      <div class="card-actions">
        <button class="btn btn-outline btn-sm" onclick="openModal(${s.id})">Details</button>
        <button class="btn btn-primary btn-sm" onclick="confirmHire(${s.id})">Hire</button>
      </div>
    </div>
  `;
}

// ─── Stars helper ─────────────────────────────────
function stars(rating) {
  return "★".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating));
}

// ─── Detail Modal ──────────────────────────────────
async function openModal(id) {
  const overlay = $("#modal-overlay");
  const modalBody = $("#modal-content");

  overlay.classList.add("open");
  modalBody.innerHTML = `<div class="spinner-wrap"><div class="spinner"></div></div>`;

  try {
    const data = await apiFetch(`/services/${id}`);
    const s = data.data;
    modalBody.innerHTML = `
      <div class="modal-emoji">${s.image}</div>
      <div class="modal-header">
        <div>
          <div class="modal-category">${s.category}</div>
          <div class="modal-title">${s.title}</div>
        </div>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <p class="modal-desc">${s.description}</p>
        <div class="modal-meta">
          <div class="meta-item"><div class="meta-val">$${s.price}</div><div class="meta-key">Starting at</div></div>
          <div class="meta-item"><div class="meta-val">${s.deliveryDays}d</div><div class="meta-key">Delivery</div></div>
          <div class="meta-item"><div class="meta-val">${s.rating} ★</div><div class="meta-key">${s.reviews} reviews</div></div>
        </div>
        <div class="card-seller" style="margin-bottom:1rem">
          <div class="seller-avatar">${s.sellerAvatar}</div>
          <span class="seller-name">by <strong>${s.seller}</strong></span>
        </div>
        ${s.tags && s.tags.length ? `<div class="modal-tags">${s.tags.map((t) => `<span class="tag-chip">#${t}</span>`).join("")}</div>` : ""}
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="saveService(${s.id})">🔖 Save</button>
        <button class="btn btn-primary" onclick="confirmHire(${s.id}); closeModal()">⚡ Hire Now</button>
      </div>
    `;
  } catch (err) {
    modalBody.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><div class="empty-title">Failed to load</div></div>`;
  }
}

function closeModal() {
  $("#modal-overlay").classList.remove("open");
}

// ─── Confirm Modal ─────────────────────────────────
function confirmHire(id) {
  const s = state.services.find((x) => x.id === id);
  if (!s) return;

  const overlay = $("#confirm-overlay");
  overlay.classList.add("open");

  $("#confirm-content").innerHTML = `
    <div class="confirm-modal">
      <div class="modal-header" style="padding:1.5rem 1.5rem 0">
        <span></span>
        <button class="modal-close" onclick="closeConfirm()">✕</button>
      </div>
      <div class="modal-body">
        <div class="confirm-icon">⚡</div>
        <div class="confirm-title">Hire ${s.seller}?</div>
        <p class="confirm-text">You're about to hire <strong>${s.title}</strong> for <strong>$${s.price}</strong>. Delivery in ${s.deliveryDays} days.</p>
        <div class="confirm-actions">
          <button class="btn btn-outline" onclick="closeConfirm()">Cancel</button>
          <button class="btn btn-primary" onclick="hireService(${id}); closeConfirm()">Confirm Hire</button>
        </div>
      </div>
    </div>
  `;
}

function closeConfirm() {
  $("#confirm-overlay").classList.remove("open");
}

// ─── Save / Hire API Calls ─────────────────────────
async function saveService(id) {
  try {
    const data = await apiFetch("/save", {
      method: "POST",
      body: JSON.stringify({ serviceId: id }),
    });
    state.saved.push(data.data);
    toast(`"${data.data.title}" saved!`, "success");
    updateBadges();
  } catch (err) {
    toast(err.message, "error");
  }
}

async function hireService(id) {
  try {
    const data = await apiFetch("/hire", {
      method: "POST",
      body: JSON.stringify({ serviceId: id }),
    });
    state.hired.push(data.data);
    state.saved = state.saved.filter((s) => s.id !== id);
    toast(`🎉 "${data.data.title}" hired successfully!`, "success");
    updateBadges();
  } catch (err) {
    toast(err.message, "error");
  }
}

// ─── Dashboard ─────────────────────────────────────
async function renderDashboard() {
  try {
    const [savedRes, hiredRes] = await Promise.all([
      apiFetch("/saved"),
      apiFetch("/hired"),
    ]);
    state.saved = savedRes.data;
    state.hired = hiredRes.data;

    const totalSpent = state.hired.reduce((sum, s) => sum + s.price, 0);

    $("#dash-saved-count").textContent = state.saved.length;
    $("#dash-hired-count").textContent = state.hired.length;
    $("#dash-spent").textContent = `$${totalSpent}`;

    renderDashList("saved-list", state.saved, "saved");
    renderDashList("hired-list", state.hired, "hired");
    updateBadges();
  } catch (err) {
    toast("Failed to load dashboard", "error");
  }
}

function renderDashList(containerId, items, type) {
  const el = $(`#${containerId}`);
  if (!items.length) {
    el.innerHTML = `<div class="dash-empty">No ${type} services yet. Browse services to get started.</div>`;
    return;
  }
  el.innerHTML = items
    .map(
      (s) => `
    <div class="dash-item">
      <span class="dash-item-emoji">${s.image}</span>
      <div class="dash-item-info">
        <div class="dash-item-title">${s.title}</div>
        <div class="dash-item-meta">${s.seller} · ${s.category} · ⏱ ${s.deliveryDays}d delivery</div>
      </div>
      <span class="dash-item-price">$${s.price}</span>
      <span class="status-${type}">${type}</span>
    </div>
  `
    )
    .join("");
}

function updateBadges() {
  const savedBadge = $("#saved-badge");
  const hiredBadge = $("#hired-badge");
  if (savedBadge) savedBadge.textContent = state.saved.length;
  if (hiredBadge) hiredBadge.textContent = state.hired.length;
  if (savedBadge) savedBadge.style.display = state.saved.length ? "inline-flex" : "none";
  if (hiredBadge) hiredBadge.style.display = state.hired.length ? "inline-flex" : "none";
}

// ─── Drag & Drop ───────────────────────────────────
function onDragStart(event, id) {
  state.draggingId = id;
  event.dataTransfer.effectAllowed = "move";
  setTimeout(() => {
    event.target.classList.add("dragging");
  }, 0);
}

function onDragEnd(event) {
  event.target.classList.remove("dragging");
  state.draggingId = null;
  $$(".drop-zone").forEach((z) => z.classList.remove("drag-over"));
}

function setupDropZones() {
  $$(".drop-zone").forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", () => {
      zone.classList.remove("drag-over");
    });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("drag-over");
      if (!state.draggingId) return;
      const action = zone.dataset.action;
      if (action === "save") saveService(state.draggingId);
      else if (action === "hire") confirmHire(state.draggingId);
    });
  });
}

// ─── Add Service Form ──────────────────────────────
async function submitAddService(e) {
  e.preventDefault();
  clearFormErrors();

  const title = $("#f-title").value.trim();
  const category = $("#f-category").value;
  const description = $("#f-desc").value.trim();
  const price = parseFloat($("#f-price").value);
  const deliveryDays = parseInt($("#f-delivery").value);
  const seller = $("#f-seller").value.trim();
  const image = $("#f-emoji").value.trim() || "🔧";

  let valid = true;
  if (!title) { showError("err-title", "Title is required"); valid = false; }
  if (!category) { showError("err-category", "Category is required"); valid = false; }
  if (!description) { showError("err-desc", "Description is required"); valid = false; }
  if (!price || price <= 0) { showError("err-price", "Enter a valid price"); valid = false; }
  if (!deliveryDays || deliveryDays <= 0) { showError("err-delivery", "Enter valid delivery days"); valid = false; }
  if (!seller) { showError("err-seller", "Seller name is required"); valid = false; }
  if (!valid) return;

  const btn = $("#submit-service-btn");
  btn.disabled = true;
  btn.textContent = "Adding...";

  try {
    await apiFetch("/services", {
      method: "POST",
      body: JSON.stringify({ title, category, description, price, deliveryDays, seller, image }),
    });
    toast("Service added successfully! 🎉", "success");
    $("#add-service-form").reset();
    await loadServices();
    navigate("services");
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Add Service";
  }
}

function showError(id, msg) {
  const el = $(`#${id}`);
  if (el) el.textContent = msg;
}

function clearFormErrors() {
  $$(".form-error").forEach((el) => (el.textContent = ""));
}

// ─── Category Pills ─────────────────────────────────
function buildCategoryPills() {
  const categories = ["All", ...new Set(state.services.map((s) => s.category))];
  const container = $("#category-pills");
  container.innerHTML = categories
    .map(
      (cat) =>
        `<button class="pill ${cat === state.activeCategory ? "active" : ""}" onclick="filterCategory('${cat}')">${cat}</button>`
    )
    .join("");
}

function filterCategory(cat) {
  state.activeCategory = cat;
  $$(".pill").forEach((p) => p.classList.toggle("active", p.textContent === cat));
  applyFilters();
}

// ─── Hero Search ────────────────────────────────────
function onHeroSearch() {
  state.searchQuery = $("#hero-search").value;
  navigate("services");
  applyFilters();
}

// ─── Event Wiring ───────────────────────────────────
function init() {
  // Navigation
  $$(".nav-links a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(a.dataset.page);
      if (window.innerWidth < 768) {
        document.querySelector(".nav-links").classList.remove("open");
      }
    });
  });

  // Hamburger
  $("#hamburger").addEventListener("click", () => {
    document.querySelector(".nav-links").classList.toggle("open");
  });

  // Hero search
  $("#hero-search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") onHeroSearch();
  });
  $("#hero-search-btn").addEventListener("click", onHeroSearch);

  // Services page search
  $("#search-input").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    applyFilters();
  });

  // Sort & filter
  $("#sort-select").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    applyFilters();
  });
  $("#price-filter").addEventListener("change", (e) => {
    state.filterPrice = e.target.value;
    applyFilters();
  });

  // Modal close on backdrop
  $("#modal-overlay").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  $("#confirm-overlay").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeConfirm();
  });

  // Explore button
  $("#explore-btn").addEventListener("click", () => navigate("services"));

  // Add service form
  const form = $("#add-service-form");
  if (form) form.addEventListener("submit", submitAddService);

  // Drop zones
  setupDropZones();

  // Load initial data
  loadServices().then(() => {
    buildCategoryPills();
    navigate("home");
  });
}

document.addEventListener("DOMContentLoaded", init);
