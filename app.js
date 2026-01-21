const HikeUA = (() => {
  const $ = (sel) => document.querySelector(sel);

  // =========================
  // DATA
  // =========================
  const guides = [
  { id:"UA-014", name:"Андрій М.", rating:4.9, reviews:128, price:1500, exp:"Карпати", note:"Комфортний темп, підходить новачкам" },
  { id:"UA-201", name:"Марта К.",  rating:4.8, reviews:74,  price:2400, exp:"Чорногора", note:"Дводенні маршрути з ночівлею" },
  { id:"UA-087", name:"Ігор С.",   rating:4.6, reviews:39,  price:1200, exp:"Закарпаття", note:"Лайтові маршрути + садиби" },
  { id:"UA-055", name:"Олег П.",   rating:4.7, reviews:52,  price:1800, exp:"Ґорґани", note:"Підбирає маршрут під погоду" },

  /* Додані гіди */
  { id:"UA-301", name:"Назар Т.",  rating:4.9, reviews:210, price:2700, exp:"Чорногора", note:"Сильний у складних маршрутах і темпі" },
  { id:"UA-222", name:"Юлія Р.",   rating:4.7, reviews:64,  price:1400, exp:"Свидовець", note:"Спокійні маршрути, багато зупинок/фото" },
  { id:"UA-118", name:"Тарас В.",  rating:4.5, reviews:31,  price:900,  exp:"Карпати", note:"Бюджетні походи, базові маршрути" },
];


  const routes = [
    { id:"R-001", title:"Говерла — класичний підйом", mountain:"Говерла", start:"Ворохта", region:"Карпати", difficulty:"mid", date:"2026-05-20", nights:"oneday", distanceKm:10, duration:"6–7 год", guideId:"UA-014", sticker:"classic", popular:95 },
    { id:"R-002", title:"Піп Іван — ночівля в палатках", mountain:"Піп Іван", start:"Дземброня", region:"Чорногора", difficulty:"hard", date:"2026-05-28", nights:"tent", distanceKm:22, duration:"2 дні", guideId:"UA-201", sticker:"camp", popular:88 },
    { id:"R-003", title:"Петрос — маршрут + хостел", mountain:"Петрос", start:"Ясіня", region:"Закарпаття", difficulty:"mid", date:"2026-05-23", nights:"hostel", distanceKm:14, duration:"1–2 дні", guideId:"UA-087", sticker:"cozy", popular:74 },
    { id:"R-004", title:"Сивуля — Ґорґани без поспіху", mountain:"Сивуля", start:"Осмолода", region:"Ґорґани", difficulty:"hard", date:"2026-06-02", nights:"tent", distanceKm:19, duration:"2 дні", guideId:"UA-055", sticker:"wild", popular:66 },
    { id:"R-005", title:"Бребенескул — одноденний формат", mountain:"Бребенескул", start:"Кваси", region:"Чорногора", difficulty:"mid", date:"2026-05-25", nights:"oneday", distanceKm:12, duration:"7–8 год", guideId:"UA-055", sticker:"fresh", popular:70 },
  ];

  // =========================
  // THEME (default = light)
  // =========================
  function setTheme(theme){
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("hikeua_theme", theme);

    const btn = $("#themeToggle");
    if (btn){
      const on = theme === "dark";
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function initTheme(){
    const saved = localStorage.getItem("hikeua_theme");
    const initial = saved || "light"; // ✅ light is default
    setTheme(initial);

    const btn = $("#themeToggle");
    if (btn){
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        setTheme(current === "light" ? "dark" : "light");
      });
    }
  }

  // =========================
  // HELPERS
  // =========================
  function getGuideById(id){ return guides.find(g => g.id === id); }

  function stars(rating){
    const full = Math.floor(rating);
    return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
  }

  function difficultyLabel(d){
    if (d === "easy") return "Легка";
    if (d === "hard") return "Складна";
    return "Середня";
  }

  function nightsLabel(n){
    if (n === "tent") return "Палатки";
    if (n === "hostel") return "Хостел";
    return "1 день";
  }

  function getStayValue(){
    const el = document.querySelector('input[name="stay"]:checked');
    return el ? el.value : "any";
  }

  // =========================
  // DUAL RANGE
  // =========================
  function clampPair(minEl, maxEl){
    let min = Number(minEl.value);
    let max = Number(maxEl.value);
    if (min > max){
      [min, max] = [max, min];
      minEl.value = String(min);
      maxEl.value = String(max);
    }
    return { min, max };
  }

  function updateDualUI(minEl, maxEl, fillEl, outMinEl, outMaxEl){
    const { min, max } = clampPair(minEl, maxEl);
    const maxValue = Number(minEl.max) || 4000;

    const left = (min / maxValue) * 100;
    const right = (max / maxValue) * 100;

    fillEl.style.left = left + "%";
    fillEl.style.width = (right - left) + "%";

    outMinEl.textContent = String(min);
    outMaxEl.textContent = String(max);

    return { min, max };
  }

  // =========================
  // RENDER CARDS
  // =========================
  function routeCard(route){
    const g = getGuideById(route.guideId);

    const diff = difficultyLabel(route.difficulty);
    const night = nightsLabel(route.nights);
    const nightTagClass = route.nights === "tent" ? "tag warn" : "tag ok";

    return `
      <article class="card">
        <div>
          <div class="titleRow">
            <h3>${route.title}</h3>
            <span class="sticker">${route.sticker}</span>
            <span class="badge diffBadge">${diff}</span>
          </div>

          <p class="desc">
            Регіон: ${route.region}. Дистанція: ${route.distanceKm} км. Тривалість: ${route.duration}.
          </p>

          <div class="meta">
            <span class="${nightTagClass}">${night}</span>
            <span class="tag">Гора: ${route.mountain}</span>
            <span class="tag">Старт: ${route.start}</span>
            <span class="tag">Дата: ${route.date}</span>
          </div>

          <div class="actions">
            <a class="aBtn primary" href="guides.html#${g.id}">Обрати гіда</a>
            <a class="aBtn" href="#top">Вгору</a>
          </div>
        </div>

        <div class="rightCol">
          <div><b>Гід:</b> ${g.name} <span class="small">(${g.id})</span></div>
          <div class="small">Відгуки: ${g.reviews}</div>
          <div class="rating">${stars(g.rating)} <span class="small">(${g.rating.toFixed(1)})</span></div>

          <div class="priceBox">
            <div class="priceRow"><span>Ціна</span><b>${g.price} грн</b></div>
            <div class="priceRow"><span>Ночівля</span><b>${night}</b></div>
          </div>

          <div class="small" style="margin-top:8px;">${g.note}</div>
        </div>
      </article>
    `;
  }

  function guideCard(g){
    return `
      <article class="card" id="${g.id}">
        <div>
          <div class="titleRow">
            <h3>${g.name}</h3>
            <span class="sticker">guide</span>
            <span class="badge diffBadge">${g.exp}</span>
          </div>

          <p class="desc">${g.note}</p>

          <div class="meta">
            <span class="tag">ID: ${g.id}</span>
            <span class="tag">Ціна: ${g.price} грн</span>
          </div>

          <div class="actions">
            <a class="aBtn primary" href="index.html#filters">Підібрати маршрут</a>
            <a class="aBtn" href="#top">Вгору</a>
          </div>
        </div>

        <div class="rightCol">
          <div class="small">Відгуки: ${g.reviews}</div>
          <div class="rating">${stars(g.rating)} <span class="small">(${g.rating.toFixed(1)})</span></div>
          <div class="priceBox">
            <div class="priceRow"><span>Ціна</span><b>${g.price} грн</b></div>
            <div class="priceRow"><span>Напрям</span><b>${g.exp}</b></div>
          </div>
        </div>
      </article>
    `;
  }

  // =========================
  // ROUTES FILTERS
  // =========================
  function getRoutesFilters(){
    const mountain = $("#f-mountain").value;
    const start = $("#f-start").value;
    const diff = $("#f-diff").value;
    const date = $("#f-date").value;
    const stay = getStayValue();
    const minRating = ($("#f-rating").value === "any") ? null : Number($("#f-rating").value);

    const { min: minPrice, max: maxPrice } = clampPair($("#priceMin"), $("#priceMax"));
    return { mountain, start, diff, date, stay, minRating, minPrice, maxPrice };
  }

  function filterRoutes(list, f){
    return list.filter(route => {
      const g = getGuideById(route.guideId);

      if (f.mountain !== "any" && route.mountain !== f.mountain) return false;
      if (f.start !== "any" && route.start !== f.start) return false;
      if (f.diff !== "any" && route.difficulty !== f.diff) return false;
      if (f.date && route.date !== f.date) return false;
      if (f.stay !== "any" && route.nights !== f.stay) return false;

      if (g.price < f.minPrice || g.price > f.maxPrice) return false;
      if (f.minRating !== null && g.rating < f.minRating) return false;

      return true;
    });
  }

  function sortRoutes(list, sortKey){
    const copy = [...list];
    if (sortKey === "popular") copy.sort((a,b) => b.popular - a.popular);
    else if (sortKey === "priceAsc") copy.sort((a,b) => getGuideById(a.guideId).price - getGuideById(b.guideId).price);
    else if (sortKey === "priceDesc") copy.sort((a,b) => getGuideById(b.guideId).price - getGuideById(a.guideId).price);
    else if (sortKey === "ratingDesc") copy.sort((a,b) => getGuideById(b.guideId).rating - getGuideById(a.guideId).rating);
    else if (sortKey === "dateAsc") copy.sort((a,b) => (a.date > b.date ? 1 : -1));
    return copy;
  }

  function renderRoutes(){
    const listEl = $("#routes-list");
    const emptyEl = $("#routes-empty");
    const countEl = $("#routes-count");

    // update price UI
    updateDualUI($("#priceMin"), $("#priceMax"), $("#priceFill"), $("#priceMinOut"), $("#priceMaxOut"));

    const f = getRoutesFilters();
    const sortKey = $("#sort-routes").value;

    const filtered = filterRoutes(routes, f);
    const sorted = sortRoutes(filtered, sortKey);

    countEl.textContent = `Знайдено: ${sorted.length}`;

    if (sorted.length === 0){
      listEl.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = sorted.map(routeCard).join("");
  }

  function fillSelect(id, values){
    const sel = $(id);
    values.forEach(v => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      sel.appendChild(opt);
    });
  }

  function setupRoutesPriceRange(){
    const maxPrice = Math.max(...guides.map(g => g.price)) + 500;
    const roundedMax = Math.ceil(maxPrice / 100) * 100;

    $("#priceMin").min = "0"; $("#priceMin").max = String(roundedMax); $("#priceMin").step = "100"; $("#priceMin").value = "0";
    $("#priceMax").min = "0"; $("#priceMax").max = String(roundedMax); $("#priceMax").step = "100"; $("#priceMax").value = String(roundedMax);

    $("#priceMinOut").textContent = "0";
    $("#priceMaxOut").textContent = String(roundedMax);

    // set fill
    updateDualUI($("#priceMin"), $("#priceMax"), $("#priceFill"), $("#priceMinOut"), $("#priceMaxOut"));
  }

  function resetRoutesFilters(){
    $("#f-mountain").value = "any";
    $("#f-start").value = "any";
    $("#f-diff").value = "any";
    $("#f-date").value = "";
    $("#f-rating").value = "any";
    $("#sort-routes").value = "popular";
    $("#stay-any").checked = true;

    setupRoutesPriceRange();
  }

  // =========================
  // GUIDES FILTERS
  // =========================
  function getGuidesFilters(){
    const q = $("#g-search").value.trim().toLowerCase();
    const minRating = ($("#g-rating").value === "any") ? null : Number($("#g-rating").value);

    const { min: minPrice, max: maxPrice } = clampPair($("#gPriceMin"), $("#gPriceMax"));
    return { q, minRating, minPrice, maxPrice };
  }

  function filterGuides(list, f){
    return list.filter(g => {
      if (f.q && !g.name.toLowerCase().includes(f.q)) return false;
      if (f.minRating !== null && g.rating < f.minRating) return false;
      if (g.price < f.minPrice || g.price > f.maxPrice) return false;
      return true;
    });
  }

  function sortGuides(list, sortKey){
    const copy = [...list];
    if (sortKey === "ratingDesc") copy.sort((a,b) => b.rating - a.rating);
    else if (sortKey === "reviewsDesc") copy.sort((a,b) => b.reviews - a.reviews);
    else if (sortKey === "priceAsc") copy.sort((a,b) => a.price - b.price);
    else if (sortKey === "priceDesc") copy.sort((a,b) => b.price - a.price);
    else if (sortKey === "nameAsc") copy.sort((a,b) => a.name.localeCompare(b.name));
    return copy;
  }

  function renderGuides(){
    updateDualUI($("#gPriceMin"), $("#gPriceMax"), $("#gPriceFill"), $("#gPriceMinOut"), $("#gPriceMaxOut"));

    const listEl = $("#guides-list");
    const emptyEl = $("#guides-empty");
    const countEl = $("#guides-count");

    const f = getGuidesFilters();
    const sortKey = $("#sort-guides").value;

    const filtered = filterGuides(guides, f);
    const sorted = sortGuides(filtered, sortKey);

    countEl.textContent = `Знайдено: ${sorted.length}`;

    if (sorted.length === 0){
      listEl.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = sorted.map(guideCard).join("");
  }

  function setupGuidesPriceRange(){
    const maxPrice = Math.max(...guides.map(g => g.price)) + 500;
    const roundedMax = Math.ceil(maxPrice / 100) * 100;

    $("#gPriceMin").min = "0"; $("#gPriceMin").max = String(roundedMax); $("#gPriceMin").step = "100"; $("#gPriceMin").value = "0";
    $("#gPriceMax").min = "0"; $("#gPriceMax").max = String(roundedMax); $("#gPriceMax").step = "100"; $("#gPriceMax").value = String(roundedMax);

    $("#gPriceMinOut").textContent = "0";
    $("#gPriceMaxOut").textContent = String(roundedMax);

    updateDualUI($("#gPriceMin"), $("#gPriceMax"), $("#gPriceFill"), $("#gPriceMinOut"), $("#gPriceMaxOut"));
  }

  function resetGuidesFilters(){
    $("#g-search").value = "";
    $("#g-rating").value = "any";
    $("#sort-guides").value = "ratingDesc";
    setupGuidesPriceRange();
  }

  // =========================
  // INIT PAGES
  // =========================
  function initRoutesPage(){
    initTheme();

    const mountains = Array.from(new Set(routes.map(r => r.mountain))).sort();
    const starts = Array.from(new Set(routes.map(r => r.start))).sort();
    fillSelect("#f-mountain", mountains);
    fillSelect("#f-start", starts);

    setupRoutesPriceRange();

    $("#btn-apply").addEventListener("click", renderRoutes);
    $("#btn-reset").addEventListener("click", () => { resetRoutesFilters(); renderRoutes(); });

    ["#f-mountain","#f-start","#f-diff","#f-date","#f-rating","#sort-routes"].forEach(id => $(id).addEventListener("change", renderRoutes));
    document.querySelectorAll('input[name="stay"]').forEach(r => r.addEventListener("change", renderRoutes));

    $("#priceMin").addEventListener("input", renderRoutes);
    $("#priceMax").addEventListener("input", renderRoutes);

    renderRoutes();
  }

  function initGuidesPage(){
    initTheme();
    setupGuidesPriceRange();

    $("#g-apply").addEventListener("click", renderGuides);
    $("#g-reset").addEventListener("click", () => { resetGuidesFilters(); renderGuides(); });

    ["#g-search","#g-rating","#sort-guides"].forEach(id => {
      const el = $(id);
      el.addEventListener("input", renderGuides);
      el.addEventListener("change", renderGuides);
    });

    $("#gPriceMin").addEventListener("input", renderGuides);
    $("#gPriceMax").addEventListener("input", renderGuides);

    renderGuides();
  }

  return { initRoutesPage, initGuidesPage };
})();
