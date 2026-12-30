let sysData = null;
let curMode = 0; // 0=Ректификация, 1=Потстилл, 2=Затирание
let scannedRoms = [];
let histCube = [], histLow = [];

const roleLabels = [
  "1. Куб (Бак)",
  "2. Низ царги (Контроль)",
  "3. Середина царги",
  "4. Верх / Узел отбора",
  "5. Дефлегматор",
  "6. ТСА (Безопасность)",
  "7. Вода Вход",
  "8. Вода Выход (Экономия)"
];

const stateNames = [
  "ОЖИДАНИЕ ЗАПУСКА",
  "🚀 РАЗГОН КУБА (ДВА ТЭНА)",
  "⏳ СТАБИЛИЗАЦИЯ КОЛОННЫ (НА СЕБЯ)",
  "🧪 ОТБОР ГОЛОВ (ШИМ)",
  "🔔 ПАУЗА: СМЕНИТЕ ТАРУ / ПРОВЕРЬТЕ УРОВЕНЬ",
  "💎 ОТБОР ТЕЛА (СТАРТ-СТОП + ДЕКРЕМЕНТ)",
  "🔥 ДОЖИМ ХВОСТОВ",
  "🌾 УДЕРЖАНИЕ ТЕМПЕРАТУРНОЙ ПАУЗЫ",
  "✅ ПРОЦЕСС ЗАВЕРШЁН!",
  "🚨 АВАРИЙНАЯ ОСТАНОВКА"
];

window.onload = () => {
  loadAllData();
};

function loadAllData() {
  fetch("/getall?_=" + Date.now())
    .then(r => r.text())
    .then(txt => {
      let cleanTxt = txt.replace(/\uFFFD/g, "");
      let d = JSON.parse(cleanTxt);
      sysData = d;

      let hdr = document.getElementById("devNameHdr");
      if (hdr) hdr.innerText = "🐾 " + (d.dname || "КВОККА Distill");
      let eTsa = document.getElementById("cfgTsa");
      if (eTsa) eTsa.value = d.tsa || 45;
      let eLvl = document.getElementById("cfgLvl");
      if (eLvl) eLvl.value = d.lvl || 500;
      let eTrf = document.getElementById("inTariff");
      if (eTrf && d.tariff !== undefined) eTrf.value = d.tariff;

      let startTab = 0;
      if (d.bmode !== undefined && d.bmode >= 0) {
        startTab = d.bmode;
        for (let i = 0; i < 3; i++) {
          let tb = document.getElementById("tab" + i);
          if (tb) tb.style.display = (i === d.bmode) ? "block" : "none";
        }
        let tabsEl = document.querySelector(".tabs");
        if (tabsEl) tabsEl.style.gridTemplateColumns = "1fr 1fr";
      }

      switchTab(startTab);
      try { renderSensorCards(); } catch(e) {}
      try { renderRolesSetup(); } catch(e) {}
      try { updateLicPanel(); } catch(e) {}

      if (!window._pollStarted) {
        window._pollStarted = true;
        loadWifi();
        pollStatus();
        setInterval(pollStatus, 1000);
      }
    })
    .catch((err) => {
      console.log("Retry getall:", err);
      setTimeout(loadAllData, 800);
    });
}



function switchTab(t) {
  for (let i = 0; i < 4; i++) {
    document.getElementById("tab" + i).className = (i === t) ? "tab act" : "tab";
  }

  if (t === 3) {
    document.getElementById("viewMain").style.display = "none";
    document.getElementById("viewSetup").style.display = "block";
    renderRolesSetup();
    scanBus(false);
    if (!scanTimer) scanTimer = setInterval(() => scanBus(true), 1500);
  } else {
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    curMode = t;
    document.getElementById("viewSetup").style.display = "none";
    document.getElementById("viewMain").style.display = "block";

    document.getElementById("grpBoost").style.display = (t === 2) ? "none" : "block";
    document.getElementById("grpRect").style.display  = (t === 0) ? "block" : "none";
    document.getElementById("grpWater").style.display = (t === 2) ? "none" : "block";
    document.getElementById("grpMash").style.display  = (t === 2) ? "block" : "none";

    rebuildSlots(0);
    updateLicPanel();
  }
}


function rebuildSlots(selIdx) {
  if (!sysData) return;
  let sel = document.getElementById("slotSel");
  sel.innerHTML = "";
  sysData.presets[curMode].forEach((p, idx) => {
    let opt = document.createElement("option");
    opt.value = idx;
    opt.text = (idx + 1) + ". " + p.n;
    sel.appendChild(opt);
  });
  sel.value = selIdx;
  loadSlot();
}

function loadSlot() {
  if (!sysData) return;
  let s = parseInt(document.getElementById("slotSel").value);
  let p = sysData.presets[curMode][s];
  document.getElementById("slotName").value = p.n;
  document.getElementById("inW").value    = p.w;
  document.getElementById("inWp").value   = p.wp;
  document.getElementById("inBst").value  = p.bst;
  document.getElementById("inCst").value  = p.cst;
  document.getElementById("inStab").value = p.stab;
  document.getElementById("inHm").value   = p.hm;
  document.getElementById("inHp").value   = p.hp;
  document.getElementById("inBp").value   = p.bp;
  document.getElementById("inDlt").value  = p.dlt;
  document.getElementById("inDec").value  = p.dec;
  document.getElementById("inWt").value   = p.wt;
  document.getElementById("inMashT").value = p.cst;
  document.getElementById("inMashM").value = p.stab;
}

function buildParamsQuery() {
  let q = "mode=" + curMode +
          "&w=" + document.getElementById("inW").value +
          "&wp=" + document.getElementById("inWp").value;
  if (curMode === 2) {
    q += "&cst=" + document.getElementById("inMashT").value +
         "&stab=" + document.getElementById("inMashM").value +
         "&bst=0&hm=0&hp=0&bp=0&dlt=0&dec=0&wt=0";
  } else {
    q += "&bst=" + document.getElementById("inBst").value +
         "&cst=" + document.getElementById("inCst").value +
         "&stab=" + document.getElementById("inStab").value +
         "&hm=" + document.getElementById("inHm").value +
         "&hp=" + document.getElementById("inHp").value +
         "&bp=" + document.getElementById("inBp").value +
         "&dlt=" + document.getElementById("inDlt").value +
         "&dec=" + document.getElementById("inDec").value +
         "&wt=" + document.getElementById("inWt").value;
  }
  return q;
}

function saveSlot() {
  let s = document.getElementById("slotSel").value;
  let nm = encodeURIComponent(document.getElementById("slotName").value);
  let q = buildParamsQuery() + "&slot=" + s + "&name=" + nm;
  fetch("/savepreset?" + q).then(() => { loadAllData(); alert("Пресет сохранён!"); });
}

function startProcess() {
  histCube = []; histLow = [];
  fetch("/start?" + buildParamsQuery()).then(r => {
    if (!r.ok) alert("Процесс уже запущен или модуль отключён!");
  });
}

function sendCmd(c) {
  fetch("/cmd?c=" + c);
}

// =========================================================================
// ПРИВЯЗАТОР 8 ДАТЧИКОВ И ДВУХТОЧЕЧНАЯ КАЛИБРОВКА
// =========================================================================
function renderSensorCards() {
  if (!sysData) return;
  let box = document.getElementById("sensorCards");
  box.innerHTML = "";
  let anyBound = false;
  sysData.sens.forEach((s, i) => {
    if (s.rom && s.rom.length === 16) {
      anyBound = true;
      box.innerHTML += `<div class="s-box"><div class="s-lbl">${roleLabels[i]}</div><div class="s-val" id="tVal_${i}">--.-°</div></div>`;
    }
  });
  if (!anyBound) {
    box.innerHTML = `<div style="grid-column:span 3; text-align:center; font-size:12px; color:#f59e0b; padding:8px;">Датчики не привязаны! Откройте вкладку «🌡️ Датчики / Wi-Fi»</div>`;
  }
}

let scanTimer = null;


// Считываем, какие ROM уже выбраны в 8 выпадающих списках прямо сейчас
function getUsedRomsMap() {
  let map = {};
  for (let i = 0; i < 8; i++) {
    let el = document.getElementById("selRom_" + i);
    let val = el ? el.value : (sysData && sysData.sens[i] ? sysData.sens[i].rom : "");
    if (val && val.length === 16) map[val] = i;
  }
  return map;
}

function onRoleChange(changedIdx) {
  let used = getUsedRomsMap();
  // Перестраиваем списки остальных 7 ролей, скрывая уже занятые адреса
  for (let i = 0; i < 8; i++) {
    let sel = document.getElementById("selRom_" + i);
    if (!sel) continue;
    let curVal = sel.value;
    let opts = `<option value="">-- Не используется --</option>`;
    if (curVal && !scannedRoms.some(x => x.rom === curVal)) {
      opts += `<option value="${curVal}" selected>Сохранён: ${curVal}</option>`;
    }
    scannedRoms.forEach((item, idx) => {
      // Показываем датчик, если он выбран в ЭТОМ слоте или вообще нигде не занят
      if (item.rom === curVal || used[item.rom] === undefined) {
        let s = (curVal === item.rom) ? "selected" : "";
        opts += `<option value="${item.rom}" ${s}>#${idx+1} (${item.t.toFixed(1)}°C) — ${item.rom}</option>`;
      }
    });
    sel.innerHTML = opts;
    sel.value = curVal;
  }
  scanBus(true); // Сразу обновляем плашки "📌 Занят" в верхнем списке
}

function scanBus(isAuto) {
  if (!isAuto) {
    document.getElementById("scanList").innerText = "⏳ Сканирование шины 1-Wire...";
  }
  fetch("/scands").then(r => r.json()).then(list => {
    let countChanged = (scannedRoms.length !== list.length);
    scannedRoms = list;

    if (list.length === 0) {
      document.getElementById("scanList").innerText = "❌ Датчики на шине IO13 не найдены (проверьте 4.7 кОм к 3.3В)";
    } else {
      let used = getUsedRomsMap();
      let minT = Math.min(...list.map(x => x.t));
      let html = "✅ Живой мониторинг шины (" + list.length + " шт.) — погрейте любой датчик рукой:<br>";
      list.forEach((item, idx) => {
        let isWarm = (list.length > 1) ? ((item.t - minT) >= 1.5) : (item.t >= 32.0);
        let roleIdx = used[item.rom];
        let isUsed = (roleIdx !== undefined);

        let bg = isWarm ? "rgba(16,185,129,0.2)" : (isUsed ? "rgba(59,130,246,0.15)" : "#11141a");
        let brd = isWarm ? "#10b981" : (isUsed ? "#3b82f6" : "#262c36");
        let badge = isUsed ? `<span style="color:#60a5fa; font-size:11px; margin-left:6px;">📌 ${roleLabels[roleIdx]}</span>` : "";

        html += `<div style="margin-top:4px; padding:5px 8px; background:${bg}; border:1px solid ${brd}; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
          <span><b>#${idx+1}</b> [${item.rom}]${badge}</span>
          <b style="color:${isWarm ? '#10b981' : '#fff'};">${item.t.toFixed(2)} °C ${isWarm ? '🔥 В РУКЕ!' : ''}</b>
        </div>`;
      });
      document.getElementById("scanList").innerHTML = html;
    }

    if (!isAuto || countChanged) renderRolesSetup();
  });
}

function renderRolesSetup() {
  if (!sysData) return;
  let box = document.getElementById("rolesBox");
  box.innerHTML = "";
  let used = getUsedRomsMap();

  sysData.sens.forEach((s, i) => {
    let opts = `<option value="">-- Не используется --</option>`;
    if (s.rom && !scannedRoms.some(x => x.rom === s.rom)) {
      opts += `<option value="${s.rom}" selected>Сохранён: ${s.rom}</option>`;
    }
    scannedRoms.forEach((item, idx) => {
      if (item.rom === s.rom || used[item.rom] === undefined) {
        let sel = (s.rom === item.rom) ? "selected" : "";
        opts += `<option value="${item.rom}" ${sel}>#${idx+1} (${item.t.toFixed(1)}°C) — ${item.rom}</option>`;
      }
    });

        box.innerHTML += `
      <div class="bind-item">
        <div style="font-weight:bold; font-size:12px; color:#93c5fd; margin-bottom:4px;">${roleLabels[i]}</div>
        <select id="selRom_${i}" onchange="onRoleChange(${i})">${opts}</select>
        <div style="display:flex; justify-content:space-between; font-size:10px; color:#9ca3af; margin-top:6px;">
          <span>Т1 (Лёд): <a href="javascript:void(0)" onclick="grabSensCal(${i},1)" style="color:#10b981; font-weight:bold;">📥 Взять</a></span>
          <span>Т2 (Кипяток): <a href="javascript:void(0)" onclick="grabSensCal(${i},2)" style="color:#f59e0b; font-weight:bold;">📥 Взять</a></span>
        </div>
        <div class="cal-grid">
          <input type="number" step="0.1" id="c${i}_rl" value="${s.cal[0]}" title="Т1 Датчик">
          <input type="number" step="0.1" id="c${i}_fl" value="${s.cal[1]}" title="Т1 Эталон">
          <input type="number" step="0.1" id="c${i}_rh" value="${s.cal[2]}" title="Т2 Датчик">
          <input type="number" step="0.1" id="c${i}_fh" value="${s.cal[3]}" title="Т2 Эталон">
        </div>
      </div>`;

  });
}

function grabSensCal(idx, pt) {
  let rom = document.getElementById("selRom_" + idx).value;
  if (!rom) { alert("Сначала выберите датчик в списке выше!"); return; }
  let found = scannedRoms.find(x => x.rom === rom);
  if (!found) { alert("Датчик не найден на шине (нажмите «Сканировать шину»)"); return; }
  let targetId = "c" + idx + (pt === 1 ? "_rl" : "_rh");
  document.getElementById(targetId).value = found.t.toFixed(1);
}



function saveSensors() {
  let q = "tsa=" + document.getElementById("cfgTsa").value +
          "&lvl=" + document.getElementById("cfgLvl").value;
  for (let i = 0; i < 8; i++) {
    q += "&r" + i + "=" + document.getElementById("selRom_" + i).value +
         "&c" + i + "_rl=" + document.getElementById("c" + i + "_rl").value +
         "&c" + i + "_fl=" + document.getElementById("c" + i + "_fl").value +
         "&c" + i + "_rh=" + document.getElementById("c" + i + "_rh").value +
         "&c" + i + "_fh=" + document.getElementById("c" + i + "_fh").value;
  }
  fetch("/savesens?" + q).then(() => { loadAllData(); alert("Привязка датчиков и калибровка сохранены!"); });
}

// =========================================================================
// ТЕЛЕМЕТРИЯ, ГРАФИК, ЛИЦЕНЗИИ И WI-FI
// =========================================================================
function fmtTime(sec) {
  let m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}


 function pollStatus() {
  fetch("/status").then(r => r.json()).then(d => {
    // Обновляем шапку PZEM-004T и строку энергомонитора
    let ph = document.getElementById("pzemHdr");
    if (d.pzem === 1) {
      ph.innerText = `${d.w} Вт | ${d.v} В | Всего: ${d.kwh} кВт·ч`;
      ph.style.color = "#10b981";
    } else {
      ph.innerText = "PZEM: нет связи (режим %)";
      ph.style.color = "#9ca3af";
    }

    let em = document.getElementById("emLine");
    if (em && d.skwh !== undefined) {
      em.innerText = `⚡ Погон: ${Number(d.skwh).toFixed(3)} кВт·ч • ${Number(d.cost).toFixed(2)} ₽`;
    }


    // Обновляем карточки активных датчиков
    d.t.forEach((val, i) => {
      let el = document.getElementById("tVal_" + i);
      if (el) el.innerText = (val > -50) ? (val.toFixed(i === 1 ? 2 : 1) + "°") : "ОБРЫВ!";
    });

    // Индикаторы выходов
    let oM = document.getElementById("outMain");
    oM.innerText = "ТЭН: " + d.pm + "%";
    oM.className = (d.pm > 0) ? "out-pill out-on" : "out-pill";

    let oB = document.getElementById("outBoost");
    oB.innerText = (d.pb > 0) ? "Разгон: ВКЛ" : "Разгон: ВЫКЛ";
    oB.className = (d.pb > 0) ? "out-pill out-on" : "out-pill";

    let oP = document.getElementById("outProd");
    oP.innerText = "Отбор: " + d.pp + "%";
    oP.className = (d.pp > 0) ? "out-pill out-on" : "out-pill";

    let oW = document.getElementById("outWater");
    oW.innerText = "Вода: " + d.pw + "%";
oW.className = (d.pw > 0) ? "out-pill out-on" : "out-pill";
// Статус процесса и кнопки управления
let sb = document.getElementById("statBox");
let run = (d.s > 0 && d.s < 8);
document.getElementById("btnRun").style.display  = run ? "none" : "block";
document.getElementById("btnStop").style.display = run ? "block" : "none";
document.getElementById("btnNext").style.display = (d.s === 2 || d.s === 3 || d.s === 4) ? "block" : "none";
if (d.s === 9) {
sb.className = "stat-bar stat-err";
sb.innerText = "🚨 " + (d.err || "АВАРИЯ!");
} else if (d.s === 8) {
sb.className = "stat-bar stat-ok";
sb.innerText = stateNames[8];
} else {
sb.className = "stat-bar";
let tStr = (d.sec > 0) ? (" [" + fmtTime(d.sec) + "]") : "";
let bStr = (d.s === 5 && d.baseT > 10) ? (" | Опора: " + d.baseT.toFixed(2) + "° (Скор: " + d.curSpd + "%)") : "";
sb.innerText = (stateNames[d.s] || "РАБОТА") + tStr + bStr;
}
// График Куба и Низа царги
if (run && d.t[0] > -50) {
histCube.push(d.t[0]);
histLow.push(d.t[1] > -50 ? d.t[1] : d.t[0]);
if (histCube.length > 90) { histCube.shift(); histLow.shift(); }
drawGraph();
}
}).catch(() => {});
}
function drawGraph() {
let c = document.getElementById("chart");
let ctx = c.getContext("2d");
ctx.clearRect(0, 0, c.width, c.height);
if (histCube.length < 2) return;
ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2; ctx.beginPath();
histCube.forEach((v, i) => {
let x = i * (c.width / 90), y = c.height - ((v - 20) / 85) * c.height;
i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
});
ctx.stroke();
ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2; ctx.beginPath();
histLow.forEach((v, i) => {
let x = i * (c.width / 90), y = c.height - ((v - 20) / 85) * c.height;
i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
});
ctx.stroke();
}
function updateLicPanel() {
if (!sysData || !sysData.lics) return;
let lic = sysData.lics[curMode];
document.getElementById("licPanel").style.display = (lic.ok === 1) ? "none" : "block";
document.getElementById("licReqId").innerText = lic.id;
}
function activateMod() {
let k = document.getElementById("licKeyIn").value.trim();
fetch("/activate?dev=" + curMode + "&key=" + k).then(r => {
if (r.ok) { alert("Модуль активирован на 100% мощности!"); loadAllData(); }
else alert("Неверный ключ активации!");
});
}
function loadWifi() {
fetch("/getwifi").then(r => r.json()).then(w => {
document.getElementById("wDname").value = w.dname || "";
document.getElementById("wSsid").value  = w.ssid || "";
document.getElementById("wPass").value  = w.pass || "";
document.getElementById("wOta").value   = w.ota || "";
}).catch(() => {});
}
function saveWifi() {
let q = "dn=" + encodeURIComponent(document.getElementById("wDname").value) +
"&s=" + encodeURIComponent(document.getElementById("wSsid").value) +
"&p=" + encodeURIComponent(document.getElementById("wPass").value) +
"&o=" + encodeURIComponent(document.getElementById("wOta").value);
fetch("/savewifi?" + q).then(() => alert("Настройки Wi-Fi сохранены, контроллер перезагружается..."));
}
function saveTariff() {
  let t = document.getElementById("inTariff").value || 5.4;
  fetch("/savecfg?trf=" + encodeURIComponent(t)).then(() => {
    if (sysData) sysData.tariff = parseFloat(t);
    alert("Тариф сохранён: " + t + " ₽/кВт·ч");
  });
}

// Генерация иконки КВОККА и манифеста для рабочего стола смартфона
(function initAppIcon() {
  const svg = `<svg xmlns="http://w3.org" viewBox="0 0 72 72"><rect width="72" height="72" rx="16" fill="#181f2c"/><path d="M24 9C31 4 41 4 48 9" stroke="#10b981" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M29 14C33.5 11.2 38.5 11.2 43 14" stroke="#34d399" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="18" cy="24" r="8.5" fill="#ea580c"/><circle cx="54" cy="24" r="8.5" fill="#ea580c"/><ellipse cx="36" cy="43" rx="23.5" ry="20" fill="#fb923c"/><path d="M13 29H59" stroke="#1e293b" stroke-width="4.2"/><circle cx="28" cy="28" r="8" fill="#38bdf8" stroke="#1e293b" stroke-width="3.2"/><circle cx="44" cy="28" r="8" fill="#38bdf8" stroke="#1e293b" stroke-width="3.2"/><circle cx="19.5" cy="47" r="5.2" fill="#f43f5e"/><circle cx="52.5" cy="47" r="5.2" fill="#f43f5e"/><circle cx="27" cy="41.5" r="3.2" fill="#1e293b"/><circle cx="45" cy="41.5" r="3.2" fill="#1e293b"/><ellipse cx="36" cy="46" rx="4" ry="2.5" fill="#1e293b"/><path d="M26 51.5C29 56.5 43 56.5 46 51.5" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`;
  const iconUrl = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  let ic = document.getElementById("pwaIcon");
  if (ic) ic.href = iconUrl;

  const man = {
    name: "КВОККА Distill",
    short_name: "КВОККА",
    start_url: window.location.origin + "/",
    display: "standalone",
    background_color: "#111620",
    theme_color: "#181f2c",
    icons: [{ src: iconUrl, sizes: "192x192", type: "image/svg+xml" }]
  };
  let mf = document.getElementById("pwaManifest");
  if (mf) mf.href = "data:application/manifest+json;charset=utf-8," + encodeURIComponent(JSON.stringify(man));
})();

function installToHome() {
  alert("Чтобы поставить пульт на рабочий стол:\n\n• Android (Chrome / Яндекс): нажмите ⋮ (три точки вверху справа) → «Добавить на гл. экран».\n• iPhone (Safari): нажмите «Поделиться» (квадрат со стрелкой) → «На экран Домой».");
}
