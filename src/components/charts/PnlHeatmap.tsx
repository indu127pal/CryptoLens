"use client";

import type { PortfolioAsset } from "@/types";
import clsx from "clsx";

interface Props { assets: PortfolioAsset[] }

function pnlBg(pct: number) {
  if (pct >= 30) return "bg-up/40 border-up/30";
  if (pct >= 15) return "bg-up/25 border-up/20";
  if (pct >= 5) return "bg-up/15 border-up/10";
  if (pct >= 0) return "bg-up/8 border-up/5";
  if (pct >= -5) return "bg-down/8 border-down/5";
  if (pct >= -15) return "bg-down/15 border-down/10";
  if (pct >= -30) return "bg-down/25 border-down/20";
  return "bg-down/40 border-down/30";
}

export function PnlHeatmap({ assets }: Props) {
  if (!assets.length) {
    return (
      <div className="h-40 flex flex-col items-center justify-center gap-2">
        <p className="text-gray-600 text-sm">No holdings to display</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {assets.map(a => (
        <div
          key={a.coinId}
          className={clsx(
            "rounded-xl p-3 text-center border transition-transform hover:scale-105 cursor-default",
            pnlBg(a.pnlPercent)
          )}
        >
          <p className="font-bold text-sm text-gray-100">{a.symbol.toUpperCase()}</p>
          <p className={clsx("text-xs font-semibold mt-0.5 mono", a.pnlPercent >= 0 ? "text-up" : "text-down")}>
            {a.pnlPercent >= 0 ? "+" : ""}{a.pnlPercent.toFixed(2)}%
          </p>
          <p className="text-xs text-gray-500 mt-0.5 mono">
            ${a.currentValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
        </div>
      ))}
    </div>
  );
}
