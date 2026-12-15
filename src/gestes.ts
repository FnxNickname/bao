// Détection des gestes à partir des capteurs du téléphone.

export const SEUIL_SECOUSSE = 12 // m/s², accélération hors gravité
export const PAUSE_ENTRE_SECOUSSES = 250 // ms, un aller-retour ne compte qu'une fois

/** Renvoie une fonction qui dit, pour chaque mesure, si une nouvelle secousse vient d'être détectée. */
export function detecteurSecousse(seuil = SEUIL_SECOUSSE, pause = PAUSE_ENTRE_SECOUSSES) {
  let derniere = -Infinity
  return (intensite: number, t: number) => {
    if (intensite < seuil || t - derniere < pause) return false
    derniere = t
    return true
  }
}

export const INCLINAISON_COUCHE = 150 // °, |beta| ≈ 180 quand l'écran est face contre la table
export const DUREE_COUCHE = 2000 // ms à rester couché avant de dormir

/** Renvoie une fonction qui dit, pour chaque mesure, si BAO vient de rester couché assez longtemps. */
export function detecteurCouche(duree = DUREE_COUCHE, inclinaison = INCLINAISON_COUCHE) {
  let debut: number | null = null
  return (beta: number, t: number) => {
    if (Math.abs(beta) < inclinaison) return (debut = null), false
    debut ??= t
    if (t - debut < duree) return false
    debut = Infinity // une seule fois tant qu'il reste couché
    return true
  }
}

export const AMPLITUDE_BERCEMENT = 2 // m/s² de gravité entre deux balancements (≈ 12° d'inclinaison)
export const PAUSE_BERCEMENT = 400 // ms : plus rapide, c'est secouer, pas bercer

/** Compte les balancements : chaque changement de sens d'au moins `amplitude`, pas trop rapide. */
export function detecteurBercement(amplitude = AMPLITUDE_BERCEMENT, pause = PAUSE_BERCEMENT) {
  let extreme: number | null = null
  let sens = 0
  let dernier = -Infinity
  return (valeur: number, t: number) => {
    if (extreme === null) return (extreme = valeur), false
    if ((valeur - extreme) * sens > 0) return (extreme = valeur), false // continue dans le même sens
    if (Math.abs(valeur - extreme) < amplitude) return false // petit tremblement
    sens = Math.sign(valeur - extreme)
    extreme = valeur
    const assezLent = t - dernier >= pause
    dernier = t
    return assezLent
  }
}

/** Appelle `surBalancement` à chaque balancement.
 *  On suit la gravité sur les deux axes de l'écran (x et y) : ça marche que BAO soit tenu
 *  debout ou couché dans les bras, sans le blocage des angles quand le téléphone est vertical. */
export function ecouterBercements(surBalancement: () => void) {
  const surX = detecteurBercement()
  const surY = detecteurBercement()
  let lisse: { x: number; y: number } | null = null
  let dernier = -Infinity
  const ecoute = (e: DeviceMotionEvent) => {
    const g = e.accelerationIncludingGravity
    if (g?.x == null || g.y == null) return
    // lissage : on garde le mouvement lent, on enlève les tremblements de la main
    lisse = lisse ? { x: 0.8 * lisse.x + 0.2 * g.x, y: 0.8 * lisse.y + 0.2 * g.y } : { x: g.x, y: g.y }
    const { x: lisseX, y: lisseY } = lisse
    const balance = surX(lisseX, e.timeStamp) || surY(lisseY, e.timeStamp)
    if (!balance || e.timeStamp - dernier < PAUSE_BERCEMENT) return
    dernier = e.timeStamp
    surBalancement()
  }
  addEventListener('devicemotion', ecoute)
  return () => removeEventListener('devicemotion', ecoute)
}

type AvecPermission = { requestPermission?: () => Promise<string> }
/** iOS exige une autorisation pour chaque capteur, demandée pendant un geste de l'utilisateur. */
export function demanderCapteurs() {
  for (const Capteur of [DeviceMotionEvent, DeviceOrientationEvent] as unknown as AvecPermission[]) {
    Capteur.requestPermission?.().catch(() => {})
  }
}

/** Appelle `surCouche` quand BAO est posé écran contre la table pendant DUREE_COUCHE. */
export function ecouterCouche(surCouche: () => void) {
  const estCouche = detecteurCouche()
  const ecoute = (e: DeviceOrientationEvent) => {
    if (e.beta !== null && estCouche(e.beta, e.timeStamp)) surCouche()
  }
  addEventListener('deviceorientation', ecoute)
  return () => removeEventListener('deviceorientation', ecoute)
}

/** Appelle `surSecousse` à chaque secousse. Renvoie la fonction pour arrêter l'écoute. */
export function ecouterSecousses(surSecousse: () => void) {
  const estSecousse = detecteurSecousse()
  const ecoute = (e: DeviceMotionEvent) => {
    const a = e.acceleration
    if (!a) return
    const intensite = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0)
    if (estSecousse(intensite, e.timeStamp)) surSecousse()
  }
  addEventListener('devicemotion', ecoute)
  return () => removeEventListener('devicemotion', ecoute)
}
