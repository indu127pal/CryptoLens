"use client";

import { useAppSelector } from "@/lib/hooks";
import Image from "next/image";
import clsx from "clsx";

export function Ticker() {
  const coins = useAppSelector(s => s.market.coins).slice(0, 20);
  if (!coins.length) return null;

  const items = [...coins, ...coins]; // doubled for seamless loop

  return (
    <div className="border-b border-surface-border bg-surface-card/50 overflow-hidden">
      <div className="flex animate-ticker whitespace-nowrap">
        {items.map((coin, i) => {
          const up = coin.price_change_percentage_24h >= 0;
          return (
            <span key={`${coin.id}-${i}`} className="inline-flex items-center gap-2 px-5 py-2 text-xs">
              <Image src={coin.image} alt={coin.name} width={16} height={16} className="rounded-full" />
              <span className="font-semibold text-gray-300">{coin.symbol.toUpperCase()}</span>
              <span className="mono text-gray-300">${coin.current_price.toLocaleString()}</span>
              <span className={clsx("font-medium", up ? "text-up" : "text-down")}>
                {up ? "▲" : "▼"} {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
              </span>
              <span className="text-surface-border pl-3">|</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
