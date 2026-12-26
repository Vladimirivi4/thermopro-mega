// =========================================================================
// ЕДИНОЕ МЕНЮ ПРОЕКТОВ THERMOPRO (РЕДАКТИРУЕТСЯ В ОДНОМ МЕСТЕ!)
// =========================================================================
(function() {
  const projects = [
    { title: "ThermoPRO MEGA 6-в-1", sub: "Автоклав, Коптильня, Инкубатор", url: "index.html", badge: "ХИТ", color: "#10b981" },
    { title: "ThermoPRO DISTILL",    sub: "Ректификация, Потстилл, Затирание", url: "distill.html", badge: "NEW", color: "#3b82f6" },
    { title: "Онлайн-симулятор - ThermoPRO MEGA",     sub: "Тест пульта прямо в браузере", url: "demo.html", badge: "DEMO", color: "#8b5cf6" },
	{ title: "Симулятор DISTILL", sub: "Тест ректификации в браузере", url: "distill_demo.html", badge: "DEMO", color: "#2563eb" },
	{ title: "Калибровка датчиков",  sub: "Методика: лёд, кипяток и барометр", url: "calib.html", badge: "", color: "" },
    { title: "Фото сборки и тестов", sub: "Хронология живых запусков", url: "gallery.html", badge: "", color: "" },
    { title: "Мануал и схемы (PDF)", sub: "Распиновка, подключение, А4", url: "manual.html", badge: "", color: "" },
    { title: "Умный Дом (MQTT)",     sub: "Гараж, теплица, Home Assistant", url: "#", badge: "СКОРО", color: "#f59e0b" }
  ];

  // Вставляем стили левой панели и мобильной кнопки
  const css = `
    body { margin: 0; background: #0d1015; color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .app-shell { display: flex; min-height: 100vh; }
    .sidebar { width: 270px; background: #13171f; border-right: 1px solid #262c36; padding: 18px 14px; flex-shrink: 0; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
    .sb-logo { font-size: 18px; font-weight: bold; color: #fff; padding-bottom: 14px; border-bottom: 1px solid #262c36; margin-bottom: 14px; }
    .sb-logo span { display: block; font-size: 11px; color: #f59e0b; font-weight: normal; font-style: italic; margin-top: 4px; }
    .nav-item { display: block; padding: 10px 12px; border-radius: 10px; text-decoration: none; color: #d1d5db; margin-bottom: 6px; border: 1px solid transparent; transition: 0.15s; }
    .nav-item:hover { background: #1c222d; border-color: #374151; }
    .nav-item.active { background: rgba(59,130,246,0.16); border-color: #3b82f6; color: #fff; }
    .nav-top { display: flex; justify-content: space-between; align-items: center; font-weight: bold; font-size: 14px; }
    .nav-sub { font-size: 11px; color: #9ca3af; margin-top: 3px; }
    .nav-badge { font-size: 10px; padding: 2px 6px; border-radius: 6px; color: #fff; font-weight: bold; }
    .main-area { flex: 1; padding: 20px; max-width: 960px; margin: 0 auto; width: 100%; }
    .mob-bar { display: none; background: #13171f; border-bottom: 1px solid #262c36; padding: 12px 16px; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 50; }
    .mob-btn { background: #262c36; color: #fff; border: 1px solid #374151; padding: 8px 12px; border-radius: 8px; font-weight: bold; font-size: 13px; cursor: pointer; }
    @media (max-width: 820px) {
      .app-shell { flex-direction: column; }
      .mob-bar { display: flex; }
      .sidebar { display: none; position: fixed; left: 0; top: 53px; width: 100%; height: calc(100vh - 53px); z-index: 49; }
      .sidebar.open { display: flex; }
      .main-area { padding: 14px; }
    }
  `;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // Определяем текущую страницу для подсветки активного пункта
  let curPage = window.location.pathname.split("/").pop() || "index.html";

  let linksHtml = projects.map(p => {
    let isAct = (curPage === p.url) ? "active" : "";
    let badgeHtml = p.badge ? `<span class="nav-badge" style="background:${p.color}">${p.badge}</span>` : "";
    return `<a href="${p.url}" class="nav-item ${isAct}">
      <div class="nav-top"><span>${p.title}</span>${badgeHtml}</div>
      <div class="nav-sub">${p.sub}</div>
    </a>`;
  }).join("");

  // Оборачиваем содержимое страницы в каркас с левым меню
  document.addEventListener("DOMContentLoaded", () => {
    let oldContent = document.body.innerHTML;
    document.body.innerHTML = `
      <div class="mob-bar">
        <b style="font-size:15px;">🧪 Проекты ThermoPRO</b>
        <button class="mob-btn" onclick="document.getElementById('sbMenu').classList.toggle('open')">☰ Все проекты</button>
      </div>
      <div class="app-shell">
        <aside class="sidebar" id="sbMenu">
          <div class="sb-logo">
            Экосистема ThermoPRO
            <span>«Делать надо своими руками!»</span>
          </div>
          ${linksHtml}
        </aside>
        <main class="main-area">${oldContent}</main>
      </div>
    `;
  });
})();
