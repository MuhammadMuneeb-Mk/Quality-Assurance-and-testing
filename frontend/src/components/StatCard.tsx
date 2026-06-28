interface StatCardProps {
  label: string;
  value: number;
  accent: string;
}

export function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className={`text-3xl font-semibold ${accent}`}>{value}</span>
    </div>
  );
}
