import axios from "axios";
import type { Coin, PricePoint } from "@/types";

const BASE = "https://api.coingecko.com/api/v3";

// Simple in-memory cache with 30s TTL
const cache = new Map<string, { data: unknown; ts: number }>();
const TTL = 30_000;

async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  const key = path + JSON.stringify(params ?? {});
  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < TTL) return hit.data as T;

  const { data } = await axios.get<T>(`${BASE}${path}`, { params });
  cache.set(key, { data, ts: Date.now() });
  return data;
}

export async function fetchTopCoins(page = 1, perPage = 50): Promise<Coin[]> {
  return get<Coin[]>("/coins/markets", {
    vs_currency: "usd",
    order: "market_cap_desc",
    per_page: String(perPage),
    page: String(page),
    sparkline: "true",
    price_change_percentage: "7d",
  });
}

export async function fetchCoinHistory(
  coinId: string,
  days: number
): Promise<PricePoint[]> {
  const raw = await get<{ prices: [number, number][] }>(
    `/coins/${coinId}/market_chart`,
    { vs_currency: "usd", days: String(days) }
  );
  return raw.prices.map(([timestamp, price]) => ({ timestamp, price }));
}

export async function fetchCoinDetails(coinId: string) {
  return get<{ id: string; name: string; symbol: string; image: { large: string }; market_data: Record<string, unknown> }>(
    `/coins/${coinId}`,
    { localization: "false", tickers: "false", community_data: "false" }
  );
}

export async function searchCoins(query: string) {
  const data = await get<{ coins: { id: string; name: string; symbol: string; large: string }[] }>(
    "/search",
    { query }
  );
  return data.coins.slice(0, 10);
}
