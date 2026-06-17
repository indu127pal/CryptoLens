import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Coin } from "@/types";
import { fetchTopCoins } from "@/lib/api/coingecko";

interface MarketState {
  coins: Coin[];
  status: "idle" | "loading" | "succeeded" | "failed";
  lastUpdated: number | null;
}

const initialState: MarketState = {
  coins: [],
  status: "idle",
  lastUpdated: null,
};

export const loadMarketData = createAsyncThunk("market/load", async () => {
  return fetchTopCoins(1, 100);
});

const marketSlice = createSlice({
  name: "market",
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadMarketData.pending, state => { state.status = "loading"; })
      .addCase(loadMarketData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.coins = action.payload;
        state.lastUpdated = Date.now();
      })
      .addCase(loadMarketData.rejected, state => { state.status = "failed"; });
  },
});

export default marketSlice.reducer;
