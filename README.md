# AI-Powered Real-Time Trading Risk Dashboard

A dependency-free portfolio risk dashboard built with HTML, CSS, and JavaScript. It simulates live trading ticks, calculates portfolio VaR, expected shortfall, exposure, stress-test losses, and generates AI-style analyst insights from current portfolio conditions.

## Features

- Real-time synthetic market tick stream
- Portfolio VaR 95%, expected shortfall, gross exposure, leverage, and risk score
- Canvas chart for live P&L and VaR
- Position table with asset filter and risk classification
- Stress-test controls for equity, crypto, and FX shocks
- AI risk analyst panel with confidence score and suggested actions
- Alert feed for risk breaches and sudden score changes

## Run Locally

Open `index.html` in a browser, or serve the folder:

```powershell
node server.js
```

Then visit `http://localhost:3000`.

## Host on GitHub Pages

1. Create a new GitHub repository.
2. Push this folder to the repository.
3. In GitHub, open `Settings` > `Pages`.
4. Set `Source` to `Deploy from a branch`.
5. Choose the `main` branch and `/root` folder.
6. Save. GitHub will publish the site and show the live URL.

## Project Structure

```text
.
├── index.html
├── styles.css
├── script.js
├── server.js
└── README.md
```
