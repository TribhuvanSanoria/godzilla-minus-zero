// Countdown to Dec 11, 2026 release
const countdownEl = document.getElementById("countdown");
const releaseTime = new Date("2026-12-11T00:00:00").getTime();

function updateCountdown() {
    const diff = releaseTime - Date.now();

    if (diff <= 0) {
        countdownEl.textContent = "NOW IN THEATRES";
        return;
    }


    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    countdownEl.textContent = `${days}d ${hours}h ${mins}m ${secs}s`;
}

updateCountdown();
setInterval(updateCountdown, 1000);

//Logbook tabs
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const targetId = "tab-" + btn.dataset.tab;

        tabBtns.forEach((b) => b.classList.remove("active"));
        tabPanels.forEach((p) => p.classList.remove("active"));

        btn.classList.add("active");
        document.getElementById(targetId).classList.add("active");
    });
});

//Clickable ink redactions
const redactions = document.querySelectorAll(".redact");
const foundCountEl = document.getElementById("found-count");
const seaStatusEl = document.getElementById("sea-status");
let foundCount = 0;

redactions.forEach((item) => {
    item.addEventListener("click", () => {
        if (item.classList.contains("open")) return;

        item.classList.add("open");
        foundCount++;
        foundCountEl.textContent = foundCount;

        if (foundCount === redactions.length) {
            seaStatusEl.textContent = "ALL 1949 log entries uncovered - coastal threat confirmed";
        }
    });
});

// Minus color B&W toggle
const bwBtn = document.getElementById("bw-btn");

bwBtn.addEventListener("click", () => {
    document.body.classList.toggle("minus-color")
    const isOn = document.body.classList.contains("minus-color");
    bwBtn.textContent = isOn ? "Minus Color: On" : "Minus Color: Off";
});

// Coastal hydrophone radar
const canvas = document.getElementById("radar");
const ctx = canvas.getContext("2d");
const radarNoteEl = document.getElementById("radar-note");
const sectorBtns = document.querySelectorAll(".sector-btn");

const sectors = {
  odo: {
    title: "Odo Island (South Ridge)",
    note: "Two fishing boats came back early at dawn. Deep-sea fish floating near the reefs again.",
    x: 115,
    y: 225,
    danger: false,
  },
  sagami: {
    title: "Sagami Bay Trench",
    note: "Heavy low-frequency movement heading north at roughly 18 knots.",
    x: 195,
    y: 155,
    danger: true,
  },
  tokyo: {
    title: "Tokyo Bay Mouth",
    note: "Second echo picked up near Uraga Channel. Coastal buoys showing strong wake.",
    x: 245,
    y: 105,
    danger: true,
  },
};

let active = "odo";
let angle = 0;
let pingR = 0;
let pingOn = false;

sectorBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    sectorBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    active = btn.dataset.place;
    const s = sectors[active];
    radarNoteEl.innerHTML = `<strong>${s.title}</strong><p>${s.note}</p>`;
    pingR = 0;
    pingOn = true;
  });
});

document.getElementById("ping-btn").addEventListener("click", () => {
  pingR = 0;
  pingOn = true;
});

function drawRadar() {
  const c = 170;
  ctx.fillStyle = "#0d1612";
  ctx.fillRect(0, 0, 340, 340);

  // Range circles
  ctx.strokeStyle = "rgba(116, 178, 134, 0.25)";
  ctx.lineWidth = 1;
  [50, 100, 150].forEach((r) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Crosshair
  ctx.beginPath();
  ctx.moveTo(c, 15);
  ctx.lineTo(c, 325);
  ctx.moveTo(15, c);
  ctx.lineTo(325, c);
  ctx.stroke();

  // Ping wave
  if (pingOn) {
    ctx.strokeStyle = `rgba(145, 224, 168, ${1 - pingR / 160})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, pingR, 0, Math.PI * 2);
    ctx.stroke();
    pingR += 3;
    if (pingR > 160) pingOn = false;
  }

  // Sweep line
  ctx.strokeStyle = "rgba(145, 224, 168, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(c, c);
  ctx.lineTo(c + Math.cos(angle) * 155, c + Math.sin(angle) * 155);
  ctx.stroke();

  // Blips
  Object.entries(sectors).forEach(([key, spot]) => {
    const selected = key === active;
    ctx.fillStyle = spot.danger ? "#d9534f" : "#91e0a8";
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, selected ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();

    if (selected) {
      ctx.strokeStyle = "#f4efe3";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  angle += 0.025;
  requestAnimationFrame(drawRadar);
}

drawRadar();

// Alarm toggle & foghorn sound
const alarmBtn = document.getElementById("alarm-btn");
let audioCtx = null;
let alarmLoop = null;

function foghorn() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(110, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(82, audioCtx.currentTime + 0.9);
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.95);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 1);
}

alarmBtn.addEventListener("click", () => {
  document.body.classList.toggle("alarm-on");
  const on = document.body.classList.contains("alarm-on");

  if (on) {
    alarmBtn.textContent = "Stop Alarm";
    seaStatusEl.textContent = "WARNING: Coastal siren active — evacuating shoreline";
    foghorn();
    alarmLoop = setInterval(foghorn, 2200);
  } else {
    alarmBtn.textContent = "Sound Alarm";
    seaStatusEl.textContent = "Sea condition: Rough swell near Sagami Bay";
    clearInterval(alarmLoop);
  }
});

