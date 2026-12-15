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
