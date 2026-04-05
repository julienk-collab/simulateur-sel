'use client'

const steps = [
  { id: 'upload', label: 'Déclaration 2035' },
  { id: 'params', label: 'Paramètres SEL' },
  { id: 'results', label: 'Résultats' },
]

export default function StepIndicator({ current }) {
  const currentIdx = steps.findIndex(s => s.id === current)
  return (
    <div className="flex items-center gap-0 mb-8">
      {steps.map((step, i) => {
        const done = i < currentIdx
        const active = i === currentIdx
        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all
                ${active ? 'bg-brand-600 text-white shadow-md shadow-brand-200' : ''}
                ${done ? 'bg-emerald-500 text-white' : ''}
                ${!active && !done ? 'bg-slate-100 text-slate-400' : ''}
              `}>
                {done ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block
                ${active ? 'text-brand-600' : done ? 'text-emerald-600' : 'text-slate-400'}
              `}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px mx-3 ${done ? 'bg-emerald-300' : 'bg-slate-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
