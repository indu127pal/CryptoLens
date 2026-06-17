import clsx from "clsx";

interface Props {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
  icon: string;
  gradient?: string;
}

export function PortfolioSummaryCard({ label, value, sub, positive, icon, gradient }: Props) {
  return (
    <div className="card-hover relative overflow-hidden">
      {/* Background accent */}
      <div className={clsx(
        "absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 blur-2xl -translate-y-6 translate-x-6",
        gradient ?? "bg-brand"
      )} />

      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <span className="text-lg opacity-70">{icon}</span>
        </div>

        <p className="text-2xl font-bold mono tracking-tight">{value}</p>

        {sub && (
          <p className={clsx(
            "text-xs font-medium mt-1.5 flex items-center gap-1",
            positive === undefined ? "text-gray-500"
              : positive ? "text-up" : "text-down"
          )}>
            {positive !== undefined && (positive ? "▲" : "▼")}
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}
