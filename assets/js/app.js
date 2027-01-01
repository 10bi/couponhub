const DATA_PATHS = { coupons: "data/coupons.json", brands: "data/brands.json", categories: "data/categories.json" };
const fallbackData = { coupons: [], brands: [], categories: [] };
let storeData = structuredClone(fallbackData);
const safeText = value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[character]);
const activeCoupons = () => storeData.coupons.filter(item => item.status === "active" && (!item.expiry || new Date(item.expiry + "T23:59:59") >= new Date()));
function showToast(message) { const toast = document.querySelector("#toast"); if (!toast) return; toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200); }
function brandFor(id) { return storeData.brands.find(item => String(item.id) === String(id) || item.slug === id); }
function couponCard(coupon) {
  const brand = brandFor(coupon.brandId) || storeData.brands.find(item => item.name.toLowerCase() === String(coupon.brand || "").toLowerCase());
  const logo = brand?.logo ? `<img class="store-logo" src="${safeText(brand.logo)}" alt="" loading="lazy">` : `<span class="store-logo store-placeholder"><i class="fa-solid fa-store"></i></span>`;
  const isCode = coupon.type === "code" && coupon.code;
  return `<article class="coupon-card"><div class="coupon-head">${logo}<div><div class="coupon-brand">${safeText(brand?.name || coupon.brand || "Featured store")}</div><div class="coupon-category">${safeText(coupon.category || "Special offer")}</div></div><div class="coupon-discount">${safeText(coupon.discount || "Deal")}</div></div><h3>${safeText(coupon.title)}</h3><p class="coupon-description">${safeText(coupon.description || "Discover this offer and save on your next order.")}</p><div class="coupon-bottom"><span class="coupon-expiry">${coupon.expiry ? "Expires " + safeText(coupon.expiry) : "Limited-time offer"}</span><button class="copy-button ${isCode ? "" : "deal-button"}" data-code="${safeText(coupon.code || "")}" data-url="${safeText(coupon.url || "#")}" data-type="${isCode ? "code" : "deal"}">${isCode ? '<i class="fa-regular fa-copy"></i> Copy code' : '<i class="fa-solid fa-arrow-up-right-from-square"></i> View deal'}</button></div></article>`;
}
function renderCoupons(filter = "all", query = "") {
  const grid = document.querySelector("#coupon-grid"); if (!grid) return;
  const normalized = query.trim().toLowerCase();
  const list = activeCoupons().filter(item => (filter === "all" || item.type === filter) && (!normalized || [item.title,item.description,item.code,item.brand,item.category,brandFor(item.brandId)?.name].join(" ").toLowerCase().includes(normalized)));
  grid.innerHTML = list.length ? list.map(couponCard).join("") : '<div class="empty-state">No matching deals found. Please check back soon.</div>';
}
function renderBrands() {
  const grid = document.querySelector("#brand-grid"); if (!grid) return;
  const list = storeData.brands.filter(item => item.status !== "inactive").slice(0, 12);
  grid.innerHTML = list.length ? list.map(item => `<a class="brand-tile" href="brand.html?slug=${encodeURIComponent(item.slug)}">${item.logo ? `<img src="${safeText(item.logo)}" alt="" loading="lazy">` : `<span class="store-logo store-placeholder"><i class="fa-solid fa-store"></i></span>`}<strong>${safeText(item.name)}</strong></a>`).join("") : '<div class="empty-state">Brands will appear here soon.</div>';
}
function renderCategories() {
  const grid = document.querySelector("#category-grid"); if (!grid) return;
  const icons = { electronics:"fa-laptop", fashion:"fa-shirt", "home-kitchen":"fa-house", beauty:"fa-spa", sports:"fa-dumbbell", health:"fa-heart-pulse", books:"fa-book-open", travel:"fa-plane" };
  grid.innerHTML = storeData.categories.filter(item => item.status !== "inactive").slice(0,8).map((item,index) => `<a class="category-tile" href="coupons.html?category=${encodeURIComponent(item.slug)}"><span class="category-icon"><i class="fa-solid ${safeText(/^fa-[a-z0-9-]+$/.test(item.icon || "") ? item.icon : (icons[item.slug] || "fa-tag"))}"></i></span><span>${safeText(item.name)}<small>Explore offers →</small></span></a>`).join("");
}
function renderStats() {
  const coupons = document.querySelector("#stat-coupons"), brands = document.querySelector("#stat-brands");
  if (coupons) coupons.textContent = activeCoupons().length.toLocaleString();
  if (brands) brands.textContent = storeData.brands.filter(item => item.status !== "inactive").length.toLocaleString();
}
async function loadData() {
  const entries = await Promise.all(Object.entries(DATA_PATHS).map(async ([key,path]) => {
    try { const response = await fetch(path, { cache: "no-store" }); if (!response.ok) throw new Error("Data request failed"); const value = await response.json(); return [key, Array.isArray(value) ? value : []]; }
    catch { return [key, []]; }
  }));
  storeData = Object.fromEntries(entries);
  renderCoupons(); renderBrands(); renderCategories(); renderStats();
  const year = document.querySelector("#year"); if (year) year.textContent = new Date().getFullYear();
  const filters = document.querySelector("#coupon-filters");
  filters?.addEventListener("click", event => { const button = event.target.closest("[data-filter]"); if (!button) return; filters.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button)); renderCoupons(button.dataset.filter, document.querySelector("#search-input")?.value || ""); });
  document.querySelector("#search-form")?.addEventListener("submit", event => { event.preventDefault(); const query = document.querySelector("#search-input").value.trim(); window.location.href = query ? "coupons.html?q=" + encodeURIComponent(query) : "coupons.html"; });
  document.addEventListener("click", async event => { const button = event.target.closest("[data-type]"); if (!button) return; if (button.dataset.type === "code") { try { await navigator.clipboard.writeText(button.dataset.code); showToast("Coupon code copied"); } catch { showToast("Copy unavailable in this browser"); } } else if (button.dataset.url && button.dataset.url !== "#") window.open(button.dataset.url, "_blank", "noopener,noreferrer"); else showToast("Deal link is not available yet"); });
  document.querySelector(".menu-toggle")?.addEventListener("click", event => { const nav = document.querySelector(".main-nav"); const expanded = nav.classList.toggle("open"); event.currentTarget.setAttribute("aria-expanded", String(expanded)); });
  renderPageSpecific();
}
function renderPageSpecific() {
  const params = new URLSearchParams(location.search), query = params.get("q") || "", category = params.get("category") || "";
  if (document.querySelector("#all-coupons")) {
    const title = document.querySelector("#listing-title"); if (title) title.textContent = query ? "Search results" : category ? "Category deals" : "All coupons";
    const grid = document.querySelector("#all-coupons");
    let list = activeCoupons();
    if (query) list = list.filter(item => [item.title,item.description,item.code,item.brand,item.category,brandFor(item.brandId)?.name].join(" ").toLowerCase().includes(query.toLowerCase()));
    if (category) list = list.filter(item => String(item.category).toLowerCase().replace(/[^a-z0-9]+/g,"-") === category);
    grid.innerHTML = list.length ? list.map(couponCard).join("") : '<div class="empty-state">No matching coupons found.</div>';
  }
  if (document.querySelector("#all-brands")) {
    document.querySelector("#all-brands").innerHTML = storeData.brands.filter(item => item.status !== "inactive").map(item => `<a class="brand-tile" href="brand.html?slug=${encodeURIComponent(item.slug)}">${item.logo ? `<img src="${safeText(item.logo)}" alt="">` : `<span class="store-logo store-placeholder">${safeText(item.name.charAt(0))}</span>`}<strong>${safeText(item.name)}</strong></a>`).join("") || '<div class="empty-state">No brands published yet.</div>';
  }
  if (document.querySelector("#brand-coupons")) {
    const brand = storeData.brands.find(item => item.slug === params.get("slug"));
    const panel = document.querySelector("#brand-information");
    if (!brand) { panel.innerHTML = "<h1>Brand not found</h1><p>This brand may have been removed or its link may be incorrect.</p>"; return; }
    panel.innerHTML = `${brand.logo ? `<img src="${safeText(brand.logo)}" alt="">` : ""}<div><h1>${safeText(brand.name)}</h1><p>${safeText(brand.description || "Explore the latest offers from " + brand.name + ".")}</p></div>`;
    const items = activeCoupons().filter(item => String(item.brandId) === String(brand.id) || String(item.brand).toLowerCase() === brand.name.toLowerCase());
    document.querySelector("#brand-coupons").innerHTML = items.length ? items.map(couponCard).join("") : '<div class="empty-state">No active offers for this brand right now.</div>';
  }
}
loadData();