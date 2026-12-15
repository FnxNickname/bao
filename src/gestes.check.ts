// Vérification rapide : node src/gestes.check.ts
import { detecteurCouche, detecteurSecousse } from './gestes.ts'

const estCouche = detecteurCouche(2000, 150)
const couche = [
  estCouche(10, 0), // écran vers le haut
  estCouche(175, 100), // retourné
  estCouche(-178, 1500), // pas encore 2 s
  estCouche(179, 2200), // 2 s couché → dort
  estCouche(179, 5000), // reste couché : ne redéclenche pas
  estCouche(20, 6000), // relevé
  estCouche(170, 7000),
  estCouche(170, 9100), // recouché 2 s → redort
]
if (couche.join() !== 'false,false,false,true,false,false,false,true') throw new Error(`couché : ${couche}`)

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
