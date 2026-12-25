// =========================================================================
// ВИРТУАЛЬНЫЙ ЭМУЛЯТОР КОНТРОЛЛЕРА THERMOPRO MEGA 6-В-1 (v4.2)
// =========================================================================
(function() {
  let sim = {
    s: 0, dev: 0, t: 24.5, st: 120, pt: 22.0, stp: 0,
    sec: 0, pm: 0, ps: 0, smk: 0, fan: 0, step: 0, err: "",
    autoMode: 0, autoJar: 0, boostT: 0, holdEn: 0, holdT: 65,
    smkMode: 0, stages: [], esCycle: 1, esTotal: 5, esPhase: 0,
    thermoLogic: 0, boilerBoil: false, maxP: 100
  };

  let simDb = {
    res: 0, bmode: -1, dname: "ThermoPRO_DEMO", cam: 1, prb: 2, r: 330000, purge: 10, hb: 5.0, ht: 0.5,
    c1: [0.0, 0.0, 100.0, 100.0],
    c2: [0.0, 0.0, 100.0, 100.0],
    pids: [
      {kp:4.5, ki:0.01, kd:10, m:35},
      {kp:20, ki:0.05, kd:45, m:85},
      {kp:15, ki:0.02, kd:20, m:60},
      {kp:18, ki:0.04, kd:35, m:80}
    ],
    presets: [
      [
        {n:"Тушёнка (Пар 120°C)", f1:0, f2:0, t:120, m:40, p:0, kp:4.5, ki:0.01, kd:10, maxP:35, bst:95},
        {n:"Тушёнка (Вода 120°C)", f1:1, f2:0, t:120, m:40, p:0, kp:10, ki:0.03, kd:15, maxP:80, bst:110},
        {n:"Реторт-пакеты (Пар 115°C)", f1:0, f2:1, t:115, m:35, p:0, kp:4.5, ki:0.01, kd:10, maxP:35, bst:95},
        {n:"Рыбные консервы (Пар 112°C)", f1:0, f2:0, t:112, m:45, p:0, kp:4.5, ki:0.01, kd:10, maxP:35, bst:0},
        {n:"Компоты / Овощи (Пар 100°C)", f1:0, f2:0, t:100, m:15, p:0, kp:4.5, ki:0.01, kd:10, maxP:35, bst:0}
      ],
      [
        {n:"Буженина (Щуп 70°C)", f1:1, f2:65, t:160, m:90, p:70, kp:20, ki:0.05, kd:45, maxP:85, bst:0},
        {n:"Курица гриль (Щуп 74°C)", f1:0, f2:60, t:190, m:60, p:74, kp:20, ki:0.05, kd:45, maxP:85, bst:0},
        {n:"Выпечка / Хлеб (200°C)", f1:0, f2:60, t:200, m:40, p:0, kp:20, ki:0.05, kd:45, maxP:85, bst:0},
        {n:"Томление мяса (110°C)", f1:1, f2:65, t:110, m:180, p:85, kp:20, ki:0.05, kd:45, maxP:85, bst:0},
        {n:"Пользовательский (180°C)", f1:0, f2:60, t:180, m:30, p:0, kp:20, ki:0.05, kd:45, maxP:85, bst:0}
      ],
      [
        {n:"Яблоки / Груши (55°C)", f1:0, f2:0, t:55, m:480, p:0, kp:15, ki:0.02, kd:20, maxP:60, bst:0},
        {n:"Мясные джерки (65°C)", f1:0, f2:0, t:65, m:360, p:0, kp:15, ki:0.02, kd:20, maxP:60, bst:0},
        {n:"Травы и зелень (40°C)", f1:0, f2:0, t:40, m:240, p:0, kp:15, ki:0.02, kd:20, maxP:60, bst:0},
        {n:"Пастила фруктовая (50°C)", f1:0, f2:0, t:50, m:600, p:0, kp:15, ki:0.02, kd:20, maxP:60, bst:0},
        {n:"Грибы лесные (50°C)", f1:0, f2:0, t:50, m:420, p:0, kp:15, ki:0.02, kd:20, maxP:60, bst:0}
      ],
      [
        {n:"Колбаса варёно-копчёная", f1:0, f2:0, t:80, m:60, p:70, kp:18, ki:0.04, kd:35, maxP:80, bst:0, smk:[{t:40,m:1,f:1,s:0,p:0},{t:60,m:1,f:1,s:0,p:0},{t:75,m:1,f:0,s:1,p:0},{t:80,m:1,f:0,s:0,p:80}]},
        {n:"Грудинка / Рулька с паром", f1:0, f2:0, t:82, m:90, p:72, kp:18, ki:0.04, kd:35, maxP:80, bst:0, smk:[{t:45,m:1,f:1,s:0,p:0},{t:65,m:1,f:1,s:0,p:0},{t:85,m:1,f:0,s:1,p:0},{t:82,m:1,f:0,s:0,p:90}]},
        {n:"Рыба горячего копчения", f1:0, f2:0, t:80, m:35, p:65, kp:18, ki:0.04, kd:35, maxP:80, bst:0, smk:[{t:35,m:1,f:1,s:0,p:0},{t:55,m:1,f:1,s:0,p:0},{t:80,m:1,f:0,s:1,p:0},{t:0,m:0,f:0,s:0,p:0}]},
        {n:"Холодное копчение (26°C)", f1:0, f2:0, t:26, m:480, p:0, kp:18, ki:0.04, kd:35, maxP:80, bst:0, smk:[{t:0,m:0,f:0,s:0,p:0},{t:25,m:1,f:1,s:0,p:0},{t:26,m:2,f:0,s:1,p:0},{t:0,m:0,f:0,s:0,p:0}]},
        {n:"Свой рецепт коптильни", f1:0, f2:0, t:80, m:40, p:68, kp:18, ki:0.04, kd:35, maxP:80, bst:0, smk:[{t:40,m:1,f:1,s:0,p:0},{t:60,m:1,f:1,s:0,p:0},{t:75,m:1,f:0,s:1,p:0},{t:80,m:1,f:0,s:0,p:70}]}
      ],
      [
        {n:"Термопот (Кипячение → 85°C)", f1:1, f2:0, t:85, m:0, p:0, kp:10, ki:0.03, kd:15, maxP:100, bst:0},
        {n:"Комфорт (60°C)", f1:0, f2:0, t:60, m:0, p:0, kp:10, ki:0.03, kd:15, maxP:100, bst:0},
        {n:"Максимум (75°C)", f1:0, f2:0, t:75, m:0, p:0, kp:10, ki:0.03, kd:15, maxP:100, bst:0},
        {n:"Антилегионелла (80°C)", f1:0, f2:0, t:80, m:0, p:0, kp:10, ki:0.03, kd:15, maxP:100, bst:0},
        {n:"Летний душ (42°C)", f1:0, f2:0, t:42, m:0, p:0, kp:10, ki:0.03, kd:15, maxP:100, bst:0}
      ],
      [
        {n:"Инкубатор куриный (37.8°C)", f1:2, f2:0, t:37.8, m:0, p:0, kp:15, ki:0.05, kd:25, maxP:50, bst:0},
        {n:"Инкубатор перепелиный (37.6°C)", f1:2, f2:0, t:37.6, m:0, p:0, kp:15, ki:0.05, kd:25, maxP:50, bst:0},
        {n:"Расстойка теста (32.0°C)", f1:0, f2:0, t:32.0, m:0, p:0, kp:15, ki:0.05, kd:25, maxP:50, bst:0},
        {n:"Охлаждение / Вытяжка (25.0°C)", f1:1, f2:0, t:25.0, m:0, p:0, kp:15, ki:0.05, kd:25, maxP:50, bst:0},
        {n:"Погреб антизамерзание (5.0°C)", f1:0, f2:0, t:5.0, m:0, p:0, kp:15, ki:0.05, kd:25, maxP:50, bst:0}
      ]
    ],
    lics: [
      {id:"TP-DEMO01-M1", ok:1}, {id:"TP-DEMO01-M2", ok:1}, {id:"TP-DEMO01-M3", ok:1},
      {id:"TP-DEMO01-M4", ok:1}, {id:"TP-DEMO01-M5", ok:1}, {id:"TP-DEMO01-M6", ok:0}
    ]
  };

  function stopSim() {
    sim.s = 0; sim.pm = 0; sim.ps = 0; sim.smk = 0; sim.fan = 0; sim.sec = 0; sim.boilerBoil = false; sim.boostT = 0;
  }

  setInterval(() => {
    if (sim.s === 0 || sim.s >= 9) {
      if (sim.t > 24.5) sim.t = +(sim.t - 0.4).toFixed(1);
      if (sim.pt > 22.0) sim.pt = +(sim.pt - 0.2).toFixed(1);
      return;
    }

    // Контроль разгонного ТЭНа IO2 в Автоклаве
    if (sim.dev === 0 && (sim.s === 1 || sim.s === 4)) {
      if (sim.boostT > 0 && sim.t < sim.boostT) {
        sim.ps = 100;
      } else {
        sim.ps = 0;
        sim.boostT = 0;
      }
    }

    let aimT = sim.boilerBoil ? 98.0 : sim.st;
    if (sim.pm > 0 || (sim.dev === 0 && sim.ps > 0)) {
      let totalP = Math.min(130, sim.pm + (sim.dev === 0 ? sim.ps * 0.6 : 0));
      let diff = aimT - sim.t;
      let stepT = (diff > 5) ? (totalP / 100) * 4.2 : diff * 0.28;
      sim.t = +(sim.t + Math.max(0.05, stepT)).toFixed(1);
    } else if (sim.s !== 8) {
      sim.t = +(sim.t - (sim.fan ? 0.4 : 0.15)).toFixed(1);
    }

    if (sim.t > sim.pt) sim.pt = +(sim.pt + (sim.t - sim.pt) * 0.06).toFixed(1);

    if (sim.s === 1) {
      sim.pm = sim.maxP;
      if (sim.t >= 100.0) { sim.s = 2; sim.sec = 8; sim.ps = 0; sim.boostT = 0; }
    } else if (sim.s === 2) {
      sim.pm = Math.min(sim.maxP, 35);
      sim.sec--;
      if (sim.sec <= 0) { sim.s = 3; sim.pm = 25; }
    } else if (sim.s === 3) {
      sim.pm = 25;
    } else if (sim.s === 4) {
      sim.pm = sim.maxP;
      if (sim.t >= sim.st - 0.3) {
        sim.s = 5; sim.ps = (sim.dev === 3 && sim.smkMode === 0) ? sim.ps : 0; sim.boostT = 0;
        sim.sec = (sim.dev === 3 && sim.smkMode === 0) ? sim.stages[sim.step].m * 12 : 20;
      }
    } else if (sim.s === 5) {
      if (sim.dev === 3 && sim.smkMode === 1) {
        sim.pm = (sim.st > 0 && sim.t < sim.st) ? 40 : 0;
        sim.sec--;
        if (sim.sec <= 0) {
          if (sim.esPhase === 0) { sim.esPhase = 1; sim.sec = 8; sim.smk = 0; sim.ps = 100; }
          else if (sim.esPhase === 1) {
            if (sim.esCycle < sim.esTotal) { sim.esCycle++; sim.esPhase = 0; sim.sec = 8; sim.smk = 1; sim.ps = 0; }
            else { sim.esPhase = 2; sim.sec = 5; sim.smk = 0; sim.ps = 0; sim.fan = 1; }
          } else { stopSim(); sim.s = 9; }
        }
      } else {
        sim.pm = Math.min(sim.maxP, 22);
        sim.sec--;
        if (sim.stp > 0 && sim.pt >= sim.stp) sim.sec = 0;
        if (sim.sec <= 0) {
          if (sim.dev === 0) { sim.s = 8; sim.pm = 0; }
          else if (sim.dev === 1 && sim.holdEn) { sim.s = 6; sim.st = sim.holdT; }
          else if (sim.dev === 3 && sim.smkMode === 0) {
            sim.step++;
            while (sim.step < 4 && sim.stages[sim.step].m == 0) sim.step++;
            if (sim.step >= 4) { stopSim(); sim.s = 9; }
            else {
              let st = sim.stages[sim.step];
              sim.st = st.t; sim.fan = st.f; sim.smk = st.s; sim.ps = st.p; sim.s = 4;
            }
          } else { stopSim(); sim.s = 9; }
        }
      }
    } else if (sim.s === 6) {
      sim.pm = (sim.t < sim.st) ? 18 : 0;
    } else if (sim.s === 7) {
      if (sim.dev === 4 && sim.boilerBoil) {
        if (sim.t < 98.0) { sim.pm = 100; }
        else { sim.boilerBoil = false; sim.pm = 0; }
      } else if (sim.dev === 5 && sim.thermoLogic == 2) {
        let err = sim.st - sim.t;
        sim.pm = (err > 0) ? Math.min(sim.maxP, Math.round(err * 15 + 12)) : 0;
        sim.fan = (sim.t >= sim.st + 0.5) ? 1 : 0;
      } else {
        let isCool = (sim.dev === 5 && sim.thermoLogic == 1);
        if (!isCool) { if (sim.t < sim.st - 1.0) sim.pm = 100; else if (sim.t >= sim.st) sim.pm = 0; }
        else { if (sim.t > sim.st + 1.0) { sim.pm = 100; sim.fan = 1; } else if (sim.t <= sim.st) { sim.pm = 0; sim.fan = 0; } }
      }
    } else if (sim.s === 8) {
      sim.pm = 0;
      sim.t = +(sim.t - 2.5).toFixed(1);
      let safeT = (sim.autoJar == 1) ? 45.0 : 85.0;
      if (sim.t <= safeT) { stopSim(); sim.s = 9; }
    }
  }, 1000);

  window.fetch = function(url) {
    let u = new URL(url, window.location.origin);
    let p = u.pathname;
    let q = u.searchParams;

    if (p === "/getall") return Promise.resolve(new Response(JSON.stringify(simDb)));
    if (p === "/status") return Promise.resolve(new Response(JSON.stringify(sim)));
    if (p === "/getwifi") return Promise.resolve(new Response(JSON.stringify({dname:"ThermoPRO_DEMO", ip:"Онлайн-симулятор", conn:1, ssid:"Virtual_WiFi", pass:"********", ota:"12345678"})));
    if (p === "/scanwifi") return Promise.resolve(new Response(JSON.stringify([{s:"Home_WiFi_5G",r:-48},{s:"Workshop_ESP",r:-62}])));
    if (p === "/scands") return Promise.resolve(new Response(JSON.stringify([{rom:"28FF641E821604A1",t:24.5},{rom:"28FF192B711603C8",t:22.1}])));

    if (p === "/activate") {
      let d = parseInt(q.get("dev") || 0);
      simDb.lics[d].ok = 1;
      return Promise.resolve(new Response("OK", {status: 200}));
    }

    if (p === "/start") {
sim.dev = parseInt(q.get("dev") || 0);
sim.stp = parseFloat(q.get("prb") || 0);
sim.maxP = parseInt(q.get("maxP") || 80);
sim.t = 25.0; sim.pt = 22.0; sim.err = "";
if (sim.dev === 0) {
sim.autoMode = parseInt(q.get("f1") || 0);
sim.autoJar  = parseInt(q.get("f2") || 0);
sim.st       = parseFloat(q.get("t1") || 120);
sim.boostT   = parseFloat(q.get("bst") || 0);
sim.ps       = (sim.boostT > 0 && sim.t < sim.boostT) ? 100 : 0;
sim.s        = (sim.autoMode === 0) ? 1 : 4;
} else if (sim.dev === 1) {
sim.st = parseFloat(q.get("t1") || 160);
sim.holdEn = parseInt(q.get("f1") || 0);
sim.holdT  = parseFloat(q.get("f2") || 65);
sim.s = 4;
} else if (sim.dev === 2) {
sim.st = parseFloat(q.get("t1") || 55); sim.fan = 1; sim.s = 4;
} else if (sim.dev === 3) {
sim.smkMode = parseInt(q.get("smode") || 0);
if (sim.smkMode === 0) {
sim.stages = [
{t:parseFloat(q.get("st1")), m:parseInt(q.get("sm1")), f:parseInt(q.get("sf1")), s:0, p:0},
{t:parseFloat(q.get("st2")), m:parseInt(q.get("sm2")), f:parseInt(q.get("sf2")), s:0, p:0},
{t:parseFloat(q.get("st3")), m:parseInt(q.get("sm3")), f:0, s:parseInt(q.get("ss3")), p:0},
{t:parseFloat(q.get("st4")), m:parseInt(q.get("sm4")), f:0, s:0, p:parseInt(q.get("sp4"))}
];
sim.step = 0;
while (sim.step < 4 && sim.stages[sim.step].m == 0) sim.step++;
let st = sim.stages[sim.step];
sim.st = st.t; sim.fan = st.f; sim.smk = st.s; sim.ps = st.p; sim.s = 4;
} else {
sim.st = parseFloat(q.get("est") || 0);
sim.esTotal = parseInt(q.get("esc") || 3);
sim.esCycle = 1; sim.esPhase = 0; sim.sec = 8; sim.smk = 1; sim.s = 5;
}
} else if (sim.dev === 4) {
sim.st = parseFloat(q.get("t1") || 85);
sim.boilerBoil = (parseInt(q.get("f1") || 0) === 1);
sim.s = 7;
} else if (sim.dev === 5) {
sim.st = parseFloat(q.get("t1") || 37.8);
sim.thermoLogic = parseInt(q.get("f1") || 0);
sim.s = 7;
}
return Promise.resolve(new Response("STARTED", {status: 200}));
}
if (p === "/cmd") {
let c = q.get("c");
if (c === "valve" && sim.s === 3) sim.s = 4;
if (c === "stop") stopSim();
return Promise.resolve(new Response("OK"));
}
return Promise.resolve(new Response("OK"));
};
})();