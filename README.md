# CryptoLens — Portfolio Tracker

A production-grade crypto & DeFi portfolio tracker built with Next.js 13, TypeScript, and Redux Toolkit. Tracks real-time prices via the CoinGecko API, visualizes P&L with interactive charts, and supports MetaMask wallet integration across EVM chains.

![Next.js](https://img.shields.io/badge/Next.js-13.5-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.2-764abc?style=flat-square&logo=redux)

---

## Features

- **Real-time price feeds** — Fetches top 100 coins from CoinGecko with 30-second cache invalidation and auto-refresh
- **Interactive charts** — Area charts with 1D / 7D / 30D / 90D / 1Y range picker, dynamic colour (green/red), and custom tooltips
- **Portfolio tracking** — Add holdings with quantity and average buy price; P&L, cost basis, and allocation calculated live
- **P&L heatmap** — Colour-coded treemap tiles showing unrealised gain/loss per asset
- **Asset allocation** — Donut chart with per-asset percentage breakdown
- **Market explorer** — Sortable table of 100 coins with 7-day sparklines, 24h/7d change badges, and a coin detail drawer
- **Top movers** — Separate gainers and losers panels with mini sparkline per coin
- **Live price ticker** — Animated marquee across the top of every page
- **MetaMask wallet** — Connect via `eth_requestAccounts`, displays native token balance and active chain
- **PWA** — Service worker via `next-pwa`, installable with offline capability
- **Skeleton loaders** — Shimmer placeholders while market data loads
- **Responsive** — Mobile hamburger menu, responsive grid layouts

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 13 (App Router) |
| Language | TypeScript 5 |
| State management | Redux Toolkit |
| Styling | Tailwind CSS 3 |
| Charts | Recharts |
| Data | CoinGecko REST API |
| HTTP client | Axios (with in-memory cache) |
| PWA | next-pwa |
| Fonts | Inter + JetBrains Mono (Google Fonts) |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18.15.0
- npm or yarn

### Installation

```bash
git clone https://github.com/indu127pal/cryptolens.git
cd cryptolens
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Dashboard
│   ├── market/page.tsx           # Market explorer
│   ├── portfolio/page.tsx        # Portfolio manager
│   ├── wallet/page.tsx           # MetaMask wallet
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── charts/
│   │   ├── AllocationPieChart.tsx
│   │   ├── CoinDetailDrawer.tsx
│   │   ├── PnlHeatmap.tsx
│   │   └── PortfolioPerformanceChart.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Providers.tsx
│   ├── portfolio/
│   │   ├── PortfolioSummaryCard.tsx
│   │   └── TopMovers.tsx
│   └── ui/
│       ├── Skeleton.tsx
│       └── Ticker.tsx
├── lib/
│   ├── api/
│   │   └── coingecko.ts          # API client with 30s TTL cache
│   ├── hooks.ts                  # usePortfolioAssets, useCoinHistory
│   └── store/
│       ├── index.ts
│       └── slices/
│           ├── marketSlice.ts
│           └── portfolioSlice.ts  # localStorage persistence
└── types/
    └── index.ts
```

---

## Pages

### Dashboard (`/`)
Overview of portfolio value, total P&L, 24h change, and asset count. Includes a price history chart for the primary holding, allocation donut, P&L heatmap, and top market movers.

### Market (`/market`)
Sortable table of the top 100 coins by market cap. Click any column header to sort. Click any row to open a coin detail drawer with an interactive price chart and key stats.

### Portfolio (`/portfolio`)
Add and remove holdings. Each asset shows quantity, average buy price, current price, current value, unrealised P&L, and allocation percentage. Holdings are persisted to `localStorage`.

### Wallet (`/wallet`)
Connect MetaMask to view your native token balance on any supported EVM chain: Ethereum, Polygon, BNB Chain, Arbitrum One, Optimism, and Avalanche.

---

## Data & Caching

All CoinGecko API calls go through a shared in-memory cache (`src/lib/api/coingecko.ts`) with a 30-second TTL. Market data auto-refreshes every 30 seconds via a `setInterval` in the Redux store initializer.

No API key is required — the public CoinGecko API is used. Rate limits apply (~10–30 req/min). For higher throughput a CoinGecko Pro key can be added via an `x-cg-pro-api-key` header.

---

## License

MIT © [Indu Pal](https://github.com/indu127pal)
