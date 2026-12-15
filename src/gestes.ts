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

/** iOS exige une autorisation, demandée pendant un geste de l'utilisateur. */
export function demanderCapteurs() {
  const DM = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
  return DM.requestPermission?.().catch(() => 'denied') ?? Promise.resolve('granted')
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
