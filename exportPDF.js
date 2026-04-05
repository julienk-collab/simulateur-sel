'use client'
import { useState } from 'react'
import StepIndicator from '@/components/StepIndicator'
import UploadStep from '@/components/UploadStep'
import ParamsStep from '@/components/ParamsStep'
import ResultsStep from '@/components/ResultsStep'
import { buildProjection } from '@/lib/compute'

const DEFAULT_PARAMS = {
  typeSEL: 'SELARL',
  remuneration: 80000,
  tauxChargesSoc: 35,
  cessionFonds: 300000,
  montantEmprunt: 300000,
  dureeEmprunt: 7,
  tauxEmprunt: 4.5,
  dividendes: 50000,
  tauxIS: 15,
  seuilIS: 42500,
  tauxIS_plein: 25,
  tauxFlatTax: 30,
  fraisGestion: 3500,
  txCroissanceRecettes: 0,
  nbAnnees: 5,
}

export default function Home() {
  const [step, setStep] = useState('upload')
  const [extracted, setExtracted] = useState(null)
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [projection, setProjection] = useState(null)

  const handleExtracted = (data) => {
    setExtracted(data)
    // Pré-remplir la cession fonds avec une estimation (1.5x recettes annuelles)
    setParams(p => ({
      ...p,
      cessionFonds: Math.round(data.recettesNettes * 1.2 / 10000) * 10000,
      montantEmprunt: Math.round(data.recettesNettes * 1.2 / 10000) * 10000,
    }))
    setStep('params')
  }

  const handleGenerate = () => {
    const proj = buildProjection(extracted, params, params.nbAnnees)
    setProjection(proj)
    setStep('results')
  }

  const handleExport = async () => {
    const { exportPDF } = await import('@/lib/exportPDF')
    await exportPDF(extracted, params, projection)
  }

  const handleReset = () => {
    setStep('upload')
    setExtracted(null)
    setProjection(null)
    setParams(DEFAULT_PARAMS)
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 leading-none">SimuSEL</p>
              <p className="text-xs text-slate-400">BNC → SELARL / SELAS</p>
            </div>
          </div>
          {step !== 'upload' && (
            <button onClick={handleReset} className="text-xs text-slate-400 hover:text-slate-600 transition-colors">
              Nouvelle simulation ↻
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <StepIndicator current={step} />

        {step === 'upload' && <UploadStep onExtracted={handleExtracted} />}
        {step === 'params' && (
          <ParamsStep
            extracted={extracted}
            params={params}
            setParams={setParams}
            onNext={handleGenerate}
            onBack={() => setStep('upload')}
          />
        )}
        {step === 'results' && projection && (
          <ResultsStep
            extracted={extracted}
            params={params}
            projection={projection}
            onBack={() => setStep('params')}
            onExport={handleExport}
          />
        )}
      </div>
    </main>
  )
}
