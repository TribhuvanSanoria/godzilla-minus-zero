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
