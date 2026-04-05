// ─── Barème IR 2024 (1 part, sans QF) ───────────────────────────────────────
export function calcIR(revenuNet) {
  const r = Math.max(0, revenuNet)
  if (r <= 11294) return 0
  if (r <= 28797) return Math.round((r - 11294) * 0.11)
  if (r <= 82341) return Math.round(17503 * 0.11 + (r - 28797) * 0.30)
  if (r <= 177106) return Math.round(17503 * 0.11 + 53544 * 0.30 + (r - 82341) * 0.41)
  return Math.round(17503 * 0.11 + 53544 * 0.30 + 94765 * 0.41 + (r - 177106) * 0.45)
}

// Taux marginal d'IR
export function tmiBNC(revenuNet) {
  if (revenuNet <= 11294) return 0
  if (revenuNet <= 28797) return 11
  if (revenuNet <= 82341) return 30
  if (revenuNet <= 177106) return 41
  return 45
}

// ─── Annuité emprunt ─────────────────────────────────────────────────────────
export function calcAnnuite(capital, tauxAnnuel, dureeAns) {
  if (!capital || !dureeAns) return 0
  const tm = tauxAnnuel / 100 / 12
  const n = dureeAns * 12
  if (tm === 0) return capital / dureeAns
  return (capital * (tm * Math.pow(1 + tm, n)) / (Math.pow(1 + tm, n) - 1)) * 12
}

// ─── Simulation BNC (année de référence) ─────────────────────────────────────
export function simulateBNC(d) {
  const totalCharges = d.totalCharges || (
    d.achats + d.fraisPersonnel + d.chargesSocSalaries +
    d.loyers + d.entretienReparations + d.petitOutillage +
    d.chauffageEau + d.honoraires + d.assurances +
    d.fraisVehicules + d.autresDeplacements + d.chargesSocPerso +
    d.fraisReception + d.fournituresBureau + d.fraisActes +
    d.cotisationsSyndicales + d.autresFrais + d.fraisFinanciers +
    d.amortissements
  )

  const benefice = d.beneficeFiscal || Math.max(0, d.recettesNettes - totalCharges)
  const ir = calcIR(benefice)
  const tmi = tmiBNC(benefice)
  const netDisponible = benefice - ir

  return {
    recettesNettes: d.recettesNettes,
    totalCharges,
    chargesSocPerso: d.chargesSocPerso,
    cotisationsMadelin: d.cotisationsMadelin,
    amortissements: d.amortissements,
    benefice,
    ir,
    tmi,
    netDisponible,
    tauxEffectif: benefice > 0 ? Math.round(ir / benefice * 100) : 0,
  }
}

// ─── Simulation SEL (SELARL ou SELAS) ────────────────────────────────────────
export function simulateSEL(d, p, annee = 0) {
  const {
    remuneration, tauxChargesSoc, typeSEL,
    cessionFonds, montantEmprunt, dureeEmprunt, tauxEmprunt,
    dividendes, tauxIS, tauxIS_plein, seuilIS,
    tauxFlatTax, fraisGestion,
    txCroissanceRecettes,
  } = p

  // Recettes projetées avec croissance
  const croissance = Math.pow(1 + (txCroissanceRecettes || 0) / 100, annee)
  const recettes = Math.round(d.recettesNettes * croissance)

  // SELARL : gérant majoritaire = TNS (cotisations URSSAF + CIPAV/CARMF/etc.)
  // SELAS  : président assimilé salarié (cotisations salariales + patronales)
  const chargesSociales = Math.round(remuneration * (tauxChargesSoc / 100))
  const coutTotalRemun = remuneration + chargesSociales

  // Amortissement fonds libéral (7 ans en général pour fonds libéral médical)
  const dureeAmortFonds = 7
  const amortFonds = annee < dureeAmortFonds ? Math.round(cessionFonds / dureeAmortFonds) : 0

  // Charges structurelles SEL (hors rémunération)
  const chargesStructurelles =
    d.achats + d.fraisPersonnel + d.chargesSocSalaries +
    d.loyers + d.entretienReparations + d.petitOutillage +
    d.chauffageEau + d.honoraires + d.assurances +
    d.fraisVehicules + d.autresDeplacements +
    d.fraisReception + d.fournituresBureau + d.fraisActes +
    d.cotisationsSyndicales + d.autresFrais + d.fraisFinanciers +
    d.amortissements + fraisGestion + amortFonds

  const totalChargesSEL = chargesStructurelles + coutTotalRemun
  const resultatAvantIS = Math.max(0, recettes - totalChargesSEL)

  // IS taux réduit PME (15% jusqu'au seuil, 25% au-delà)
  let IS = 0
  if (resultatAvantIS <= seuilIS) {
    IS = Math.round(resultatAvantIS * tauxIS / 100)
  } else {
    IS = Math.round(seuilIS * tauxIS / 100 + (resultatAvantIS - seuilIS) * tauxIS_plein / 100)
  }

  const resultatNetIS = Math.max(0, resultatAvantIS - IS)

  // Dividendes plafonnés au résultat net
  const dividendesReels = Math.min(dividendes, resultatNetIS)
  const flatTax = Math.round(dividendesReels * (tauxFlatTax / 100))
  const dividendesNets = dividendesReels - flatTax
  const reservesSEL = resultatNetIS - dividendesReels

  // IR sur rémunération
  // SELARL TNS : base IR = rémunération brute (charges déductibles IR)
  // SELAS assimilé salarié : base IR = rémunération brute - part salariale (env. 22%)
  let baseIR
  if (typeSEL === 'SELARL') {
    // TNS : cotisations sociales déductibles de la base IR (env. 70% des charges sont déductibles)
    baseIR = Math.max(0, remuneration - Math.round(chargesSociales * 0.70))
  } else {
    // SELAS assimilé salarié : déduction forfaitaire 10% frais pro
    const partSalariale = Math.round(remuneration * 0.22)
    baseIR = Math.max(0, (remuneration - partSalariale) * 0.90)
  }

  const irRemun = calcIR(baseIR)
  const netRemun = remuneration - (typeSEL === 'SELAS' ? Math.round(remuneration * 0.22) : chargesSociales) - irRemun
  const netTotal = netRemun + dividendesNets

  // Service de la dette (annuité emprunt)
  const annuiteEmprunt = annee < dureeEmprunt ? calcAnnuite(montantEmprunt, tauxEmprunt, dureeEmprunt) : 0
  const tresoApresRemboursement = resultatNetIS - dividendesReels - annuiteEmprunt

  return {
    recettes,
    chargesStructurelles,
    coutTotalRemun,
    chargesSociales,
    totalChargesSEL,
    resultatAvantIS,
    IS,
    resultatNetIS,
    dividendesReels,
    flatTax,
    dividendesNets,
    reservesSEL,
    baseIR,
    irRemun,
    netRemun,
    netTotal,
    annuiteEmprunt,
    tresoApresRemboursement,
    amortFonds,
    tauxEffectifGlobal: netTotal > 0 && recettes > 0 ? Math.round((1 - netTotal / recettes) * 100) : 0,
  }
}

// ─── Projection multi-années ──────────────────────────────────────────────────
export function buildProjection(d, params, nbAnnees = 5) {
  const bnc = simulateBNC(d)
  const years = []
  for (let i = 0; i < nbAnnees; i++) {
    const sel = simulateSEL(d, params, i)
    years.push({
      annee: i + 1,
      label: `Année ${i + 1}`,
      bnc_net: Math.round(bnc.netDisponible * Math.pow(1 + (params.txCroissanceRecettes || 0) / 100, i)),
      sel_net: sel.netTotal,
      sel_reserve: sel.reservesSEL,
      gain: sel.netTotal - Math.round(bnc.netDisponible * Math.pow(1 + (params.txCroissanceRecettes || 0) / 100, i)),
      sel,
    })
  }
  return { bnc, years }
}
