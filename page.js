'use client'

export default function MetricCard({ label, value, sub, variant = 'default' }) {
  const styles = {
    default: 'bg-slate-50 border-slate-200',
    blue: 'bg-brand-50 border-brand-200',
    green: 'bg-emerald-50 border-emerald-200',
    red: 'bg-red-50 border-red-200',
    amber: 'bg-amber-50 border-amber-200',
  }
  const textStyles = {
    default: 'text-slate-700',
    blue: 'text-brand-700',
    green: 'text-emerald-700',
    red: 'text-red-600',
    amber: 'text-amber-700',
  }
  return (
    <div className={`rounded-xl border p-4 ${styles[variant]}`}>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-xl font-semibold ${textStyles[variant]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  )
}
