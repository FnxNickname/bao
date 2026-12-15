// Détecteur expérimental : énergie sonore soutenue, non une classification certaine du souffle.
export async function ecouterSouffle(seuil: () => number, mesure: (rms: number) => void, detection: (rms: number) => void, erreur: (message: string) => void) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone indisponible : HTTPS et permission nécessaires.')
  const flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false })
  let contexte: AudioContext | undefined
  let frame = 0
  let actif = true
  const stop = () => { actif = false; cancelAnimationFrame(frame); flux.getTracks().forEach(p => p.stop()); if (contexte && contexte.state !== 'closed') void contexte.close().catch(() => {}) }
  try {
    contexte = new AudioContext(); await contexte.resume()
    const analyse = contexte.createAnalyser(); analyse.fftSize = 1024
    contexte.createMediaStreamSource(flux).connect(analyse)
    const echantillons = new Float32Array(analyse.fftSize)
    let debut: number | null = null, verrou = false
    const boucle = (t: number) => {
      if (!actif) return
      analyse.getFloatTimeDomainData(echantillons)
      const rms = Math.sqrt(echantillons.reduce((s, v) => s + v * v, 0) / echantillons.length)
      mesure(rms)
      if (rms >= seuil()) {
        debut ??= t
        if (!verrou && t - debut >= 350) { verrou = true; detection(rms) }
      } else if (rms < seuil() * .75) { debut = null; verrou = false }
      else if (!verrou) { debut = null }
      frame = requestAnimationFrame(boucle)
    }
    flux.getAudioTracks().forEach(p => p.addEventListener('ended', () => { if (actif) { stop(); erreur('Le microphone a été interrompu.') } }))
    frame = requestAnimationFrame(boucle)
    return stop
  } catch (e) { stop(); throw e }
}
