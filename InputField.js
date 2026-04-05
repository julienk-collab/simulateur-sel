'use client'
import InputField from './InputField'

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0)

export default function ParamsStep({ extracted, params, setParams, onNext, onBack }) {
  const set = (key) => (val) => setParams(p => ({ ...p, [key]: val }))

  const Section = ({ title, children }) => (
    <div className="card p-5">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  )

  return (
    <div>
      {/* Données extraites */}
      <div className="card p-4 mb-6 bg-brand-50 border-brand-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-semibold text-slate-800">{extracted.nom}</p>
            <p className="text-xs text-slate-500">{extracted.activite} · SIRET {extracted.siret} · Année {extracted.annee}</p>
          </div>
          <button onClick={onBack} className="btn-secondary text-xs py-1.5 px-3">← Changer</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['Recettes nettes', extracted.recettesNettes],
            ['Charges sociales', extracted.chargesSocPerso],
            ['Amortissements', extracted.amortissements],
            ['Bénéfice fiscal', extracted.beneficeFiscal],
          ].map(([l, v]) => (
            <div key={l} className="bg-white rounded-xl p-3 border border-brand-100">
              <p className="text-xs text-slate-500 mb-0.5">{l}</p>
              <p className="text-sm font-semibold text-brand-700">{fmt(v)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {/* Type SEL */}
        <div className="card p-5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Type de société</h3>
          <div className="grid grid-cols-2 gap-3">
            {['SELARL', 'SELAS'].map(type => (
              <button
                key={type}
                onClick={() => {
                  set('typeSEL')(type)
                  // Ajuster le taux charges sociales selon le type
                  set('tauxChargesSoc')(type === 'SELARL' ? 35 : 55)
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all
                  ${params.typeSEL === type ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white hover:border-slate-300'}
                `}
              >
                <p className={`font-semibold text-sm ${params.typeSEL === type ? 'text-brand-700' : 'text-slate-700'}`}>{type}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {type === 'SELARL' ? 'Gérant majoritaire · TNS · Cotisations URSSAF TNS + CARMF/CIPAV (~35%)' : 'Président assimilé salarié · Cotisations salariales + patronales (~55%)'}
                </p>
              </button>
            ))}
          </div>
        </div>

        <Section title="Rémunération & charges sociales">
          <InputField label="Rémunération annuelle brute du gérant" value={params.remuneration} onChange={set('remuneration')} suffix="€" help="Salaire brut versé par la SEL" />
          <InputField label="Taux de charges sociales" value={params.tauxChargesSoc} onChange={set('tauxChargesSoc')} suffix="%" help={params.typeSEL === 'SELARL' ? 'TNS : ~35% (URSSAF + caisse de retraite)' : 'Assimilé salarié : ~55% (charges salariales + patronales)'} />
        </Section>

        <Section title="Cession du fonds libéral & financement">
          <InputField label="Valeur de cession du fonds libéral" value={params.cessionFonds} onChange={set('cessionFonds')} suffix="€" />
          <InputField label="Montant de l'emprunt bancaire SEL" value={params.montantEmprunt} onChange={set('montantEmprunt')} suffix="€" />
          <InputField label="Durée de l'emprunt" value={params.dureeEmprunt} onChange={set('dureeEmprunt')} suffix="ans" min={1} max={15} />
          <InputField label="Taux d'intérêt annuel" value={params.tauxEmprunt} onChange={set('tauxEmprunt')} suffix="%" help="Taux fixe ou variable" />
        </Section>

        <Section title="Fiscalité IS & dividendes">
          <InputField label="Taux IS réduit PME" value={params.tauxIS} onChange={set('tauxIS')} suffix="%" help="15% jusqu'au seuil (42 500 € en 2024)" />
          <InputField label="Seuil IS taux réduit" value={params.seuilIS} onChange={set('seuilIS')} suffix="€" />
          <InputField label="Taux IS plein" value={params.tauxIS_plein} onChange={set('tauxIS_plein')} suffix="%" help="25% au-delà du seuil" />
          <InputField label="Dividendes annuels à verser" value={params.dividendes} onChange={set('dividendes')} suffix="€" />
          <InputField label="Taux flat tax dividendes (PFU)" value={params.tauxFlatTax} onChange={set('tauxFlatTax')} suffix="%" help="30% par défaut (12,8% IR + 17,2% PS)" />
          <InputField label="Frais comptabilité / gestion SEL" value={params.fraisGestion} onChange={set('fraisGestion')} suffix="€" help="Frais supplémentaires liés à la structure SEL" />
        </Section>

        <Section title="Projection multi-années">
          <InputField label="Taux de croissance annuel des recettes" value={params.txCroissanceRecettes} onChange={set('txCroissanceRecettes')} suffix="%" help="0% = recettes stables, 2% = légère croissance" />
          <InputField label="Nombre d'années de projection" value={params.nbAnnees} onChange={set('nbAnnees')} min={1} max={10} help="Entre 1 et 10 ans" />
        </Section>
      </div>

      <button onClick={onNext} className="btn-primary w-full mt-6 py-3">
        Générer le prévisionnel →
      </button>
    </div>
  )
}
