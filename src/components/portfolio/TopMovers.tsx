"use client";

import type { Coin } from "@/types";
import Image from "next/image";
import clsx from "clsx";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface Props { coins: Coin[] }

export function TopMovers({ coins }: Props) {
  const gainers = [...coins]
    .filter(c => c.price_change_percentage_24h > 0)
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 4);

  const losers = [...coins]
    .filter(c => c.price_change_percentage_24h < 0)
    .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
    .slice(0, 4);

  return (
    <div className="space-y-4">
      <div>
        <p className="section-title mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-up" />
          Top Gainers
        </p>
        <div className="space-y-1">
          {gainers.map(coin => <MoverRow key={coin.id} coin={coin} />)}
        </div>
      </div>
      <div className="border-t border-surface-border pt-4">
        <p className="section-title mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-down" />
          Top Losers
        </p>
        <div className="space-y-1">
          {losers.map(coin => <MoverRow key={coin.id} coin={coin} />)}
        </div>
      </div>
    </div>
  );
}

function MoverRow({ coin }: { coin: Coin }) {
  const up = coin.price_change_percentage_24h >= 0;
  const sparkData = (coin.sparkline_in_7d?.price ?? []).slice(-20).map(p => ({ p }));

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-hover transition-colors group">
      <Image src={coin.image} alt={coin.name} width={32} height={32} className="rounded-full flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-gray-100">{coin.symbol.toUpperCase()}</p>
        <p className="text-xs text-gray-600 truncate">{coin.name}</p>
      </div>
      {sparkData.length > 0 && (
        <div className="w-16 h-8 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line type="monotone" dataKey="p" stroke={up ? "#10b981" : "#ef4444"} strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="text-right flex-shrink-0 min-w-[80px]">
        <p className="font-semibold text-sm mono">${coin.current_price.toLocaleString()}</p>
        <p className={clsx("text-xs font-medium", up ? "text-up" : "text-down")}>
          {up ? "+" : ""}{coin.price_change_percentage_24h.toFixed(2)}%
        </p>
      </div>
    </div>
  );
}
