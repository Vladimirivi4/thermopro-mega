// =========================================================================
// ЕДИНОЕ МЕНЮ ПРОЕКТОВ THERMOPRO С РАСКРЫВАЮЩИМСЯ СПИСКОМ МАНУАЛОВ
// =========================================================================
(function() {
  // Чтобы временно скрыть любой пункт — поставьте // в начале строки!
  const projects = [
    { title: "ThermoPRO MEGA 6-в-1", sub: "Автоклав, Коптильня, Инкубатор", url: "index.html", badge: "ХИТ", color: "#10b981" },
    { title: "Симулятор MEGA",       sub: "Тест пульта 6-в-1 в браузере", url: "demo.html", badge: "DEMO", color: "#8b5cf6" },
    { title: "ThermoPRO DISTILL",    sub: "Ректификация, Потстилл, Затирание", url: "distill2.html", badge: "NEW", color: "#3b82f6" },
    { title: "Симулятор DISTILL",    sub: "Тест колонны в браузере", url: "distill_demo.html", badge: "DEMO", color: "#2563eb" },
    {
      title: "📄 Мануалы и схемы",
      sub: "Распиновка, подключение, PDF",
      isGroup: true,
      children: [
        { title: "Мануал: MEGA 6-в-1", sub: "Автоклав, коптильня, бойлер", url: "manual.html" },
        { title: "Мануал: DISTILL",    sub: "Колонна, датчики, PZEM-004T", url: "distill_manual.html" }
		{ title: "Мануал: NODE-8 (I2C)", sub: "ESP-01S, PCF8574 (0x20/0x21)", url: "node8_manual.html" }

      ]
    },
    { title: "Калибровка датчиков",  sub: "Методика: лёд, кипяток и барометр", url: "calib.html", badge: "", color: "" },
   // { title: "Фото сборки и тестов", sub: "Хронология живых запусков", url: "gallery.html", badge: "", color: "" }
   { title: "ESP-01 PREMIUM",   sub: "Умный дом, I2C, 8 реле и MQTT", url: "ESP01_premium.html",   badge: "NEW",  color: "#f59e0b" },
	{ title: "Симулятор NODE-8", sub: "Тест пульта I2C в браузере",   url: "ThermoPRO_NODE8.html", badge: "DEMO", color: "#10b981" },
  ];
	
  const css = `
    body { margin: 0; background: #0d1015; color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .app-shell { display: flex; min-height: 100vh; }
    .sidebar { width: 275px; background: #13171f; border-right: 1px solid #262c36; padding: 18px 14px; flex-shrink: 0; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
    .sb-logo { font-size: 18px; font-weight: bold; color: #fff; padding-bottom: 14px; border-bottom: 1px solid #262c36; margin-bottom: 14px; }
    .sb-logo span { display: block; font-size: 11px; color: #f59e0b; font-weight: normal; font-style: italic; margin-top: 4px; }
    .nav-item { display: block; padding: 10px 12px; border-radius: 10px; text-decoration: none; color: #d1d5db; margin-bottom: 6px; border: 1px solid transparent; transition: 0.15s; cursor: pointer; }
    .nav-item:hover { background: #1c222d; border-color: #374151; }
    .nav-item.active { background: rgba(59,130,246,0.16); border-color: #3b82f6; color: #fff; }
    .nav-top { display: flex; justify-content: space-between; align-items: center; font-weight: bold; font-size: 14px; }
    .nav-sub { font-size: 11px; color: #9ca3af; margin-top: 3px; }
    .nav-badge { font-size: 10px; padding: 2px 6px; border-radius: 6px; color: #fff; font-weight: bold; }
    .sub-box { display: none; padding-left: 12px; margin-bottom: 6px; border-left: 2px solid #262c36; margin-left: 10px; }
    .sub-box.open { display: block; }
    .sub-item { display: block; padding: 8px 10px; border-radius: 8px; text-decoration: none; color: #cbd5e1; margin-bottom: 4px; font-size: 13px; border: 1px solid transparent; }
    .sub-item:hover { background: #1c222d; }
    .sub-item.active { background: rgba(16,185,129,0.16); border-color: #10b981; color: #fff; font-weight: bold; }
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
    @media print {
      .sidebar, .mob-bar { display: none !important; }
      .main-area { padding: 0 !important; max-width: 100% !important; }
    }
  `;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  let curPage = window.location.pathname.split("/").pop() || "index.html";

  let linksHtml = projects.map((p, idx) => {
    if (p.isGroup) {
      let hasActiveChild = p.children.some(c => c.url === curPage);
      let childHtml = p.children.map(c => {
        let cAct = (curPage === c.url) ? "active" : "";
        return `<a href="${c.url}" class="sub-item ${cAct}">
          <div>${c.title}</div>
          <div style="font-size:10px; color:#9ca3af;">${c.sub}</div>
        </a>`;
      }).join("");

      return `
        <div class="nav-item ${hasActiveChild ? 'active' : ''}" onclick="document.getElementById('subGrp_${idx}').classList.toggle('open')">
          <div class="nav-top"><span>${p.title}</span><span style="font-size:11px; color:#9ca3af;">▼</span></div>
          <div class="nav-sub">${p.sub}</div>
        </div>
        <div id="subGrp_${idx}" class="sub-box ${hasActiveChild ? 'open' : ''}">${childHtml}</div>
      `;
    }

    let isAct = (curPage === p.url) ? "active" : "";
    let badgeHtml = p.badge ? `<span class="nav-badge" style="background:${p.color}">${p.badge}</span>` : "";
    return `<a href="${p.url}" class="nav-item ${isAct}">
      <div class="nav-top"><span>${p.title}</span>${badgeHtml}</div>
      <div class="nav-sub">${p.sub}</div>
    </a>`;
  }).join("");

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
