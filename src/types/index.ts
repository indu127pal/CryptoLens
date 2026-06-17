export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency?: number;
  total_volume: number;
  sparkline_in_7d?: { price: number[] };
}

export interface PortfolioHolding {
  coinId: string;
  symbol: string;
  name: string;
  image: string;
  quantity: number;
  avgBuyPrice: number;
}

export interface PortfolioAsset extends PortfolioHolding {
  currentPrice: number;
  currentValue: number;
  costBasis: number;
  pnl: number;
  pnlPercent: number;
  priceChange24h: number;
  allocation: number;
}

export interface PricePoint {
  timestamp: number;
  price: number;
}

export interface WalletBalance {
  address: string;
  chainId: number;
  balances: { symbol: string; balance: string; usdValue: number }[];
}

export type TimeRange = "1D" | "7D" | "30D" | "90D" | "1Y";
