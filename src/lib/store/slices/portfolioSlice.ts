import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { PortfolioHolding } from "@/types";

interface PortfolioState {
  holdings: PortfolioHolding[];
}

const STORAGE_KEY = "cryptolens_portfolio";

function loadFromStorage(): PortfolioHolding[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const initialState: PortfolioState = {
  holdings: [],
};

const portfolioSlice = createSlice({
  name: "portfolio",
  initialState,
  reducers: {
    initHoldings(state) {
      state.holdings = loadFromStorage();
    },
    addHolding(state, action: PayloadAction<PortfolioHolding>) {
      const existing = state.holdings.find(h => h.coinId === action.payload.coinId);
      if (existing) {
        const totalCost = existing.quantity * existing.avgBuyPrice + action.payload.quantity * action.payload.avgBuyPrice;
        existing.quantity += action.payload.quantity;
        existing.avgBuyPrice = totalCost / existing.quantity;
      } else {
        state.holdings.push(action.payload);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.holdings));
    },
    removeHolding(state, action: PayloadAction<string>) {
      state.holdings = state.holdings.filter(h => h.coinId !== action.payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.holdings));
    },
    updateHolding(state, action: PayloadAction<{ coinId: string; quantity: number; avgBuyPrice: number }>) {
      const h = state.holdings.find(h => h.coinId === action.payload.coinId);
      if (h) {
        h.quantity = action.payload.quantity;
        h.avgBuyPrice = action.payload.avgBuyPrice;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.holdings));
      }
    },
  },
});

export const { initHoldings, addHolding, removeHolding, updateHolding } = portfolioSlice.actions;
export default portfolioSlice.reducer;
