# AI-Powered Real-Time Trading Risk Dashboard

A lightweight, **dependency-free** trading risk monitoring system built with vanilla HTML, CSS, and JavaScript. Designed for traders and risk managers to monitor portfolio health in real-time using quantitative risk metrics and AI-driven insights.

## 🎯 Overview

This dashboard simulates a live trading desk environment with synthetic market ticks across multiple asset classes (Equities, Crypto, FX, Commodities). It calculates portfolio-level risk metrics, generates alerts, and provides actionable insights through an embedded AI analyst panel.

**Perfect for:**
- Learning risk management and portfolio analytics
- Prototyping trading desk dashboards
- Educational projects in quantitative finance
- Backtesting risk scenarios without external dependencies

## 📊 Core Features

### Risk Metrics
- **Portfolio VaR (Value at Risk)** – 95% confidence level with delta tracking vs. open
- **Expected Shortfall (ES)** – Tail-loss estimate (1.37x VaR)
- **Gross Exposure & Leverage** – Position concentration and capital efficiency
- **Dynamic Risk Score** – 0–99 scale with auto-classification (Normal/Elevated/Critical)

### Live Monitoring
- **Real-time Price Stream** – Synthetic tick generation every 1 second with beta-weighted moves
- **Interactive Canvas Chart** – Dual-series visualization of Portfolio P&L and VaR with 30/60/120-second windows
- **Position Table** – View all holdings with asset class filter, quantity, price, P&L, and risk classification
- **Pause/Resume** – Control market tick simulation on demand

### Stress Testing
- **Scenario Shocks** – Adjust equity, crypto, FX shocks (-25% to +12% range) and see projected portfolio loss instantly
- **Asset-Class Granularity** – Different shock ranges reflect market volatility profiles

### AI Risk Analyst
- **Narrative Insights** – Three-part risk assessment:
  1. Current risk regime and VaR interpretation
  2. Largest exposure driver with sensitivity analysis
  3. Weakest position with hedge recommendations
- **Confidence Score** – Dynamic confidence metric (61–94%) based on risk state
- **Status Badge** – Quick visual indicator (Watching/Elevated/Critical)

### Alert System
- **Threshold Monitoring** – VaR threshold breaches, fast risk jumps, tail-loss pressure
- **Contextual Alerts** – Suggests actionable risk reduction (reduce concentration, tighten stops, hedge beta)
- **Real-Time Feed** – Timestamps and severity levels (danger/warning) with clearing option

## 🚀 Quick Start

### Option 1: Direct Browser (No Server)
Simply open `index.html` in any modern browser. The dashboard will start generating synthetic market data immediately.

### Option 2: Local Development Server
```bash
node server.js
```
Then navigate to `http://localhost:3000`

## 📁 Project Structure

```
.
├── index.html          # Main dashboard markup (semantic HTML5)
├── styles.css          # Professional UI styling with responsive design
├── script.js           # All business logic & calculations (600+ lines)
├── server.js           # Minimal Node.js HTTP server
└── README.md           # This file
```

## 🔧 Technical Architecture

### State Management
- Centralized state object tracks:
  - Market tick history (up to 140 ticks retained)
  - Alert queue (max 6 active alerts)
  - UI preferences (pause state, chart window, filters)

### Risk Calculations
All calculations are model-based, not real market data:

```javascript
// Portfolio VaR uses volatility × beta × position value
// Simplified formula: diversified_risk × 0.041

// Expected Shortfall: VaR × 1.37

// Risk Score combines:
// - VaR-to-exposure ratio (primary driver)
// - Position concentration (largest position %)
// - Leverage (gross ÷ net exposure)
// - P&L pressure (unrealized losses)
```

### Rendering Pipeline
- **Every 1 second (default):**
  1. Generate new price tick with beta-weighted moves
  2. Recalculate all metrics
  3. Check alert thresholds
  4. Update DOM selectively

- **On user interaction:**
  - Asset filter, stress scenarios, chart window changes trigger re-render

## 📈 Sample Portfolio

The dashboard ships with a pre-configured portfolio:
- **Equities:** AAPL (long), NVDA (long), TSLA (short) — high beta exposure
- **Crypto:** BTC, ETH — volatile with 2.12–2.45x beta
- **FX:** EUR/USD — stable, low beta (0.38x)
- **Commodities:** XAU (gold) — inflation hedge, 0.62x beta

Positions are initialized with realistic prices, volatilities, and betas.

## 🎨 UI/UX Highlights

- **Sidebar Navigation** – Quick access to Overview, Positions, Stress Tests, Alerts
- **Live Connection Indicator** – Pulsing badge shows streaming status
- **Color-Coded Risk** – Green (gain), Red (loss), with semantic color schemes
- **Responsive Canvas** – Chart auto-scales to container with device pixel ratio handling
- **Accessibility** – ARIA labels for interactive elements and charts

## 🔐 Security & Performance

- **No External Dependencies** – Reduce supply chain risk and vendor lock-in
- **Path Traversal Protection** – Server validates all file requests
- **Efficient Rendering** – Selective DOM updates, GPU-accelerated canvas
- **Client-Side Only** – All calculations happen in-browser; no data leaves your machine

## 📝 Customization

### Change Portfolio Positions
Edit the `positions` array in `script.js`:
```javascript
const positions = [
  { symbol: "AAPL", asset: "Equity", qty: 1200, price: 189.24, base: 189.24, beta: 1.18, vol: 0.21 },
  // ... add or modify positions
];
```

### Adjust Risk Thresholds
Look for `classifyRisk()` and alert thresholds in `script.js`:
```javascript
if (score >= 72) return ["Critical", "danger"];  // Adjust 72 for your threshold
```

### Modify Tick Frequency
Change the interval in `script.js` (currently 1000ms):
```javascript
setInterval(() => tickMarket(), 1000);  // Change to 500 for 2x speed
```

## 🐛 Known Behaviors

- **Synthetic Data:** Prices use simple random walks with beta adjustments; not real market data
- **No Persistence:** Refreshing clears all history and resets positions to base prices
- **Single Asset Class Shocks:** Commodity shocks are 1/160th of equity shocks by design

## 🚢 Deployment

### GitHub Pages
1. Push this repository to GitHub
2. Go to repository **Settings** > **Pages**
3. Set source to `Deploy from a branch`
4. Select `main` branch and `/root` folder
5. Save and GitHub will publish at `https://yourusername.github.io/repo-name`

### Any Static Host
Copy all files to your host (Netlify, Vercel, AWS S3, etc.). No build step required.

## 📚 Learning Resources

This project covers:
- Portfolio risk theory (VaR, Expected Shortfall)
- Beta and correlation in multi-asset portfolios
- Stress testing and scenario analysis
- Real-time data visualization (Canvas API)
- Event-driven UI updates (vanilla JS)
- Quantitative finance fundamentals

## 🤝 Contributing

Feel free to fork, modify, and improve. Some ideas:
- Add historical backtesting
- Import real market data from an API
- Implement Monte Carlo simulation for VaR
- Add more asset classes (Bonds, Commodities futures)
- Export risk reports as PDF

## 📄 License

MIT – Use freely for personal and educational projects.

---

**Built with ❤️ for traders who think quantitatively.**
