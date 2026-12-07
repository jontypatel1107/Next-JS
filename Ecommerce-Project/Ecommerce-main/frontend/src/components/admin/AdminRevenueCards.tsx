import { getAdminRevenueStats } from "@/backend/services/stats.service";

export default async function AdminRevenueCards() {
  const revenue = await getAdminRevenueStats();

  const cards = [
    { label: "Today's Revenue", value: revenue.today, highlight: true },
    { label: "Yesterday's Revenue", value: revenue.yesterday, highlight: false },
    { label: "This Week", value: revenue.thisWeek, highlight: false },
    { label: "Last Week", value: revenue.lastWeek, highlight: false },
    { label: "All-Time Net Revenue", value: revenue.total, highlight: false },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border p-5 ${
            card.highlight
              ? "border-[#B84426]/30 bg-[#B84426]/5"
              : "border-stone-200 bg-white"
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {card.label}
          </p>
          <p
            className={`mt-2 tabular-nums text-2xl font-bold ${
              card.value < 0 ? "text-red-600" : "text-slate-900"
            }`}
          >
            ₹{card.value.toLocaleString("en-IN")}
          </p>
        </div>
      ))}
    </div>
  );
}
