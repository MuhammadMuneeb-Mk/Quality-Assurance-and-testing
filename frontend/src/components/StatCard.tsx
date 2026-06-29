import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number;
  icon: ReactNode;
  tone: 'slate' | 'emerald' | 'amber' | 'rose';
}

const TONES: Record<StatCardProps['tone'], { icon: string; ring: string }> = {
  slate: { icon: 'bg-slate-100 text-slate-600', ring: 'hover:ring-slate-200' },
  emerald: { icon: 'bg-emerald-100 text-emerald-600', ring: 'hover:ring-emerald-200' },
  amber: { icon: 'bg-amber-100 text-amber-600', ring: 'hover:ring-amber-200' },
  rose: { icon: 'bg-rose-100 text-rose-600', ring: 'hover:ring-rose-200' },
};

export function StatCard({ label, value, icon, tone }: StatCardProps) {
  const palette = TONES[tone];
  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-transparent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${palette.ring}`}
    >
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${palette.icon}`}>
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</span>
        <span className="text-xs font-medium text-slate-500 sm:text-sm">{label}</span>
      </div>
    </div>
  );
}
