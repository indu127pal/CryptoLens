"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { PortfolioAsset } from "@/types";

const COLORS = ["#06d6a0", "#4cc9f0", "#7c5cff", "#ffd166", "#ff6b6b", "#c77dff", "#f77f00", "#4361ee"];

interface Props { assets: PortfolioAsset[] }

export function AllocationPieChart({ assets }: Props) {
  if (!assets.length) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center gap-2">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-surface-border flex items-center justify-center text-2xl opacity-30">◎</div>
        <p className="text-gray-600 text-sm">Add assets to see allocation</p>
      </div>
    );
  }

  const data = assets.map(a => ({
    name: a.symbol.toUpperCase(),
    value: parseFloat(a.currentValue.toFixed(2)),
    allocation: a.allocation,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={85}
            paddingAngle={3}
            strokeWidth={0}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.9} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val: number) => [`$${val.toLocaleString()}`, "Value"]}
            contentStyle={{
              background: "#0d1220",
              border: "1px solid #ffffff0d",
              borderRadius: 12,
              fontSize: 12,
              boxShadow: "0 8px 32px #00000060",
            }}
            cursor={false}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-gray-400 truncate">{d.name}</span>
            <span className="text-gray-600 ml-auto">{d.allocation.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
