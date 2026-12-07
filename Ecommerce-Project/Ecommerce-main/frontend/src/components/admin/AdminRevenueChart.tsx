import { getLast7DaysRevenue } from "@/backend/services/stats.service";

export default async function AdminRevenueChart() {
  const days = await getLast7DaysRevenue();
  const maxAbs = Math.max(1, ...days.map((d) => Math.abs(d.amount)));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-sans text-base font-bold text-slate-900">
            7-Day Revenue Pulse
          </h2>
          <p className="text-xs text-slate-500">
            Net COD ledger entries (Delivered sales minus approved refunds)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-7 items-end gap-3 pt-4" style={{ height: 180 }}>
        {days.map((day) => {
          const pct = Math.max(6, Math.round((Math.abs(day.amount) / maxAbs) * 100));
          const isNegative = day.amount < 0;
          return (
            <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
              <span className="tabular-nums text-[10px] font-semibold text-slate-600">
                ₹{day.amount.toLocaleString("en-IN")}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  title={`${day.date}: ₹${day.amount.toLocaleString("en-IN")}`}
                  className={`w-full max-w-[38px] rounded-t-md transition-all ${
                    day.amount === 0
                      ? "bg-slate-200"
                      : isNegative
                      ? "bg-red-500"
                      : "bg-[#B84426]"
                  }`}
                  style={{ height: `${day.amount === 0 ? 6 : pct}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{day.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
