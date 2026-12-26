// =========================================================================
// ИНТЕРАКТИВНЫЙ ЭМУЛЯТОР THERMOPRO NODE-8 (I2C PLUG & PLAY)
// =========================================================================
(function() {
  let sTemps = new Array(19.2, 64.0, 23.8, -4.5, 22.1, 48.0);
  let sNames = new Array("1. Гараж (Подогрев)", "2. Подача котла", "3. Комната", "4. Улица", "5. Погреб", "6. Бойлер ГВС");
  let rState = new Array(false, false, false, false, false, false, false, false);
  let rMeta = new Array(
    { n: "1. Пушка Гараж",    m: "Нагрев 20.0° (FS: ВЫКЛ)" },
    { n: "2. Насос Котла",    m: "Охлажд. 70.0° (FS: ВКЛ)" },
    { n: "3. Привод Ворот",   m: "Импульс 1 сек (Вход IN3)" },
    { n: "4. Полив Теплицы",  m: "Цикл-таймер 30с / 60м" },
    { n: "5. Свет Двор",      m: "Ручной / Алиса / IN5" },
    { n: "6. Вытяжка Подвал", m: "По влажности SHT30" },
    { n: "7. Кран Воды",      m: "Защита от протечки IN7" },
    { n: "8. Резерв",         m: "Ручной (MQTT)" }
  );
  let faultGarage = false;

  function addLog(msg) {
    let el = document.getElementById("simLog");
    if (!el) return;
    let t = new Date().toLocaleTimeString();
    el.innerHTML = `[${t}] ${msg}<br>` + el.innerHTML;
  }

  window.renderSim = function() {
    let oledEl = document.getElementById("oledMain");
    if (!oledEl) return;

    // 1. Виртуальный экран OLED 0.96"
    let t0 = faultGarage ? "ERR!" : (sTemps[0].toFixed(1) + "°C");
    oledEl.innerText = `${t0}   46%`;
    let sq = "";
    for (let i = 0; i < 8; i++) {
      sq += `<div class="oled-sq ${rState[i] ? 'on' : ''}"></div>`;
    }
    document.getElementById("oledSq").innerHTML = sq;

    // 2. Датчики DS18B20 + климат I2C SHT30
    let sh = "";
    for (let i = 0; i < sNames.length; i++) {
      let valStr = (i === 0 && faultGarage)
        ? `<b style="color:#ef4444">ОБРЫВ!</b>`
        : `<b style="color:#10b981">${sTemps[i].toFixed(1)}°</b>`;
      sh += `<div class="s-item"><span>${sNames[i]}</span>${valStr}</div>`;
    }
    sh += `<div class="s-item" style="border-color:#3b82f6"><span>💧 SHT30 (I2C 0x44)</span><b style="color:#60a5fa">23.5° / 46%</b></div>`;
    document.getElementById("simSens").innerHTML = sh;

    // 3. Карточки 8 реле
    let rh = "";
    for (let i = 0; i < 8; i++) {
      rh += `<div class="r-btn ${rState[i] ? 'on' : ''}" onclick="clickRelay(${i})">
        <div style="font-weight:bold; font-size:13px; color:#fff;">${rMeta[i].n}</div>
        <div style="font-size:11px; color:#9ca3af; margin-top:2px;">${rMeta[i].m} • <b style="color:${rState[i] ? '#10b981' : '#9ca3af'}">${rState[i] ? 'ВКЛ' : 'ВЫКЛ'}</b></div>
      </div>`;
    }
    document.getElementById("simRelays").innerHTML = rh;
  };

  window.clickRelay = function(i) {
    if (i === 2) {
      rState[2] = true;
      renderSim();
      addLog("MQTT -> ThermoNODE/relay/3/state ON (Импульс 1.0 сек)");
      setTimeout(() => {
        rState[2] = false;
        renderSim();
        addLog("MQTT -> ThermoNODE/relay/3/state OFF (Автоотпуск)");
      }, 1000);
      return;
    }
    rState[i] = !rState[i];
    renderSim();
    addLog(`MQTT -> ThermoNODE/relay/${i+1}/state ${rState[i] ? 'ON' : 'OFF'}`);
  };

  window.simCoolGarage = function() {
    faultGarage = false;
    sTemps[0] = 17.4;
    rState[0] = true;
    renderSim();
    addLog("🌡️ Гараж остыл до 17.4°C -> Автозапуск Реле #1 (Нагрев)");
  };

  window.simHeatBoiler = function() {
    sTemps[1] = 76.2;
    rState[1] = true;
    renderSim();
    addLog("🔥 Котёл нагрелся до 76.2°C -> Автозапуск Реле #2 (Насос)");
  };

  window.simWallSwitch = function(ch) {
    addLog(`🔘 Замкнут вход IN${ch+1} на PCF8574 (0x21) -> Переключение Реле #${ch+1}`);
    clickRelay(ch);
  };

  window.simSensorFault = function() {
    faultGarage = true;
    rState[0] = false;
    renderSim();
    addLog("🚨 ОБРЫВ ДАТЧИКА #1! Сработал Fail-Safe: Реле #1 принудительно ВЫКЛ");
  };

  // Запускаем отрисовку сразу и дублируем после того, как nav.js обернёт страницу
  renderSim();
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderSim, 50));
})();
