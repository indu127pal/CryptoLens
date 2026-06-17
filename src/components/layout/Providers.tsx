"use client";

import { Provider } from "react-redux";
import { store } from "@/lib/store";
import { useEffect } from "react";
import { useAppDispatch } from "@/lib/hooks";
import { initHoldings } from "@/lib/store/slices/portfolioSlice";
import { loadMarketData } from "@/lib/store/slices/marketSlice";

function AppInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(initHoldings());
    dispatch(loadMarketData());

    const interval = setInterval(() => dispatch(loadMarketData()), 30_000);
    return () => clearInterval(interval);
  }, [dispatch]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppInitializer>{children}</AppInitializer>
    </Provider>
  );
}
