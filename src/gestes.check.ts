// Vérification rapide : node src/gestes.check.ts
import { detecteurSecousse } from './gestes.ts'

const estSecousse = detecteurSecousse(12, 250)
const resultats = [
  estSecousse(5, 0), // trop faible
  estSecousse(15, 100), // secousse
  estSecousse(20, 200), // même aller-retour (< 250 ms)
  estSecousse(15, 400), // nouvelle secousse
]
const attendu = [false, true, false, true]
if (resultats.join() !== attendu.join()) throw new Error(`secousses : ${resultats} ≠ ${attendu}`)
console.log('gestes OK')
