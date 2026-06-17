import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";
import { useMemo, useEffect, useState } from "react";
import type { PortfolioAsset, TimeRange } from "@/types";
import { fetchCoinHistory } from "./api/coingecko";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (s: RootState) => T) => useSelector(selector);

export function usePortfolioAssets(): PortfolioAsset[] {
  const holdings = useAppSelector(s => s.portfolio.holdings);
  const coins = useAppSelector(s => s.market.coins);

  return useMemo(() => {
    const totalValue = holdings.reduce((sum, h) => {
      const coin = coins.find(c => c.id === h.coinId);
      return sum + (coin ? coin.current_price * h.quantity : 0);
    }, 0);

    return holdings.map(h => {
      const coin = coins.find(c => c.id === h.coinId);
      const currentPrice = coin?.current_price ?? 0;
      const currentValue = currentPrice * h.quantity;
      const costBasis = h.avgBuyPrice * h.quantity;
      const pnl = currentValue - costBasis;
      const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

      return {
        ...h,
        currentPrice,
        currentValue,
        costBasis,
        pnl,
        pnlPercent,
        priceChange24h: coin?.price_change_percentage_24h ?? 0,
        allocation: totalValue > 0 ? (currentValue / totalValue) * 100 : 0,
      };
    });
  }, [holdings, coins]);
}

const RANGE_DAYS: Record<TimeRange, number> = { "1D": 1, "7D": 7, "30D": 30, "90D": 90, "1Y": 365 };

export function useCoinHistory(coinId: string, range: TimeRange) {
  const [data, setData] = useState<{ timestamp: number; price: number }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!coinId) return;
    setLoading(true);
    fetchCoinHistory(coinId, RANGE_DAYS[range])
      .then(setData)
      .finally(() => setLoading(false));
  }, [coinId, range]);

  return { data, loading };
}
