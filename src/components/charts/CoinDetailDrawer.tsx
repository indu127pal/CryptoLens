"use client";

import { useState } from "react";
import Image from "next/image";
import type { Coin, TimeRange } from "@/types";
import { useCoinHistory } from "@/lib/hooks";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import clsx from "clsx";
import { Skeleton } from "@/components/ui/Skeleton";

const RANGES: TimeRange[] = ["1D", "7D", "30D", "90D", "1Y"];

interface Props { coin: Coin; onClose: () => void }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-4 py-2.5 shadow-card text-sm">
      <p className="text-gray-500 text-xs mb-0.5">{label}</p>
      <p className="font-bold mono">${payload[0].value.toLocaleString()}</p>
    </div>
  );
}

export function CoinDetailDrawer({ coin, onClose }: Props) {
  const [range, setRange] = useState<TimeRange>("7D");
  const { data, loading } = useCoinHistory(coin.id, range);

  const chartData = data.map(d => ({
    t: range === "1D"
      ? new Date(d.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : new Date(d.timestamp).toLocaleDateString([], { month: "short", day: "numeric" }),
    price: parseFloat(d.price.toFixed(2)),
  }));

  const up = coin.price_change_percentage_24h >= 0;
  const color = up ? "#10b981" : "#ef4444";

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in" />
      <div
        className="relative bg-surface-card border border-surface-border rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-card-hover animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <Image src={coin.image} alt={coin.name} width={44} height={44} className="rounded-full" />
            <div>
              <h2 className="font-bold text-lg text-gray-100">{coin.name}</h2>
              <p className="text-gray-500 text-xs mono">{coin.symbol.toUpperCase()} · Rank #{coin.market_cap_rank}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-bold text-2xl mono">${coin.current_price.toLocaleString()}</p>
              <span className={up ? "badge-up" : "badge-down"}>
                {up ? "+" : ""}{coin.price_change_percentage_24h.toFixed(2)}% (24h)
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-surface-elevated border border-surface-border flex items-center justify-center text-gray-400 hover:text-gray-100 transition-colors text-sm"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Chart */}
        <div className="p-5">
          <div className="flex gap-1 mb-5 bg-surface-elevated border border-surface-border rounded-lg p-1 w-fit">
            {RANGES.map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={clsx(
                  "px-3 py-1 rounded-md text-xs font-medium transition-all duration-150",
                  range === r ? "bg-brand/20 text-brand" : "text-gray-500 hover:text-gray-300"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#4b5563" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis
                  tick={{ fontSize: 10, fill: "#4b5563" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`}
                  width={52}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: "4 2" }} />
                <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill="url(#gd)" dot={false} activeDot={{ r: 4, fill: color, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Stats grid */}
        <div className="px-5 pb-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Market Cap", value: `$${(coin.market_cap / 1e9).toFixed(2)}B` },
            { label: "24h Volume", value: `$${(coin.total_volume / 1e6).toFixed(2)}M` },
            { label: "7d Change", value: `${(coin.price_change_percentage_7d_in_currency ?? 0) >= 0 ? "+" : ""}${(coin.price_change_percentage_7d_in_currency ?? 0).toFixed(2)}%` },
            { label: "Vol / MCap", value: `${((coin.total_volume / coin.market_cap) * 100).toFixed(2)}%` },
          ].map(s => (
            <div key={s.label} className="bg-surface-elevated border border-surface-border rounded-xl p-3">
              <p className="text-gray-600 text-xs mb-1">{s.label}</p>
              <p className="font-semibold text-sm mono text-gray-100">{s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
