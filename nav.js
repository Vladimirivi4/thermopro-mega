// =========================================================================
// ЕДИНОЕ МЕНЮ ЭКОСИСТЕМЫ «КВОККА» С РАСКРЫВАЮЩИМСЯ СПИСКОМ МАНУАЛОВ
// =========================================================================
(function() {
  const projects = [
  { title: "📱 КВОККА Хаб (Пульт)", sub: "Все платы в Wi-Fi + иконка на экран", url: "hub.html", badge: "APP", color: "#f59e0b" },
    { title: "КВОККА ThermoPRO",   sub: "6-в-1: Автоклав, Коптильня, Бойлер", url: "index.html", badge: "ХИТ", color: "#10b981" },
    { title: "Симулятор ThermoPRO",sub: "Тест пульта 6-в-1 в браузере",       url: "demo.html",  badge: "DEMO", color: "#8b5cf6" },
    { title: "КВОККА Distill",     sub: "Ректификация, Потстилл, Затирание",  url: "distill.html", badge: "NEW", color: "#3b82f6" },
    { title: "Симулятор Distill",  sub: "Тест колонны в браузере",            url: "distill_demo.html", badge: "DEMO", color: "#2563eb" },
    { title: "КВОККА Node-8",      sub: "Умный дом: ESP-01S + I2C + Алиса",   url: "ESP01_premium.html", badge: "NEW", color: "#f59e0b" },
	{ title: "🌱 КВОККА Node-8 Climate", sub: "Теплица, аквариум, влажность SHT30", url: "node8_climate.html", badge: "AGRO", color: "#10b981" },
    { title: "Симулятор Node-8",   sub: "Тест пульта I2C в браузере",         url: "ThermoPRO_NODE8.html", badge: "DEMO", color: "#10b981" },
    {
      title: "📄 Мануалы и схемы",
      sub: "Распиновка, подключение, I2C",
      isGroup: true,
      children: [
        { title: "Мануал: ThermoPRO 6-в-1", sub: "Автоклав, коптильня, бойлер", url: "manual.html" },
        { title: "Мануал: Distill",         sub: "Колонна, датчики, PZEM-004T", url: "distill_manual.html" },
        { title: "Мануал: Node-8 (I2C)",    sub: "ESP-01S, PCF8574, Алиса",     url: "node8_manual.html" }
      ]
    },
    { title: "Калибровка датчиков",  sub: "Методика: лёд, кипяток и барометр", url: "calib.html", badge: "", color: "" },
	{ title: "🧮 Калькулятор выгоды", sub: "Расчёт комплекта и разгона куба", url: "calc.html", badge: "", color: "" },

    //{ title: "Фото сборки и тестов", sub: "Хронология живых запусков",         url: "gallery.html", badge: "", color: "" }
  ];

  const logoSvg = `<svg width="54" height="54" viewBox="0 0 72 72" fill="none" style="flex-shrink:0; filter:drop-shadow(0 0 8px rgba(251,191,36,0.35))"><path d="M24 9C31 4 41 4 48 9" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/><path d="M29 14C33.5 11.2 38.5 11.2 43 14" stroke="#34d399" stroke-width="3.5" stroke-linecap="round"/><circle cx="18" cy="24" r="8.5" fill="#ea580c"/><circle cx="54" cy="24" r="8.5" fill="#ea580c"/><circle cx="18" cy="24" r="4" fill="#fef08a"/><circle cx="54" cy="24" r="4" fill="#fef08a"/><ellipse cx="36" cy="43" rx="23.5" ry="20" fill="#fb923c"/><ellipse cx="36" cy="41" rx="20" ry="16" fill="#fbbf24" opacity="0.55"/><path d="M13 29H59" stroke="#1e293b" stroke-width="4.2"/><circle cx="28" cy="28" r="8" fill="#38bdf8" stroke="#1e293b" stroke-width="3.2"/><circle cx="44" cy="28" r="8" fill="#38bdf8" stroke="#1e293b" stroke-width="3.2"/><path d="M25 25L30 30" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M41 25L46 30" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="19.5" cy="47" r="5.2" fill="#f43f5e" opacity="0.85"/><circle cx="52.5" cy="47" r="5.2" fill="#f43f5e" opacity="0.85"/><circle cx="27" cy="41.5" r="3.2" fill="#1e293b"/><circle cx="45" cy="41.5" r="3.2" fill="#1e293b"/><circle cx="28" cy="40.5" r="1.2" fill="#fff"/><circle cx="46" cy="40.5" r="1.2" fill="#fff"/><ellipse cx="36" cy="46" rx="4" ry="2.5" fill="#1e293b"/><path d="M26 51.5C29 56.5 43 56.5 46 51.5" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/></svg>`;


  const css = `
    body { margin: 0; background: radial-gradient(circle at top right, #1b2434 0%, #111620 55%, #0d1118 100%); color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .app-shell { display: flex; min-height: 100vh; }
    .sidebar { width: 290px; background: #181f2c; border-right: 1px solid #2e384d; padding: 18px 14px; flex-shrink: 0; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; box-shadow: 4px 0 20px rgba(0,0,0,0.35); }
    .sb-logo { display: flex; align-items: center; gap: 12px; padding: 6px 4px 16px; border-bottom: 1px solid #2e384d; margin-bottom: 14px; }
    .sb-title { font-size: 23px; font-weight: 900; letter-spacing: 1px; color: #fff; line-height: 1.1; }
    .sb-logo span { display: block; font-size: 11.5px; color: #fbbf24; font-weight: 500; margin-top: 4px; }
    .nav-item { display: block; padding: 11px 12px; border-radius: 10px; text-decoration: none; color: #e2e8f0; margin-bottom: 6px; border: 1px solid transparent; transition: 0.15s; cursor: pointer; background: rgba(255,255,255,0.02); }
    .nav-item:hover { background: #232d40; border-color: #475569; }
    .nav-item.active { background: linear-gradient(90deg, rgba(59,130,246,0.24), rgba(16,185,129,0.12)); border-color: #3b82f6; color: #fff; }
    .nav-top { display: flex; justify-content: space-between; align-items: center; font-weight: bold; font-size: 14.5px; }
    .nav-sub { font-size: 11.5px; color: #94a3b8; margin-top: 3px; }
    .nav-badge { font-size: 10px; padding: 2px 7px; border-radius: 6px; color: #fff; font-weight: bold; }
    .sub-box { display: none; padding-left: 12px; margin-bottom: 6px; border-left: 2px solid #334155; margin-left: 10px; }
    .sub-box.open { display: block; }
    .sub-item { display: block; padding: 8px 10px; border-radius: 8px; text-decoration: none; color: #cbd5e1; margin-bottom: 4px; font-size: 13px; border: 1px solid transparent; }
    .sub-item:hover { background: #232d40; }
    .sub-item.active { background: rgba(16,185,129,0.2); border-color: #10b981; color: #fff; font-weight: bold; }
    .main-area { flex: 1; padding: 24px 28px; max-width: 1060px; margin: 0 auto; width: 100%; }
    .card, .hero { background: #181f2c !important; border-color: #2e384d !important; box-shadow: 0 4px 16px rgba(0,0,0,0.25); }
    .mob-bar { display: none; background: #181f2c; border-bottom: 1px solid #2e384d; padding: 10px 16px; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 50; }
    .mob-btn { background: #263145; color: #fff; border: 1px solid #475569; padding: 8px 12px; border-radius: 8px; font-weight: bold; font-size: 13px; cursor: pointer; }
    @media (max-width: 820px) {
      .app-shell { flex-direction: column; }
      .mob-bar { display: flex; }
      .sidebar { display: none; position: fixed; left: 0; top: 68px; width: 100%; height: calc(100vh - 68px); z-index: 49; }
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

  function initNav() {
    if (document.getElementById("sbMenu")) return;
    let oldContent = document.body.innerHTML;
    document.body.innerHTML = `
      <div class="mob-bar">
        <div style="display:flex;align-items:center;gap:8px;">${logoSvg}<b style="font-size:16px;letter-spacing:0.5px;">КВОККА</b></div>
        <button class="mob-btn" onclick="document.getElementById('sbMenu').classList.toggle('open')">☰ Все линейки</button>
      </div>
      <div class="app-shell">
        <aside class="sidebar" id="sbMenu">
          <div class="sb-logo">
            ${logoSvg}
            <div>
              <div class="sb-title">КВОККА</div>
              <span>«Делать надо своими руками!»</span>
            </div>
          </div>
    
		         ${linksHtml}
       <div style="margin-top:auto; padding-top:14px; border-top:1px solid #2e384d; font-size:12px; color:#94a3b8;">
         <div style="font-weight:bold; color:#fff; margin-bottom:6px;">📬 Связь и заказ ключей:</div>
         <div style="margin-bottom:4px;">✉️ <a href="mailto:vladimirivi061083@yandex.ru" style="color:#60a5fa; text-decoration:none;">vladimirivi061083@yandex.ru</a></div>
         <div>🌐 <a href="https://vladimirivi4.github.io/thermopro-mega/" style="color:#34d399; text-decoration:none;">Официальный сайт КВОККА</a></div>
       </div>
     

        </aside>
			
		     <main class="main-area">
       ${oldContent}
       <footer style="margin-top:36px; padding-top:16px; border-top:1px solid #2e384d; display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; font-size:12.5px; color:#94a3b8;">
         <div>© 2026 Экосистема <b>КВОККА</b> — Умная автоматика своими руками</div>
         <div>
           Почта: <a href="mailto:vladimirivi061083@yandex.ru" style="color:#60a5fa; text-decoration:none;">vladimirivi061083@yandex.ru</a> • 
           Сайт: <a href="https://vladimirivi4.github.io/thermopro-mega/" style="color:#34d399; text-decoration:none;">vladimirivi4.github.io/thermopro-mega</a>
         </div>
       </footer>
     </main>
	 
      </div>
	  <!-- Yandex.Metrika counter -->
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=116396126', 'ym');

    ym(116396126, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/116396126" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<!-- /Yandex.Metrika counter -->
    `;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNav);
  } else {
    initNav();
  }
})();
