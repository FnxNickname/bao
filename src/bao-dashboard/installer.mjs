import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const dossier = dirname(fileURLToPath(import.meta.url))
const cible = process.cwd()
const src = join(cible,'src')
const appPath = join(src,'App.vue'), mainPath = join(src,'main.ts')
if (!existsSync(join(src,'gestes.ts'))) throw new Error('Lancer depuis la racine du dépôt BAO (src/gestes.ts attendu).')
let app = readFileSync(appPath,'utf8'), main = readFileSync(mainPath,'utf8')
if (app.includes('./telemetrie') || main.includes('./DashboardTesteur.vue')) throw new Error('Intégration déjà présente ou partielle. Vérifier git diff.')
function unique(s, a, b) { if (s.split(a).length !== 2) throw new Error('Code différent de la version examinée. Ancre introuvable ou ambiguë : '+a); return s.replace(a,b) }
app = unique(app,'<script setup lang="ts">','<script setup lang="ts">\nimport { enregistrer } from \'./telemetrie\'')
if (!app.includes('++progres.value < emotion.value!.objectif') || !app.includes("etat.value = e")) throw new Error('La logique de progression BAO a changé : intégrer manuellement les événements.')
app = unique(app,'function avancer() {',`function avancer() {
  // Sprint 3 : journaliser exclusivement les étapes acceptées par BAO.
  if (new URLSearchParams(location.search).get('testeur') === '1' && !reussi.value && emotion.value) {
    const detail = 'Progression ' + (progres.value + 1) + '/' + emotion.value.objectif
    if (etat.value === 'tristesse') enregistrer('bercer', 'parcours', detail)
    if (etat.value === 'colere') enregistrer('secouer', 'parcours', detail + ' · appui actif')
    if ((etat.value === 'peur' || etat.value === 'colere') && progres.value + 1 >= emotion.value.objectif) {
      enregistrer('serrer', 'parcours', etat.value === 'peur' ? 'Objectif de maintien atteint' : 'Objectif serrer + secouer atteint')
    }
  }`)
main = `import DashboardTesteur from './DashboardTesteur.vue'\n` + main + `\n// Mode testeur explicite, sans changer l'interface habituelle.\nif (new URLSearchParams(location.search).get('testeur') === '1') {\n  const racine = document.createElement('div')\n  racine.id = 'bao-testeur'\n  document.body.appendChild(racine)\n  createApp(DashboardTesteur).mount(racine)\n}\n`
const noms = ['DashboardTesteur.vue','telemetrie.ts','souffle.ts']
for (const nom of noms) if (existsSync(join(src,nom))) throw new Error('Fichier existant : '+nom)
for (const nom of noms) copyFileSync(join(dossier,'src',nom),join(src,nom))
writeFileSync(appPath,app); writeFileSync(mainPath,main)
console.log('Dashboard ajouté. Vérifier git diff, puis npm run build et npm run dev.')
