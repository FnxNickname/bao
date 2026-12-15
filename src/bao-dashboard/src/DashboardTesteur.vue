<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ecouterBercements, ecouterSecousses } from '../../gestes'
import { abonner, effacer, enregistrer, type Detection, type Geste, type Source } from './telemetrie'
import { ecouterSouffle } from './souffle'
const visible = ref(true)
const filtre = ref<Source | 'tous'>('tous')
const events = ref<Detection[]>([])
const gestes: { id: Geste; nom: string; icone: string; info: string }[] = [
  { id: 'bercer', nom: 'Bercer', icone: '↔', info: 'Balancements / gravité' },
  { id: 'souffler', nom: 'Souffler', icone: '≋', info: 'Microphone · expérimental' },
  { id: 'serrer', nom: 'Serrer', icone: '◉', info: 'Appui maintenu · 3 s (test)' },
  { id: 'secouer', nom: 'Secouer', icone: '↯', info: 'Accélération · 12 m/s²' },
]
const liste = computed(() => events.value.filter(e => filtre.value === 'tous' || e.source === filtre.value))
const compte = (id: Geste) => liste.value.filter(e => e.geste === id).length
const dernier = (id: Geste) => liste.value.find(e => e.geste === id)
const heure = (date: string) => new Date(date).toLocaleTimeString('fr-FR')
const libSource: Record<Source, string> = { parcours: 'BAO', capteurs: 'Test capteurs', simulation: 'Simulation' }
const mouvement = ref(false), enCours = ref(false), micro = ref(false), microEnCours = ref(false)
const recu = ref(false), accel = ref<number | null>(null), gx = ref<number | null>(null), gy = ref<number | null>(null)
const rms = ref(0), seuil = ref(.06), maintien = ref(0), tenu = ref(false)
const erreur = ref(''), erreurMicro = ref('')
const stopMouvement: (() => void)[] = []
let stopMicro: (() => void) | undefined, chrono: ReturnType<typeof setInterval> | undefined
let desabonner = () => {}, generation = 0, generationMicro = 0, depart = 0
let dernierPoint = 0
const courbe = ref<number[]>([])
const points = computed(() => courbe.value.map((v, i) => `${i * 300 / 59},${64 - Math.min(v / .25, 1) * 62}`).join(' '))
function lireMouvement(e: DeviceMotionEvent) {
  const a = e.acceleration, g = e.accelerationIncludingGravity
  if (a && [a.x,a.y,a.z].every(v => v !== null)) { accel.value = Math.hypot(a.x!, a.y!, a.z!); recu.value = true }
  if (g?.x != null && g.y != null) { gx.value = g.x; gy.value = g.y; recu.value = true }
}
async function demarrerMouvement() {
  erreur.value = ''; enCours.value = true; const jeton = ++generation
  try {
    if (typeof DeviceMotionEvent === 'undefined') throw new Error('Capteur de mouvement non disponible.')
    const api = DeviceMotionEvent as unknown as {requestPermission?: () => Promise<string>}
    if (api.requestPermission && await api.requestPermission() !== 'granted') throw new Error('Permission mouvement refusée.')
    if (jeton !== generation) return
    recu.value = false; mouvement.value = true
    addEventListener('devicemotion', lireMouvement)
    stopMouvement.push(() => removeEventListener('devicemotion', lireMouvement))
    stopMouvement.push(ecouterBercements(() => enregistrer('bercer', 'capteurs', `Balancement · x=${format(gx.value)} / y=${format(gy.value)} m/s²`)))
    stopMouvement.push(ecouterSecousses(() => enregistrer('secouer', 'capteurs', `Accélération ${format(accel.value)} m/s²`)))
  } catch(e) { if (jeton === generation) { arreterMouvement(); erreur.value = String(e) } }
  finally { if (jeton === generation) enCours.value = false }
}
function arreterMouvement() { ++generation; enCours.value = false; stopMouvement.splice(0).forEach(fn => fn()); mouvement.value = false; recu.value = false; accel.value = gx.value = gy.value = null }
async function demarrerMicro() {
  erreurMicro.value = ''; microEnCours.value = true; const jeton = ++generationMicro
  try {
    const stop = await ecouterSouffle(() => seuil.value, v => {
      rms.value = v; const t = performance.now()
      if (t - dernierPoint >= 80) { dernierPoint = t; courbe.value = [...courbe.value.slice(-59), v] }
    }, v => enregistrer('souffler', 'capteurs', `Candidat souffle · RMS ${v.toFixed(3)}`), message => { micro.value = false; erreurMicro.value = message })
    if (jeton !== generationMicro) { stop(); return }
    stopMicro = stop; micro.value = true
  } catch(e) { if (jeton === generationMicro) erreurMicro.value = String(e) }
  finally { if (jeton === generationMicro) microEnCours.value = false }
}
function arreterMicro() { ++generationMicro; microEnCours.value = false; stopMicro?.(); stopMicro = undefined; micro.value = false; rms.value = 0 }
function debutAppui(e: PointerEvent) {
  if (tenu.value || e.button !== 0) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  tenu.value = true; depart = performance.now(); maintien.value = 0
  chrono = setInterval(() => {
    maintien.value = Math.min(3, (performance.now() - depart) / 1000)
    if (maintien.value >= 3) { clearInterval(chrono); chrono = undefined; enregistrer('serrer', 'capteurs', 'Appui continu ≥ 3 s') }
  }, 50)
}
function finAppui() { clearInterval(chrono); chrono = undefined; tenu.value = false; maintien.value = 0 }
function format(v: number | null) { return v === null ? '—' : v.toFixed(1) }
function fermer() {
  arreterMouvement(); arreterMicro(); finAppui()
  if (location.pathname.replace(/\/+$/, '') === '/dashboard') {
    location.assign('/')
    return
  }
  visible.value = false
}
function masquerSiFond() { if (document.hidden) { arreterMouvement(); arreterMicro(); finAppui() } }
function exporter() {
  const cell = (s: string) => '"' + s.replace(/"/g, '""') + '"'
  const csv = '\ufeff' + ['Date ISO;Geste;Source;Signal', ...liste.value.map(e => [e.date,e.geste,e.source,e.signal].map(cell).join(';'))].join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = 'bao-detections.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}
onMounted(() => { desabonner = abonner(v => events.value = v); document.addEventListener('visibilitychange', masquerSiFond); window.addEventListener('blur', finAppui) })
onUnmounted(() => { fermer(); desabonner(); document.removeEventListener('visibilitychange', masquerSiFond); window.removeEventListener('blur', finAppui) })
</script>
<template>
  <button v-if="!visible" class="bao-launch" @click="visible = true">☷ Testeur <span>{{ events.length }}</span></button>
  <section v-else class="bao-panel" aria-label="Dashboard testeur BAO">
    <div class="bao-wrap">
      <header class="bao-header"><div class="bao-brand"><span class="bao-logo">B</span><div><small>BAO / ÉQUIPE 1 / SPRINT 3</small><h1>Dashboard testeur</h1></div></div><button class="secondary" @click="fermer">Retour à BAO →</button></header>
      <p class="lead">Superviser les interactions et vérifier la reconnaissance des gestes.</p>
      <div class="notice"><strong>Session locale</strong> · Fermez le dashboard pour tester le parcours BAO, puis rouvrez-le : les événements restent dans le journal. Aucune transmission réseau ni conservation audio.</div>
      <div class="section-title"><h2>Interactions détectées</h2><label>Source <select v-model="filtre"><option value="tous">Toutes</option><option value="parcours">Parcours BAO</option><option value="capteurs">Tests capteurs</option><option value="simulation">Simulation</option></select></label></div>
      <div class="gesture-grid"><article v-for="g in gestes" :key="g.id" class="gesture" :class="{ observed: compte(g.id) > 0 }"><div class="gesture-top"><span class="gesture-icon">{{ g.icone }}</span><span class="status">{{ compte(g.id) ? 'Observé' : 'En attente' }}</span></div><h3>{{ g.nom }}</h3><p>{{ g.info }}</p><strong class="number">{{ compte(g.id) }}</strong><small>{{ dernier(g.id) ? 'Dernier : ' + heure(dernier(g.id)!.date) : 'Aucune détection' }}</small></article></div>
      <div class="section-title"><h2>Signaux en direct</h2><small>Mode test indépendant du parcours</small></div>
      <div class="sensor-grid"><article class="sensor"><h3>Mouvement</h3><p>{{ mouvement ? (recu ? 'Mesures reçues' : 'En attente de mesures — bougez le téléphone') : 'Capteur non activé' }}</p><div class="metrics"><div><small>Accélération</small><strong>{{ format(accel) }}</strong><small>m/s²</small></div><div><small>Gravité X / Y</small><strong>{{ format(gx) }} / {{ format(gy) }}</strong><small>m/s²</small></div></div><button :disabled="enCours" @click="mouvement ? arreterMouvement() : demarrerMouvement()">{{ enCours ? 'Autorisation…' : mouvement ? 'Arrêter le mouvement' : 'Activer le mouvement' }}</button><p v-if="erreur" class="error">{{ erreur }}</p></article>
      <article class="sensor"><h3>Microphone · souffle</h3><p>{{ micro ? 'Écoute active' : 'Microphone non activé' }} · RMS {{ rms.toFixed(3) }}</p><svg class="chart" viewBox="0 0 300 66" preserveAspectRatio="none" role="img" aria-label="Énergie sonore RMS"><line x1="0" x2="300" :y1="64 - Math.min(seuil / .25, 1) * 62" :y2="64 - Math.min(seuil / .25, 1) * 62" stroke="#e49a49" stroke-dasharray="5 4"/><polyline :points="points" fill="none" stroke="#9c83ee" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><label class="range">Seuil RMS {{ seuil.toFixed(2) }} <input v-model.number="seuil" type="range" min="0.01" max="0.25" step="0.01"/></label><button :disabled="microEnCours" @click="micro ? arreterMicro() : demarrerMicro()">{{ microEnCours ? 'Autorisation…' : micro ? 'Arrêter le micro' : 'Activer le micro' }}</button><small>Signal sonore ≥ 350 ms ; la voix ou le bruit peuvent aussi déclencher une détection.</small><p v-if="erreurMicro" class="error">{{ erreurMicro }}</p></article>
      <article class="sensor"><h3>Appui maintenu</h3><p>Serrer est simulé par un contact tactile, sans mesure de pression.</p><strong class="hold-value">{{ maintien.toFixed(1) }} / 3 s</strong><progress :value="maintien" max="3"/><button class="hold" @pointerdown="debutAppui" @pointerup="finAppui" @pointercancel="finAppui" @lostpointercapture="finAppui" @contextmenu.prevent>{{ tenu ? 'Maintenir…' : 'Maintenir ici 3 secondes' }}</button></article></div>
      <div class="section-title"><h2>Journal des événements <span class="muted">{{ liste.length }}</span></h2><div class="actions"><button class="secondary" :disabled="!liste.length" @click="exporter">Exporter CSV</button><button class="secondary" :disabled="!events.length" @click="effacer">Effacer tout</button></div></div>
      <div class="table-scroll"><table><thead><tr><th>Heure</th><th>Geste</th><th>Source</th><th>Signal / détail</th></tr></thead><tbody><tr v-for="e in liste" :key="e.id"><td>{{ heure(e.date) }}</td><td>{{ gestes.find(g => g.id === e.geste)?.nom }}</td><td>{{ libSource[e.source] }}</td><td>{{ e.signal }}</td></tr><tr v-if="!liste.length"><td colspan="4" class="empty">Aucun événement pour cette source.</td></tr></tbody></table></div>
      <details class="simulation"><summary>Mode simulation — démonstration de l’interface uniquement</summary><div class="actions"><button v-for="g in gestes" :key="g.id" class="secondary" @click="enregistrer(g.id,'simulation','Événement fictif')">{{ g.nom }}</button></div></details>
      <footer>US-14 · Prototype de supervision · Les simulations ne prouvent pas la reconnaissance physique. Le souffle n’est pas encore relié au parcours BAO.</footer>
    </div>
  </section>
</template>
<style scoped>
.bao-panel,.bao-launch{font-family:system-ui,sans-serif;box-sizing:border-box;color:#f5f2ff;line-height:1.45;letter-spacing:normal;user-select:text;touch-action:auto}.bao-panel *{box-sizing:border-box}.bao-panel{position:fixed;inset:0;z-index:10000;overflow:auto;background:#171426;padding:28px 20px;overscroll-behavior:contain}.bao-wrap{max-width:1120px;margin:auto}.bao-header,.bao-brand,.section-title,.gesture-top,.actions{display:flex;align-items:center;gap:12px}.bao-header,.section-title,.gesture-top{justify-content:space-between}.bao-logo{display:grid;place-items:center;background:#a78bfa;color:#201638;font-size:26px;font-weight:800;border-radius:16px;width:50px;height:50px;flex-shrink:0}.bao-panel h1,.bao-panel h2,.bao-panel h3,.bao-panel p{margin:0}.bao-panel h1{font-size:clamp(23px,4vw,32px);line-height:1.2}.bao-panel h2{font-size:17px}.bao-panel h3{font-size:16px}.bao-panel small,.muted,.bao-panel p,.bao-panel footer{color:#bdb4d4}.bao-panel small{font-size:12px}.bao-brand small{letter-spacing:1.4px;font-size:10px;font-weight:700}.lead{margin:12px 0!important}.notice{border:1px solid #494060;background:#231e38;border-radius:10px;padding:12px 14px;font-size:13px;color:#d9d2ec}.section-title{margin:24px 0 10px;flex-wrap:wrap}.section-title label,.range{font-size:12px;color:#c9c0dc}.bao-panel select{background:#29233c;color:#f5f2ff;border:1px solid #5b506f;padding:6px;border-radius:6px}.gesture-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.gesture,.sensor,.table-scroll,.simulation{background:#241f36;border:1px solid #423953;border-radius:12px;padding:15px}.gesture.observed{border-color:#6fa791}.gesture-icon{font-size:22px;color:#c5afff}.status{font-size:10px;color:#c7bddb}.observed .status{color:#a7e5c4}.gesture h3{margin-top:10px}.gesture p{font-size:12px;min-height:36px;margin-top:3px}.number{font-size:36px;display:block;font-variant-numeric:tabular-nums;line-height:1.3}.gesture small{display:block}.sensor-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sensor{display:flex;flex-direction:column;gap:10px;min-width:0}.sensor p{font-size:12px}.metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}.metrics div{background:#191629;padding:9px;border-radius:8px}.metrics strong,.metrics small{display:block}.metrics strong{font-size:18px}.bao-panel button,.bao-launch{border:0;border-radius:8px;background:#a78bfa;color:#201638;font-weight:700;padding:9px 12px;cursor:pointer;font-size:13px;touch-action:manipulation}.bao-panel button:disabled{opacity:.45;cursor:default}.bao-panel button.secondary{background:#302843;border:1px solid #544864;color:#eee8ff}.bao-panel button.hold{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.bao-panel button.hold:active{background:#c9b6ff}.bao-launch{position:fixed;right:12px;bottom:12px;z-index:10000;box-shadow:0 3px 14px #0007}.bao-launch span{margin-left:5px}.chart{width:100%;height:64px;background:#191629;border-radius:7px}.range{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.range input{width:100%;accent-color:#a78bfa}.hold-value{font-size:24px}.bao-panel progress{width:100%;accent-color:#a78bfa}.error{color:#ffb5bd!important}.table-scroll{padding:0;overflow:auto}.bao-panel table{width:100%;border-collapse:collapse;font-size:13px;text-align:left;white-space:nowrap}.bao-panel th,.bao-panel td{padding:11px 13px;border-bottom:1px solid #393149}.bao-panel th{font-size:11px;color:#c9c0dc}.bao-panel tr:last-child td{border-bottom:0}.empty{text-align:center;color:#bdb4d4}.simulation{margin-top:16px;font-size:13px}.simulation summary{cursor:pointer}.simulation .actions{margin-top:12px;flex-wrap:wrap}.bao-panel footer{margin:18px 0;font-size:11px}.actions{flex-wrap:wrap;gap:6px}@media(max-width:780px){.gesture-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sensor-grid{grid-template-columns:1fr}.bao-panel{padding:16px 12px}.bao-header{align-items:flex-start}.bao-brand{gap:7px}.bao-logo{width:38px;height:38px;font-size:20px}.bao-header button{font-size:11px;max-width:110px}.gesture p{min-height:32px}}
</style>
