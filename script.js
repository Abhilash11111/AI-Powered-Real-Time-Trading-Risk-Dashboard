const positions = [
  { symbol: "AAPL", asset: "Equity", qty: 1200, price: 189.24, base: 189.24, beta: 1.18, vol: 0.21 },
  { symbol: "NVDA", asset: "Equity", qty: 380, price: 908.12, base: 908.12, beta: 1.74, vol: 0.36 },
  { symbol: "TSLA", asset: "Equity", qty: -650, price: 172.38, base: 172.38, beta: 1.92, vol: 0.44 },
  { symbol: "BTC", asset: "Crypto", qty: 4.8, price: 66450, base: 66450, beta: 2.45, vol: 0.66 },
  { symbol: "ETH", asset: "Crypto", qty: 82, price: 3210, base: 3210, beta: 2.12, vol: 0.72 },
  { symbol: "EUR/USD", asset: "FX", qty: 280000, price: 1.083, base: 1.083, beta: 0.38, vol: 0.08 },
  { symbol: "XAU", asset: "Commodity", qty: 145, price: 2342.6, base: 2342.6, beta: 0.62, vol: 0.18 }
];

const state = {
  paused: false,
  historyWindow: 30,
  ticks: [],
  alerts: [],
  lastRiskScore: 0
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1
});

const els = {
  varValue: document.querySelector("#varValue"),
  varDelta: document.querySelector("#varDelta"),
  esValue: document.querySelector("#esValue"),
  grossExposure: document.querySelector("#grossExposure"),
  leverageValue: document.querySelector("#leverageValue"),
  riskScore: document.querySelector("#riskScore"),
  riskLabel: document.querySelector("#riskLabel"),
  positionsBody: document.querySelector("#positionsBody"),
  assetFilter: document.querySelector("#assetFilter"),
  alertsList: document.querySelector("#alertsList"),
  riskChart: document.querySelector("#riskChart"),
  aiNarrative: document.querySelector("#aiNarrative"),
  confidenceBar: document.querySelector("#confidenceBar"),
  confidenceValue: document.querySelector("#confidenceValue"),
  aiBadge: document.querySelector("#aiBadge"),
  pauseBtn: document.querySelector("#pauseBtn"),
  pauseIcon: document.querySelector("#pauseIcon"),
  shockBtn: document.querySelector("#shockBtn"),
  clearAlertsBtn: document.querySelector("#clearAlertsBtn"),
  feedStatus: document.querySelector("#feedStatus"),
  equityShock: document.querySelector("#equityShock"),
  cryptoShock: document.querySelector("#cryptoShock"),
  fxShock: document.querySelector("#fxShock"),
  equityShockValue: document.querySelector("#equityShockValue"),
  cryptoShockValue: document.querySelector("#cryptoShockValue"),
  fxShockValue: document.querySelector("#fxShockValue"),
  stressLoss: document.querySelector("#stressLoss")
};

const ctx = els.riskChart.getContext("2d");

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function positionValue(position) {
  return position.qty * position.price;
}

function positionPnl(position) {
  return position.qty * (position.price - position.base);
}

function grossExposure() {
  return positions.reduce((sum, item) => sum + Math.abs(positionValue(item)), 0);
}

function netExposure() {
  return positions.reduce((sum, item) => sum + positionValue(item), 0);
}

function totalPnl() {
  return positions.reduce((sum, item) => sum + positionPnl(item), 0);
}

function portfolioVar() {
  const diversified = positions.reduce((sum, item) => {
    const weightedRisk = Math.abs(positionValue(item)) * item.vol * Math.abs(item.beta);
    return sum + weightedRisk;
  }, 0);
  return diversified * 0.041;
}

function expectedShortfall(valueAtRisk) {
  return valueAtRisk * 1.37;
}

function riskScore(valueAtRisk) {
  const exposure = grossExposure();
  const concentration = Math.max(...positions.map((item) => Math.abs(positionValue(item)))) / exposure;
  const leverage = exposure / Math.max(Math.abs(netExposure()), 1);
  const pnlPressure = Math.max(0, -totalPnl() / exposure);
  return Math.min(99, Math.round((valueAtRisk / exposure) * 900 + concentration * 32 + Math.min(leverage, 3) * 8 + pnlPressure * 500));
}

function classifyRisk(score) {
  if (score >= 72) return ["Critical", "danger"];
  if (score >= 52) return ["Elevated", "warning"];
  return ["Normal", "calm"];
}

function tickMarket(shock = {}) {
  positions.forEach((item) => {
    const baseMove = randomBetween(-0.004, 0.004) * item.beta;
    const assetShock = shock[item.asset] ?? 0;
    item.price = Math.max(item.price * (1 + baseMove + assetShock), 0.0001);
  });

  const varNow = portfolioVar();
  const pnlNow = totalPnl();
  const score = riskScore(varNow);

  state.ticks.push({
    time: new Date(),
    pnl: pnlNow,
    var: -varNow,
    score
  });

  if (state.ticks.length > 140) state.ticks.shift();
  maybeCreateAlert(score, varNow);
}

function maybeCreateAlert(score, valueAtRisk) {
  const [label, tone] = classifyRisk(score);
  const scoreJump = score - state.lastRiskScore;
  const largest = [...positions].sort((a, b) => Math.abs(positionValue(b)) - Math.abs(positionValue(a)))[0];

  if (score >= 72 && scoreJump > 4) {
    addAlert("VaR threshold breach", `${label} risk score at ${score}; reduce ${largest.symbol} concentration or hedge beta.`, "danger");
  } else if (scoreJump > 8) {
    addAlert("Fast risk increase", `Risk score moved +${scoreJump} points in one tick. Review volatility and open orders.`, "warning");
  }

  if (valueAtRisk > grossExposure() * 0.08) {
    addAlert("Tail-loss pressure", "Expected shortfall is above the desk limit for current exposure.", "danger");
  }

  state.lastRiskScore = score;
}

function addAlert(title, body, severity) {
  const duplicate = state.alerts[0]?.title === title && state.alerts[0]?.body === body;
  if (duplicate) return;
  state.alerts.unshift({ title, body, severity, time: new Date() });
  state.alerts = state.alerts.slice(0, 6);
}

function renderMetrics() {
  const varNow = portfolioVar();
  const esNow = expectedShortfall(varNow);
  const exposure = grossExposure();
  const leverage = exposure / Math.max(Math.abs(netExposure()), 1);
  const score = riskScore(varNow);
  const [label, tone] = classifyRisk(score);
  const openVar = state.ticks[0] ? Math.abs(state.ticks[0].var) : varNow;
  const delta = ((varNow - openVar) / openVar) * 100;

  els.varValue.textContent = currency.format(varNow);
  els.varDelta.textContent = `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs open`;
  els.esValue.textContent = currency.format(esNow);
  els.grossExposure.textContent = compactCurrency.format(exposure);
  els.leverageValue.textContent = `${leverage.toFixed(1)}x leverage`;
  els.riskScore.textContent = String(score);
  els.riskLabel.textContent = label;
  els.riskLabel.className = tone === "danger" ? "loss" : tone === "warning" ? "" : "gain";
}

function renderPositions() {
  const filter = els.assetFilter.value;
  const visible = filter === "all" ? positions : positions.filter((item) => item.asset === filter);

  els.positionsBody.innerHTML = visible.map((item) => {
    const pnl = positionPnl(item);
    const riskValue = Math.abs(positionValue(item)) * item.vol * Math.abs(item.beta);
    const riskClass = riskValue > 260000 ? "high" : riskValue > 90000 ? "medium" : "";
    const riskText = riskValue > 260000 ? "High" : riskValue > 90000 ? "Medium" : "Low";

    return `
      <tr>
        <td><strong>${item.symbol}</strong></td>
        <td>${item.asset}</td>
        <td>${item.qty.toLocaleString("en-US")}</td>
        <td>${item.price < 10 ? item.price.toFixed(4) : currency.format(item.price)}</td>
        <td class="${pnl >= 0 ? "gain" : "loss"}">${currency.format(pnl)}</td>
        <td><span class="risk-pill ${riskClass}">${riskText}</span></td>
      </tr>
    `;
  }).join("");
}

function renderAlerts() {
  if (state.alerts.length === 0) {
    els.alertsList.innerHTML = `
      <div class="alert">
        <span class="alert-dot"></span>
        <div>
          <strong>No active risk alerts</strong>
          <span>Desk thresholds are currently within configured limits.</span>
        </div>
        <time>Now</time>
      </div>
    `;
    return;
  }

  els.alertsList.innerHTML = state.alerts.map((alert) => `
    <div class="alert ${alert.severity}">
      <span class="alert-dot"></span>
      <div>
        <strong>${alert.title}</strong>
        <span>${alert.body}</span>
      </div>
      <time>${alert.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time>
    </div>
  `).join("");
}

function renderAiNarrative() {
  const valueAtRisk = portfolioVar();
  const score = riskScore(valueAtRisk);
  const [label, tone] = classifyRisk(score);
  const largest = [...positions].sort((a, b) => Math.abs(positionValue(b)) - Math.abs(positionValue(a)))[0];
  const worst = [...positions].sort((a, b) => positionPnl(a) - positionPnl(b))[0];
  const exposure = grossExposure();
  const confidence = Math.min(94, Math.max(61, Math.round(58 + score * 0.36)));

  const insights = [
    {
      className: tone === "danger" ? "danger" : tone === "warning" ? "warning" : "",
      text: `${label} risk regime detected. Current VaR is ${currency.format(valueAtRisk)}, equal to ${((valueAtRisk / exposure) * 100).toFixed(1)}% of gross exposure.`
    },
    {
      className: "warning",
      text: `${largest.symbol} is the largest exposure driver. A 2% adverse move changes portfolio P&L by about ${currency.format(Math.abs(positionValue(largest)) * 0.02)}.`
    },
    {
      className: positionPnl(worst) < 0 ? "danger" : "",
      text: `${worst.symbol} is the weakest live contributor at ${currency.format(positionPnl(worst))}. Suggested action: tighten stop, reduce size, or hedge with a correlated offset.`
    }
  ];

  els.aiNarrative.innerHTML = insights.map((item) => `<div class="insight ${item.className}">${item.text}</div>`).join("");
  els.confidenceBar.style.width = `${confidence}%`;
  els.confidenceValue.textContent = `${confidence}%`;
  els.aiBadge.textContent = label;
}

function drawChart() {
  const rect = els.riskChart.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  els.riskChart.width = Math.max(1, Math.floor(rect.width * dpr));
  els.riskChart.height = Math.max(1, Math.floor(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const width = rect.width;
  const height = rect.height;
  const padding = 34;
  const data = state.ticks.slice(-state.historyWindow);
  const values = data.flatMap((item) => [item.pnl, item.var]);
  const min = Math.min(...values, -1);
  const max = Math.max(...values, 1);
  const spread = Math.max(max - min, 1);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0c141d";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#263547";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const y = padding + ((height - padding * 2) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }

  drawSeries(data, "pnl", min, spread, width, height, padding, "#3ddc97");
  drawSeries(data, "var", min, spread, width, height, padding, "#ff5c7a");

  ctx.fillStyle = "#8fa2b7";
  ctx.font = "12px Inter, sans-serif";
  ctx.fillText("P&L", padding, 18);
  ctx.fillStyle = "#3ddc97";
  ctx.fillRect(padding + 30, 10, 18, 3);
  ctx.fillStyle = "#8fa2b7";
  ctx.fillText("VaR", padding + 62, 18);
  ctx.fillStyle = "#ff5c7a";
  ctx.fillRect(padding + 91, 10, 18, 3);
}

function drawSeries(data, key, min, spread, width, height, padding, color) {
  if (data.length < 2) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  data.forEach((point, index) => {
    const x = padding + (index / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((point[key] - min) / spread) * (height - padding * 2);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();
}

function calculateStressLoss() {
  const shocks = {
    Equity: Number(els.equityShock.value) / 100,
    Crypto: Number(els.cryptoShock.value) / 100,
    FX: Number(els.fxShock.value) / 100,
    Commodity: Number(els.equityShock.value) / 160
  };

  const loss = positions.reduce((sum, item) => {
    const stressedMove = shocks[item.asset] ?? 0;
    const stressedPnl = positionValue(item) * stressedMove;
    return sum + stressedPnl;
  }, 0);

  els.equityShockValue.textContent = `${els.equityShock.value}%`;
  els.cryptoShockValue.textContent = `${els.cryptoShock.value}%`;
  els.fxShockValue.textContent = `${els.fxShock.value}%`;
  els.stressLoss.textContent = currency.format(loss);
  els.stressLoss.className = loss < 0 ? "loss" : "gain";
}

function render() {
  renderMetrics();
  renderPositions();
  renderAlerts();
  renderAiNarrative();
  drawChart();
  calculateStressLoss();
}

function applyManualShock() {
  tickMarket({
    Equity: Number(els.equityShock.value) / 100,
    Crypto: Number(els.cryptoShock.value) / 100,
    FX: Number(els.fxShock.value) / 100,
    Commodity: Number(els.equityShock.value) / 160
  });
  addAlert("Manual stress shock applied", "Scenario shocks were injected into the live price stream.", "warning");
  render();
}

document.querySelectorAll(".segmented button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segmented button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    state.historyWindow = Number(button.dataset.window);
    drawChart();
  });
});

els.assetFilter.addEventListener("change", renderPositions);
els.clearAlertsBtn.addEventListener("click", () => {
  state.alerts = [];
  renderAlerts();
});
els.pauseBtn.addEventListener("click", () => {
  state.paused = !state.paused;
  els.pauseIcon.textContent = state.paused ? "▶" : "II";
  els.feedStatus.textContent = state.paused ? "Paused by user" : "Streaming synthetic ticks";
});
els.shockBtn.addEventListener("click", applyManualShock);
[els.equityShock, els.cryptoShock, els.fxShock].forEach((input) => {
  input.addEventListener("input", calculateStressLoss);
});

for (let i = 0; i < 35; i++) tickMarket();
render();

setInterval(() => {
  if (state.paused) return;
  tickMarket();
  render();
}, 1000);

window.addEventListener("resize", drawChart);
