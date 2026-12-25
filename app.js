const devNames = ["АВТОКЛАВ","ДУХОВОЙ ШКАФ","СУШИЛЬНЫЙ ШКАФ","КОПТИЛЬНЯ","БОЙЛЕР","ТЕРМОСТАТ"];
const stNames  = ["ОЖИДАНИЕ","РАЗГОН 100°C","ПРОДУВКА ПАРОМ","ЗАКРОЙТЕ КРАН!","НАГРЕВ","РАБОТА / ТАЙМЕР","ПОДОГРЕВ (HOLD)","УДЕРЖАНИЕ (ГИСТ.)","ОСТЫВАНИЕ","ГОТОВО!","ОШИБКА!"];

let curDev = 0;
let sysData = null;
let histT = [];
let histP = [];
let lastState = 0;
let isRunning = false;
let firstSyncDone = false;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    let AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

document.addEventListener("click", initAudio);
document.addEventListener("touchstart", initAudio);

function playTone(freq, dur) {
  try {
    initAudio();
    if (!audioCtx) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.5;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur / 1000.0);
  } catch(e) {}
}

function testBeep() {
  playTone(1800, 200);
  setTimeout(function(){ playTone(2400, 300); }, 250);
}

function updateLicUI() {
  if (!sysData || !sysData.lics) return;
  for (let i = 0; i < 6; i++) {
    let b = document.getElementById("licBadge" + i);
    if (b && sysData.lics[i]) {
      let ok = sysData.lics[i].ok == 1;
      b.innerText = ok ? "PRO" : "ДЕМО 15%";
      b.style.background = ok ? "#10b981" : "#374151";
    }
  }
  let curLic = sysData.lics[curDev];
  if (!curLic) return;
  document.getElementById("licReqId").innerText = curLic.id;
  document.getElementById("licInput").value = "";
  if (curLic.ok == 1) {
    document.getElementById("licStatusTxt").innerText = "✅ МОДУЛЬ АКТИВИРОВАН (ПОЛНАЯ МОЩНОСТЬ 100%)";
    document.getElementById("licStatusTxt").style.color = "#10b981";
    document.getElementById("licForm").style.display = "none";
  } else {
    document.getElementById("licStatusTxt").innerText = "⚠️ ДЕМО-РЕЖИМ (МОЩНОСТЬ ОГРАНИЧЕНА 15%)";
    document.getElementById("licStatusTxt").style.color = "#f59e0b";
    document.getElementById("licForm").style.display = "grid";
  }
}

function sendActivate() {
  let k = document.getElementById("licInput").value.trim().toUpperCase();
  if (k.length != 8) { alert("Ключ должен содержать ровно 8 символов!"); return; }
  fetch("/activate?dev=" + curDev + "&key=" + encodeURIComponent(k)).then(r => {
    if (r.ok) {
      alert("Поздравляем! Режим успешно активирован на полную мощность!");
      loadAllData();
    } else {
      alert("Неверный ключ активации! Проверьте код устройства.");
    }
  });
}

function hideAllViews() {
  document.getElementById("viewHub").style.display = "none";
  document.getElementById("viewSensors").style.display = "none";
  document.getElementById("viewWifi").style.display = "none";
  document.getElementById("viewWork").style.display = "none";
}

function goHub() {
  if (isRunning) {
    alert("Идёт процесс готовки! Сначала нажмите «ОСТАНОВИТЬ ПРОЦЕСС».");
    return;
  }
  hideAllViews();
  document.getElementById("viewHub").style.display = "block";
}

function openDev(d) {
	let elBoil = document.getElementById("uiBoiler");
if (elBoil) elBoil.style.display = (d == 4) ? "block" : "none";

let elRes = document.getElementById("cfgResumeBlock");
if (elRes) elRes.style.display = (d >= 4) ? "block" : "none";

  if (isRunning && d !== curDev) return;
  hideAllViews();
  curDev = d;
  document.getElementById("viewWork").style.display = "block";
  document.getElementById("devTitle").innerText = devNames[d];
  switchSubTab(0);
  document.getElementById("inPrbStop").value = 0;
  document.getElementById("uiBoiler").style.display = (d == 4) ? "block" : "none";
  document.getElementById("uiAuto").style.display      = (d == 0) ? "block" : "none";
  document.getElementById("uiOven").style.display      = (d == 1) ? "block" : "none";
  document.getElementById("uiThermo").style.display    = (d == 5) ? "block" : "none";
  document.getElementById("uiStdTime").style.display   = (d == 0 || d == 1 || d == 2) ? "grid" : "none";
  document.getElementById("uiProbeStop").style.display = (d == 1 || d == 3) ? "block" : "none";
  document.getElementById("uiOnlyTemp").style.display  = (d == 4 || d == 5) ? "block" : "none";
  document.getElementById("uiSmoker").style.display    = (d == 3) ? "block" : "none";
  document.getElementById("cfgResumeBlock").style.display = (d >= 4) ? "block" : "none";

  document.getElementById("cfgPidBlock").style.display   = (d <= 3) ? "block" : "none";
  document.getElementById("cfgPurgeBlock").style.display = (d == 0) ? "block" : "none";
  document.getElementById("cfgHystBlock").style.display  = (d >= 4) ? "block" : "none";

  fillConfigFields();
  rebuildSlots(0);
  updateLicUI();
}

function openSensors() {
  hideAllViews();
  document.getElementById("viewSensors").style.display = "block";
}

function openWifi() {
  hideAllViews();
  document.getElementById("viewWifi").style.display = "block";
  fetch("/getwifi").then(r => r.json()).then(d => {
    let dnEl = document.getElementById("wfDevName");
    if (dnEl) dnEl.value = d.dname || "ThermoPRO";
    document.getElementById("wfIp").innerText   = d.ip;
    document.getElementById("wfStat").innerText = d.conn ? "Подключено к роутеру" : "Точка доступа ThermoPRO";
    document.getElementById("wfSsid").value     = d.ssid;
    document.getElementById("wfPass").value     = d.pass;
    document.getElementById("wfOta").value      = d.ota;
  });
}

function scanWifi() {
  document.getElementById("wfStat").innerText = "Сканирование эфира (3 сек)...";
  fetch("/scanwifi").then(r => r.json()).then(list => {
    let sel = document.getElementById("scanList");
    sel.innerHTML = "";
    list.forEach(item => {
      let opt = document.createElement("option");
      opt.value = item.s;
      opt.text  = item.s + " (" + item.r + " dBm)";
      sel.appendChild(opt);
    });
    document.getElementById("scanBox").style.display = "block";
    document.getElementById("wfStat").innerText = "Найдено сетей: " + list.length;
    if (list.length > 0) pickSsid();
  });
}

function pickSsid() {
  document.getElementById("wfSsid").value = document.getElementById("scanList").value;
}

function saveWifi() {
  let dnEl = document.getElementById("wfDevName");
  let q = "dn=" + encodeURIComponent(dnEl ? dnEl.value : "ThermoPRO") +
          "&s=" + encodeURIComponent(document.getElementById("wfSsid").value) +
          "&p=" + encodeURIComponent(document.getElementById("wfPass").value) +
          "&o=" + encodeURIComponent(document.getElementById("wfOta").value);
  fetch("/savewifi?" + q).then(() => alert("Настройки сохранены! Плата перезагружается..."));
}

function switchSubTab(t) {
  document.getElementById("subControl").style.display  = (t == 0) ? "block" : "none";
  document.getElementById("subSettings").style.display = (t == 1) ? "block" : "none";
  document.getElementById("navControl").className  = (t == 0) ? "nav-btn act-tab" : "nav-btn";
  document.getElementById("navSettings").className = (t == 1) ? "nav-btn act-tab" : "nav-btn";
  if (t == 1) loadSlot(); // <--- Подтягиваем ПИД и мощность именно выбранного сейчас пресета!
  
}

function fillConfigFields() {
  if (!sysData) return;
  if (document.getElementById("cfgResume")) document.getElementById("cfgResume").value = sysData.res || 0;

  document.getElementById("sCamType").value   = sysData.cam;
  document.getElementById("sProbeType").value = sysData.prb;
  document.getElementById("sNtcR").value      = sysData.r;
  if (sysData.c1 && document.getElementById("c1_rl")) {
  document.getElementById("c1_rl").value = sysData.c1[0];
  document.getElementById("c1_fl").value = sysData.c1[1];
  document.getElementById("c1_rh").value = sysData.c1[2];
  document.getElementById("c1_fh").value = sysData.c1[3];
}
if (sysData.c2 && document.getElementById("c2_rl")) {
  document.getElementById("c2_rl").value = sysData.c2[0];
  document.getElementById("c2_fl").value = sysData.c2[1];
  document.getElementById("c2_rh").value = sysData.c2[2];
  document.getElementById("c2_fh").value = sysData.c2[3];
}

  if (curDev <= 3) {
    let p = sysData.pids[curDev];
    document.getElementById("cfgKp").value   = p.kp;
    document.getElementById("cfgKi").value   = p.ki;
    document.getElementById("cfgKd").value   = p.kd;
    document.getElementById("cfgMaxP").value = p.m;
    if (curDev == 0) document.getElementById("cfgPurge").value = sysData.purge;
  } else {
    document.getElementById("cfgHyst").value = (curDev == 4) ? sysData.hb : sysData.ht;
  }
}

function rebuildSlots(keepIdx) {
  if (!sysData || !sysData.presets) return;
  let sel = document.getElementById("slotSel");
  sel.innerHTML = "";
  let list = sysData.presets[curDev];
  list.forEach((item, i) => {
    let opt = document.createElement("option");
    opt.value = i;
    opt.text = (i + 1) + ". " + item.n;
    sel.appendChild(opt);
  });
  sel.value = keepIdx;
  loadSlot();
}

function loadSlot() {
  if (!sysData || !sysData.presets) return;
  let idx = parseInt(document.getElementById("slotSel").value || 0);
  let p = sysData.presets[curDev][idx];
  document.getElementById("slotName").value  = p.n;
  document.getElementById("inPrbStop").value = p.p;

  if (curDev == 0) {
    document.getElementById("aMode").value = p.f1;
    document.getElementById("aJar").value  = p.f2;
    document.getElementById("inT1").value  = p.t;
    document.getElementById("inM1").value  = p.m;
	if (document.getElementById("aBoostT")) document.getElementById("aBoostT").value = p.bst || 0;

  } else if (curDev == 1) {
    document.getElementById("inT1").value    = p.t;
    document.getElementById("inM1").value    = p.m;
    document.getElementById("oHoldEn").value = p.f1;
    document.getElementById("oHoldT").value  = p.f2;
  } else if (curDev == 2) {
    document.getElementById("inT1").value = p.t;
    document.getElementById("inM1").value = p.m;
  } else if (curDev == 3) {
    let s = p.smk;
    document.getElementById("sT1").value = s[0].t; document.getElementById("sM1").value = s[0].m; document.getElementById("sF1").value = s[0].f;
    document.getElementById("sT2").value = s[1].t; document.getElementById("sM2").value = s[1].m; document.getElementById("sF2").value = s[1].f;
    document.getElementById("sT3").value = s[2].t; document.getElementById("sM3").value = s[2].m; document.getElementById("sS3").value = s[2].s;
    document.getElementById("sT4").value = s[3].t; document.getElementById("sM4").value = s[3].m; document.getElementById("sP4").value = s[3].p;
  } else if (curDev == 4) {
    document.getElementById("inTOnly").value = p.t;
	document.getElementById("bLogic").value = p.f1;
  } else if (curDev == 5) {
    document.getElementById("inTOnly").value = p.t;
    document.getElementById("tLogic").value  = p.f1;
  }

  if (curDev <= 3 && p.kp !== undefined) {
    document.getElementById("cfgKp").value   = p.kp;
    document.getElementById("cfgKi").value   = p.ki;
    document.getElementById("cfgKd").value   = p.kd;
    document.getElementById("cfgMaxP").value = p.maxP;
  }
    if ((curDev <= 3 || curDev == 5) && p.kp !== undefined) {
    document.getElementById("cfgKp").value   = p.kp;
    document.getElementById("cfgKi").value   = p.ki;
    document.getElementById("cfgKd").value   = p.kd;
    document.getElementById("cfgMaxP").value = p.maxP;
  }
  updateThermoUI();
  checkWarn();

}

function checkWarn() {
let j = document.getElementById("aJar").value;
document.getElementById("retortWarn").style.display = (curDev == 0 && j == "3") ? "block" : "none";
}
function toggleSmkMode() {
  let m = document.getElementById("smkType").value;
  document.getElementById("smkClassicBox").style.display = (m == "0") ? "block" : "none";
  document.getElementById("smkElectroBox").style.display = (m == "1") ? "block" : "none";
}

function updateThermoUI() {
  if (curDev != 5) return;
  let isPid = (document.getElementById("tLogic").value == "2");
  document.getElementById("cfgPidBlock").style.display  = isPid ? "block" : "none";
  document.getElementById("cfgHystBlock").style.display = isPid ? "none" : "block";
}

function scanDS() {
  document.getElementById("dsFoundInfo").innerText = "Сканирование шины (1 сек)...";
  fetch("/scands").then(r => r.json()).then(list => {
    document.getElementById("dsFoundInfo").innerText = "Обнаружено датчиков DS18B20: " + list.length + " шт. (Погрейте нужный рукой и нажмите снова)";
    let cSel = document.getElementById("sCamRom");
    let pSel = document.getElementById("sProbeRom");
    let oldC = cSel.value;
    let oldP = pSel.value;
    cSel.innerHTML = '<option value="">-- Не привязан --</option>';
    pSel.innerHTML = '<option value="">-- Не привязан --</option>';

    list.forEach((item, idx) => {
      let label = "Датчик #" + (idx + 1) + " [" + item.rom.slice(-4) + "] -> " + item.t + " °C";
      let opt1 = document.createElement("option"); opt1.value = item.rom; opt1.text = label; cSel.appendChild(opt1);
      let opt2 = document.createElement("option"); opt2.value = item.rom; opt2.text = label; pSel.appendChild(opt2);
    });
    if (oldC) cSel.value = oldC;
    if (oldP) pSel.value = oldP;
  });
}

function saveSensors() {
  let q = "cam=" + document.getElementById("sCamType").value +
          "&prb=" + document.getElementById("sProbeType").value +
          "&r=" + document.getElementById("sNtcR").value +
          "&crom=" + document.getElementById("sCamRom").value +
          "&prom=" + document.getElementById("sProbeRom").value +
          "&c1_rl=" + document.getElementById("c1_rl").value +
          "&c1_fl=" + document.getElementById("c1_fl").value +
          "&c1_rh=" + document.getElementById("c1_rh").value +
          "&c1_fh=" + document.getElementById("c1_fh").value +
          "&c2_rl=" + document.getElementById("c2_rl").value +
          "&c2_fl=" + document.getElementById("c2_fl").value +
          "&c2_rh=" + document.getElementById("c2_rh").value +
          "&c2_fh=" + document.getElementById("c2_fh").value;
  fetch("/savesens?" + q).then(() => { loadAllData(); alert("Датчики, адреса и калибровка сохранены!"); });
}



let liveCamVal = 25.0, livePrbVal = 25.0;

function grabCal(ch, pt) {
  let val = (ch === 1) ? liveCamVal : livePrbVal;
  if (val <= -50) { alert("Датчик не подключен!"); return; }
  let id = "c" + ch + (pt === 1 ? "_rl" : "_rh");
  document.getElementById(id).value = val.toFixed(1);
}

function resetCalib() {
  ["c1_rl","c1_fl","c2_rl","c2_fl"].forEach(id => document.getElementById(id).value = "0.0");
  ["c1_rh","c1_fh","c2_rh","c2_fh"].forEach(id => document.getElementById(id).value = "100.0");
}

function saveSlot() {
let idx = parseInt(document.getElementById("slotSel").value || 0);
let nm  = encodeURIComponent(document.getElementById("slotName").value || ("Рецепт " + (idx + 1)));
let prb = document.getElementById("inPrbStop").value;
let q = "dev=" + curDev + "&slot=" + idx + "&name=" + nm + "&prb=" + prb;
if (curDev == 0) {
q += "&f1=" + document.getElementById("aMode").value + "&f2=" + document.getElementById("aJar").value +
"&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value
+ "&bst=" + document.getElementById("aBoostT").value;

} else if (curDev == 1) {
q += "&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value +
"&f1=" + document.getElementById("oHoldEn").value + "&f2=" + document.getElementById("oHoldT").value;
} else if (curDev == 2) {
q += "&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value;
} else if (curDev == 3) {
q += "&st1=" + document.getElementById("sT1").value + "&sm1=" + document.getElementById("sM1").value + "&sf1=" + document.getElementById("sF1").value +
"&st2=" + document.getElementById("sT2").value + "&sm2=" + document.getElementById("sM2").value + "&sf2=" + document.getElementById("sF2").value +
"&st3=" + document.getElementById("sT3").value + "&sm3=" + document.getElementById("sM3").value + "&ss3=" + document.getElementById("sS3").value +
"&st4=" + document.getElementById("sT4").value + "&sm4=" + document.getElementById("sM4").value + "&sp4=" + document.getElementById("sP4").value;

  } else if (curDev == 4) {
    q += "&t1=" + document.getElementById("inTOnly").value + "&f1=" + document.getElementById("bLogic").value;
  


} else if (curDev == 5) {
q += "&t1=" + document.getElementById("inTOnly").value + "&f1=" + document.getElementById("tLogic").value;
}
if (curDev <= 3) {
q += "&kp=" + document.getElementById("cfgKp").value +
"&ki=" + document.getElementById("cfgKi").value +
"&kd=" + document.getElementById("cfgKd").value +
"&maxP=" + document.getElementById("cfgMaxP").value;
}
fetch("/savepreset?" + q).then(() => { loadAllData(idx); alert("Пресет сохранен!"); });
}



function saveDevConfig() {
  let q = "dev=" + curDev;
  if (curDev <= 3 || curDev == 5) {
    q += "&kp=" + document.getElementById("cfgKp").value +
         "&ki=" + document.getElementById("cfgKi").value +
         "&kd=" + document.getElementById("cfgKd").value +
         "&maxP=" + document.getElementById("cfgMaxP").value;
    if (curDev == 0) q += "&purge=" + document.getElementById("cfgPurge").value;
  }
  if (curDev >= 4) {
    q += "&hyst=" + document.getElementById("cfgHyst").value +
         "&res=" + document.getElementById("cfgResume").value;
  }
  fetch("/savecfg?" + q).then(() => { loadAllData(); alert("Настройки сохранены!"); });
}



function startProcess() {
if (!firstSyncDone || isRunning) {
alert("Контроллер уже занят выполнением другого режима!");
return;
}
playTone(1500, 100);
histT = new Array();
histP = new Array();

let prb = document.getElementById("inPrbStop").value;
let q = "dev=" + curDev + "&prb=" + prb;
if (curDev == 0) {
q += "&f1=" + document.getElementById("aMode").value + "&f2=" + document.getElementById("aJar").value +
"&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value
+ "&bst=" + document.getElementById("aBoostT").value;
} else if (curDev == 1) {
q += "&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value +
"&f1=" + document.getElementById("oHoldEn").value + "&f2=" + document.getElementById("oHoldT").value;
} else if (curDev == 2) {
q += "&t1=" + document.getElementById("inT1").value + "&m1=" + document.getElementById("inM1").value;
  } else if (curDev == 3) {
    let smode = document.getElementById("smkType").value;
    q += "&smode=" + smode;
    if (smode == "0") {
      q += "&st1=" + document.getElementById("sT1").value + "&sm1=" + document.getElementById("sM1").value + "&sf1=" + document.getElementById("sF1").value +
           "&st2=" + document.getElementById("sT2").value + "&sm2=" + document.getElementById("sM2").value + "&sf2=" + document.getElementById("sF2").value +
           "&st3=" + document.getElementById("sT3").value + "&sm3=" + document.getElementById("sM3").value + "&ss3=" + document.getElementById("sS3").value +
           "&st4=" + document.getElementById("sT4").value + "&sm4=" + document.getElementById("sM4").value + "&sp4=" + document.getElementById("sP4").value;
    } else {
      q += "&est=" + document.getElementById("esTemp").value +
           "&ess=" + document.getElementById("esSmoke").value +
           "&esh=" + document.getElementById("esHv").value +
           "&esc=" + document.getElementById("esCycles").value +
           "&esv=" + document.getElementById("esVent").value;
    }
    } else if (curDev == 4) {
    q += "&t1=" + document.getElementById("inTOnly").value + "&f1=" + document.getElementById("bLogic").value;

  } else if (curDev == 5) {
    q += "&t1=" + document.getElementById("inTOnly").value + "&f1=" + document.getElementById("tLogic").value;
  }

  if (curDev <= 3 || curDev == 5) {
    q += "&kp=" + document.getElementById("cfgKp").value +
         "&ki=" + document.getElementById("cfgKi").value +
         "&kd=" + document.getElementById("cfgKd").value +
         "&maxP=" + document.getElementById("cfgMaxP").value;
  }


fetch("/start?" + q).then(r => {
if (r.status === 409) alert("Ошибка: на другом устройстве уже запущен процесс!");
});
}
function cmd(c) { fetch("/cmd?c=" + c); }
function rebootDev() {
if (confirm("Перезагрузить контроллер?")) {
fetch("/reboot").then(() => alert("Перезагрузка... Обновите страницу через 5 секунд."));
}
}
function drawChart() {
let c = document.getElementById("chart");
let ctx = c.getContext("2d");
ctx.clearRect(0, 0, c.width, c.height);
if (histT.length < 2) return;
let maxScale = (curDev == 1) ? 260 : 130;
ctx.strokeStyle = "rgba(59,130,246,0.4)";
ctx.lineWidth = 2;
ctx.beginPath();
histP.forEach((p, i) => {
let x = i * (c.width / 100);
let y = c.height - (p / 100) * c.height;
i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
});
ctx.stroke();
ctx.strokeStyle = "#10b981";
ctx.lineWidth = 3;
ctx.beginPath();
histT.forEach((t, i) => {
let x = i * (c.width / 100);
let y = c.height - ((t - 10) / (maxScale - 10)) * c.height;
i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
});
ctx.stroke();
}
function loadAllData(keepIdx) {
fetch("/getall?t=" + Date.now()).then(r => r.json()).then(d => {
sysData = d;
if (d.bmode !== undefined && d.bmode >= 0) {
let cards = document.querySelectorAll(".hub-grid .hub-btn");
cards.forEach((card, idx) => {
if (idx !== d.bmode) card.style.display = "none";
});
if (!isRunning && document.getElementById("viewWork").style.display == "none") {
openDev(d.bmode);
}
}
if (d.dname) {
document.title = d.dname;
let ht = document.getElementById("hubTitle");
if (ht) ht.innerText = d.dname;
}
updateLicUI();
fillConfigFields();
if (keepIdx !== undefined) rebuildSlots(keepIdx);
else rebuildSlots(0);
});
}
setInterval(() => {
fetch("/status").then(r => r.json()).then(d => {
firstSyncDone = true;
let activeNow = (d.s > 0 && d.s < 9);
    liveCamVal = d.t;
    livePrbVal = d.pt;
    let lc = document.getElementById("calLiveCam");
    let lp = document.getElementById("calLivePrb");
    if (lc) lc.innerText = (d.t > -50) ? (d.t.toFixed(1) + "°") : "--.-°";
    if (lp) lp.innerText = (d.pt > -50) ? (d.pt.toFixed(1) + "°") : "--.-°";

isRunning = activeNow;
if (activeNow) {
let workHidden = (document.getElementById("viewWork").style.display == "none");
if (workHidden || curDev !== d.dev) {
curDev = d.dev;
openDev(d.dev);
}
}
let backBtn = document.querySelector(".nav-bar .nav-btn");
if (backBtn) {
backBtn.style.opacity = activeNow ? "0.4" : "1";
backBtn.innerText = activeNow ? "🔒 В работе" : "⬅️ Приборы";
}
if (d.s == 3) playTone(2200, 200);
if (d.s == 5 && lastState == 4) playTone(1600, 150);
if (d.s == 6 && lastState != 6) testBeep();
if (d.s == 9 && lastState != 9) testBeep();
if (d.s == 10 && lastState > 0 && lastState < 9) playTone(2500, 500);
lastState = d.s;
document.getElementById("curT").innerText   = (d.t > -50) ? (d.t.toFixed(1) + "°") : "--.-°";
document.getElementById("setT").innerText   = d.st;
document.getElementById("prbT").innerText   = (d.pt > -50) ? (d.pt.toFixed(1) + "°") : "--.-°";
document.getElementById("setPrb").innerText = (d.stp > 0) ? d.stp : "--";
let mm = String(Math.floor(d.sec / 60)).padStart(2, "0");
let ss = String(Math.floor(d.sec % 60)).padStart(2, "0");
document.getElementById("tmr").innerText = (d.s == 7) ? "ГИСТ." : (mm + ":" + ss);
let mEl = document.getElementById("ioMain");
mEl.innerText = "ТЭН " + d.pm + "%";
mEl.className = (d.pm > 0) ? "io-pill on" : "io-pill";
let sEl = document.getElementById("ioSteam");
sEl.innerText = "ПАР " + d.ps + "%";
sEl.className = (d.ps > 0) ? "io-pill on" : "io-pill";
document.getElementById("ioSmoke").className = (d.smk == 1) ? "io-pill on" : "io-pill";
document.getElementById("ioFan").className   = (d.fan == 1) ? "io-pill on" : "io-pill";
let b = document.getElementById("stBadge");
let stLabel = d.err ? d.err : stNames[d.s];
if (d.dev == 3 && (d.s == 4 || d.s == 5)) {
stLabel = "ЭТАП " + (d.step + 1) + "/4";
}
b.innerText = stLabel;
b.style.background = (d.s == 10) ? "#ef4444" : (d.s == 3) ? "#f59e0b" : (d.s >= 5 && d.s <= 9) ? "#10b981" : "#3b82f6";
document.getElementById("btnValve").style.display   = (d.s == 3) ? "block" : "none";
document.getElementById("btnStop").style.display    = activeNow ? "block" : "none";
document.getElementById("subControl").style.display = activeNow ? "none" : "block";
if (activeNow) {
histT.push(d.t); histP.push(d.pm);
if (histT.length > 100) { histT.shift(); histP.shift(); }
drawChart();
}
});
}, 1000);
loadAllData();