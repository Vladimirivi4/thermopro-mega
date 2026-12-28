// =========================================================================
// ВИРТУАЛЬНЫЙ ЭМУЛЯТОР КОНТРОЛЛЕРА THERMOPRO DISTILL ДЛЯ GITHUB PAGES
// =========================================================================
(function() {
  let sim = {
    mode: 0, s: 0,
    t: [24.0, 23.5, 23.4, 23.3, 23.2, 23.0, 12.0, 14.0],
    baseT: 78.10, pm: 0, pb: 0, pp: 0, pw: 0,
    curSpd: 40, pzem: 1, v: 228.4, w: 0, kwh: 0.12,
    adc: 1023, sec: 0, err: ""
  };

  let cfg = {
    workW: 1800, workWp: 65, boostT: 76.0, stabM: 20, headsM: 45,
    headsP: 12, bodyP: 45, delta: 0.15, dec: 5, cubeStop: 98.5, waterT: 48.0
  };

  let simDb = {
    bmode: -1, dname: "ThermoDISTILL_DEMO", tsa: 45.0, lvl: 500, kp: 15, ki: 0.05, kd: 25,
    sens: [
      {rom: "28FF1001000000A1", cal: [0,0,100,100]},
      {rom: "28FF1002000000B2", cal: [0,0,100,100]},
      {rom: "28FF1003000000C3", cal: [0,0,100,100]},
      {rom: "28FF1004000000D4", cal: [0,0,100,100]},
      {rom: "28FF1005000000E5", cal: [0,0,100,100]},
      {rom: "28FF1006000000F6", cal: [0,0,100,100]},
      {rom: "28FF100700000017", cal: [0,0,100,100]},
      {rom: "28FF100800000028", cal: [0,0,100,100]}
    ],
    presets: [
      [
        {n:"Спирт 96.6% (Колонна 2 дюйма)", w:1800, wp:65, bst:76.0, stab:20, hm:45, hp:12, bp:45, dlt:0.15, dec:5, cst:98.5, wt:48.0},
        {n:"НДРФ 94% (Душистый спирт)", w:1600, wp:60, bst:76.0, stab:15, hm:30, hp:15, bp:55, dlt:0.25, dec:5, cst:97.5, wt:48.0},
        {n:"Быстрый дожим хвостов", w:2000, wp:75, bst:76.0, stab:10, hm:0, hp:10, bp:60, dlt:0.40, dec:10, cst:99.2, wt:50.0},
        {n:"Колонна 1.5 дюйма (1200 Вт)", w:1200, wp:45, bst:76.0, stab:20, hm:40, hp:10, bp:35, dlt:0.15, dec:5, cst:98.5, wt:48.0},
        {n:"Пользовательский рект.", w:1800, wp:65, bst:76.0, stab:15, hm:30, hp:12, bp:45, dlt:0.20, dec:5, cst:98.5, wt:48.0}
      ],
      [
        {n:"Сахарная брага (до 98.5°C)", w:3000, wp:100, bst:75.0, stab:0, hm:0, hp:0, bp:100, dlt:0, dec:0, cst:98.5, wt:45.0},
        {n:"Зерновая / Фруктовая (до 97°C)", w:2500, wp:85, bst:75.0, stab:0, hm:0, hp:0, bp:100, dlt:0, dec:0, cst:97.0, wt:45.0},
        {n:"Быстрый перегон на 3.5 кВт", w:3500, wp:100, bst:80.0, stab:0, hm:0, hp:0, bp:100, dlt:0, dec:0, cst:99.0, wt:45.0},
        {n:"Щадящий режим (1.8 кВт)", w:1800, wp:65, bst:70.0, stab:0, hm:0, hp:0, bp:100, dlt:0, dec:0, cst:98.0, wt:45.0},
        {n:"Свой режим Потстилл", w:2500, wp:85, bst:75.0, stab:0, hm:0, hp:0, bp:100, dlt:0, dec:0, cst:98.5, wt:45.0}
      ],
      [
        {n:"Белковая пауза (52.0°C)", w:1500, wp:60, bst:0, stab:20, hm:0, hp:0, bp:0, dlt:0, dec:0, cst:52.0, wt:0},
        {n:"Мальтозная пауза (62.0°C)", w:1500, wp:60, bst:0, stab:45, hm:0, hp:0, bp:0, dlt:0, dec:0, cst:62.0, wt:0},
        {n:"Осахаривание (72.0°C)", w:1500, wp:60, bst:0, stab:30, hm:0, hp:0, bp:0, dlt:0, dec:0, cst:72.0, wt:0},
        {n:"Мэш-аут (78.0°C)", w:1500, wp:60, bst:0, stab:10, hm:0, hp:0, bp:0, dlt:0, dec:0, cst:78.0, wt:0},
        {n:"Су-вид / Брожение (30.0°C)", w:1000, wp:40, bst:0, stab:120, hm:0, hp:0, bp:0, dlt:0, dec:0, cst:30.0, wt:0}
      ]
    ],
    lics: [
      {id:"TD-DEMO01-M1", ok:1},
      {id:"TD-DEMO01-M2", ok:1},
      {id:"TD-DEMO01-M3", ok:0}
    ]
  };

  let stopPause = 0;

  function stopSim() {
    sim.s = 0; sim.pm = 0; sim.pb = 0; sim.pp = 0; sim.pw = 0; sim.w = 0; sim.sec = 0; stopPause = 0;
  }

  // Ускоренная физика колонны и куба (1 сек реального времени = ускоренный этап)
  setInterval(() => {
    sim.v = +(226.0 + Math.random() * 4.5).toFixed(1);
    if (sim.s === 0 || sim.s >= 8) {
      if (sim.t[0] > 24.0) sim.t[0] = +(sim.t[0] - 0.5).toFixed(1);
      for (let i = 1; i <= 5; i++) if (sim.t[i] > 23.5) sim.t[i] = +(sim.t[i] - 0.4).toFixed(2);
      if (sim.t[7] > 14.0) sim.t[7] = +(sim.t[7] - 0.6).toFixed(1);
      return;
    }

    sim.kwh = +(sim.kwh + (sim.w / 36000)).toFixed(2);

    // Вода охлаждения при нагреве куба >= 65°C
    if (sim.mode !== 2 && sim.t[0] >= 65.0) {
      sim.pw = (cfg.waterT > 0) ? 55 : 100;
      let aimW = (cfg.waterT > 0) ? cfg.waterT : 35.0;
      sim.t[7] = +(sim.t[7] + (aimW - sim.t[7]) * 0.25).toFixed(1);
    } else {
      sim.pw = 0;
    }

    // Режим 2: Затирание солода
    if (sim.mode === 2) {
      if (sim.t[0] < cfg.cubeStop - 0.2) {
        sim.pm = cfg.workWp; sim.w = cfg.workW;
        sim.t[0] = +(sim.t[0] + 2.8).toFixed(1);
      } else {
        sim.pm = 22; sim.w = Math.round(cfg.workW * 0.35);
        sim.t[0] = +(cfg.cubeStop + (Math.random() * 0.2 - 0.1)).toFixed(1);
        sim.sec--;
        if (sim.sec <= 0) { stopSim(); sim.s = 8; }
      }
      return;
    }

    // Этап 1: Разгон куба двумя ТЭНами
    if (sim.s === 1) {
      sim.pm = cfg.workWp;
      if (cfg.boostT > 0 && sim.t[0] < cfg.boostT) {
        sim.pb = 100; sim.w = cfg.workW + 1500;
        sim.t[0] = +(sim.t[0] + 3.8).toFixed(1);
      } else {
        sim.pb = 0; sim.w = cfg.workW;
        if (sim.mode === 1) { sim.s = 5; }
        else { sim.s = 2; sim.sec = 10; }
      }
    }
    // Этап 2: Стабилизация колонны (Работа на себя)
    else if (sim.s === 2) {
      sim.pm = cfg.workWp; sim.pb = 0; sim.pp = 0; sim.w = cfg.workW;
      if (sim.t[0] < 81.5) sim.t[0] = +(sim.t[0] + 1.2).toFixed(1);
      for (let i = 1; i <= 3; i++) sim.t[i] = +(sim.t[i] + (78.12 - sim.t[i]) * 0.35).toFixed(2);
      sim.t[4] = +(sim.t[4] + (36.5 - sim.t[4]) * 0.3).toFixed(1);
      sim.t[5] = +(sim.t[5] + (26.0 - sim.t[5]) * 0.3).toFixed(1);
      sim.sec--;
      if (sim.sec <= 0) {
        sim.baseT = sim.t[1];
        if (cfg.headsM > 0) { sim.s = 3; sim.sec = 12; }
        else { sim.s = 5; }
      }
    }
    // Этап 3: Отбор голов
    else if (sim.s === 3) {
      sim.pm = cfg.workWp; sim.pp = cfg.headsP; sim.w = cfg.workW;
      sim.t[0] = +(sim.t[0] + 0.15).toFixed(1);
      sim.sec--;
      if (sim.sec <= 0) { sim.pp = 0; sim.s = 4; } // Ждём смены банки с головами!
    }
    // Этап 4: Пауза на смену тары
    else if (sim.s === 4) {
      sim.pm = cfg.workWp; sim.pp = 0; sim.w = cfg.workW;
    }
    // Этап 5: Отбор тела (Старт-Стоп + Декремент) или Потстилл
    else if (sim.s === 5) {
      sim.pm = cfg.workWp; sim.w = cfg.workW;
      if (sim.mode === 1) {
        sim.pp = 0;
        sim.t[0] = +(sim.t[0] + 1.4).toFixed(1);
        sim.t[4] = +(sim.t[4] + (42.0 - sim.t[4]) * 0.25).toFixed(1);
        if (sim.t[0] >= cfg.cubeStop) { stopSim(); sim.s = 8; }
      } else {
        sim.t[0] = +(sim.t[0] + 0.55).toFixed(1);
        if (sim.t[0] >= cfg.cubeStop) { stopSim(); sim.s = 8; return; }

        // Имитируем подход хвостов при подходе куба к 91°C и 95°C для демонстрации Старт-Стопа!
        if (stopPause > 0) {
          stopPause--;
          sim.pp = 0;
          sim.t[1] = +(sim.t[1] + (sim.baseT - sim.t[1]) * 0.4).toFixed(2);
        } else {
          if ((Math.abs(sim.t[0] - 91.0) < 0.4 || Math.abs(sim.t[0] - 95.0) < 0.4) && sim.curSpd > 10) {
            sim.t[1] = +(sim.baseT + cfg.delta + 0.04).toFixed(2);
          }
          if ((sim.t[1] - sim.baseT) >= cfg.delta) {
            sim.pp = 0;
            sim.curSpd = Math.max(5, sim.curSpd - cfg.dec);
            stopPause = 6;
          } else {
            sim.pp = sim.curSpd;
          }
        }
      }
    }
  }, 1000);

  // Перехватчик fetch() для работы симулятора в браузере
  window.fetch = function(url) {
    let u = new URL(url, window.location.origin);
    let p = u.pathname;
    let q = u.searchParams;

    if (p === "/getall") return Promise.resolve(new Response(JSON.stringify(simDb)));
    if (p === "/status") return Promise.resolve(new Response(JSON.stringify(sim)));
    if (p === "/getwifi") return Promise.resolve(new Response(JSON.stringify({dname:"ThermoDISTILL_DEMO", ssid:"Virtual_WiFi", pass:"********", ota:"12345678"})));
    if (p === "/scands") {
      let list = simDb.sens.map((s, i) => ({rom: s.rom, t: sim.t[i]}));
      return Promise.resolve(new Response(JSON.stringify(list)));
    }
    if (p === "/activate") {
      let d = parseInt(q.get("dev") || 0);
      simDb.lics[d].ok = 1;
      return Promise.resolve(new Response("OK"));
    }
    if (p === "/start") {
      sim.mode     = parseInt(q.get("mode") || 0);
      cfg.workW    = parseInt(q.get("w") || 1800);
      cfg.workWp   = parseInt(q.get("wp") || 65);
      cfg.boostT   = parseFloat(q.get("bst") || 76.0);
      cfg.cubeStop = parseFloat(q.get("cst") || 98.5);
      cfg.stabM    = parseInt(q.get("stab") || 20);
      cfg.headsM   = parseInt(q.get("hm") || 45);
      cfg.headsP   = parseInt(q.get("hp") || 12);
      cfg.bodyP    = parseInt(q.get("bp") || 45);
      cfg.delta    = parseFloat(q.get("dlt") || 0.15);
      cfg.dec      = parseInt(q.get("dec") || 5);
      cfg.waterT   = parseFloat(q.get("wt") || 48.0);

      sim.curSpd = cfg.bodyP;
      sim.t = [25.0, 24.0, 23.8, 23.6, 23.5, 23.0, 12.0, 14.0];
      if (sim.mode === 2) { sim.sec = 12; sim.s = 7; }
      else { sim.s = 1; }
      return Promise.resolve(new Response("STARTED"));
    }
    if (p === "/cmd") {
      let c = q.get("c");
      if (c === "next") {
        if (sim.s === 2) { sim.baseT = sim.t[1]; if (cfg.headsM > 0) { sim.s = 3; sim.sec = 12; } else sim.s = 5; }
        else if (sim.s === 3 || sim.s === 4) { sim.baseT = sim.t[1]; sim.s = 5; }
      } else if (c === "stop") {
        stopSim();
      }
      return Promise.resolve(new Response("OK"));
    }
    return Promise.resolve(new Response("OK"));
  };
})();
// =========================================================================
// ВСТРОЕННЫЙ ЭНЕРГОМОНИТОР (РАСЧЁТ КВТ·Ч И СТОИМОСТИ ПОГОНА В СИМУЛЯТОРЕ)
// =========================================================================
window.addEventListener("load", () => {
  setTimeout(() => {
    // Находим карточку с показаниями PZEM или верхний блок пульта
    let targetEl = document.querySelector(".card") || document.body;
    if (!targetEl) return;

    let emBox = document.createElement("div");
    emBox.style.cssText = "background:#111620; border:1px solid #10b981; border-radius:10px; padding:10px 12px; margin-top:10px; font-size:13px; color:#f8fafc;";
    emBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <span style="color:#94a3b8;">⚡ Энергомонитор погона:</span>
          <b id="simKwh" style="color:#38bdf8; font-size:15px; margin-left:4px;">0.000 кВт·ч</b>
          <span style="color:#94a3b8; margin:0 4px;">•</span>
          <b id="simCost" style="color:#34d399; font-size:15px;">0.00 ₽</b>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:11px; color:#94a3b8;">Тариф (₽):</span>
          <input type="number" id="simTariff" value="5.40" step="0.1" style="width:65px; padding:4px 6px; border-radius:6px; border:1px solid #475569; background:#181f2c; color:#fff; font-weight:bold; font-size:12px;">
          <button onclick="window._simKwhVal=0" style="padding:4px 8px; border-radius:6px; border:1px solid #475569; background:#263145; color:#fff; font-size:11px; cursor:pointer;">Сброс</button>
        </div>
      </div>
      <div style="font-size:11px; color:#94a3b8; margin-top:5px;">
        💡 <i>В демо-режиме счётчик идёт с ускорением ×60 (1 сек = 1 мин работы), чтобы сразу оценить затраты.</i>
      </div>
    `;
    targetEl.appendChild(emBox);

    window._simKwhVal = 1.420; // Начальное значение для наглядности

    setInterval(() => {
      // Берём текущую мощность из текста элемента PZEM на странице, если он есть
      let pzemEl = document.getElementById("pzemW") || document.querySelector("[id*='pzem'], [id*='watt']");
      let watts = 2000;
      if (pzemEl) {
        let m = pzemEl.innerText.match(/(\d+)/);
        if (m) watts = parseInt(m[1]);
      }
      // Ускорение x60: за 1 сек прибавляем расход за 1 минуту (watts / 1000 / 60)
      if (watts > 0) {
        window._simKwhVal += (watts / 1000.0) / 60.0;
      }
      let tariff = parseFloat(document.getElementById("simTariff").value) || 5.40;
      let cost = window._simKwhVal * tariff;

      document.getElementById("simKwh").innerText = window._simKwhVal.toFixed(3) + " кВт·ч";
      document.getElementById("simCost").innerText = cost.toFixed(2) + " ₽";
    }, 1000);
  }, 400);
});
