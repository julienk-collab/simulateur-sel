'use client'

export default function InputField({ label, value, onChange, type = 'number', suffix, help, min, max, step = 'any' }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type={type}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={e => onChange(type === 'number' ? (parseFloat(e.target.value) || 0) : e.target.value)}
          className="input-field"
        />
        {suffix && <span className="text-sm text-slate-400 whitespace-nowrap min-w-[24px]">{suffix}</span>}
      </div>
      {help && <p className="text-xs text-slate-400 mt-1">{help}</p>}
    </div>
  )
}
