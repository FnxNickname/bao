<script setup lang="ts">
import { computed, ref } from 'vue'
import { demanderCapteurs, ecouterBercements, ecouterCouche, ecouterSecousses } from './gestes'
import { enregistrer } from './bao-dashboard/src/telemetrie'

// ponytail: les deux tapes sur la coque sont simulées par un double tap à l'écran,
// à remplacer par la détection accéléromètre une fois le spike validé sur l'iPhone.
const DELAI_DOUBLE_TAP = 400 // ms

// objectif : nombre de secousses / secondes serrées / balancements pour réussir le geste.
const EMOTIONS = {
  colere: {
    nom: 'Colère', visage: '😠', couleur: '#f4a7b0', objectif: 3,
    parole: 'Serre-moi fort et secoue-moi : on chasse ta colère !', bravo: 'Bravo ! Ta colère est partie.',
  },
  peur: {
    nom: 'Peur', visage: '😨', couleur: '#fbe3a1', objectif: 3,
    parole: 'Serre-moi fort, je suis là.', bravo: 'Je suis là. Tout va bien, maintenant.',
  },
  tristesse: {
    nom: 'Tristesse', visage: '😢', couleur: '#a8c4ff', objectif: 4,
    parole: 'Berce-moi doucement, ça apaise.', bravo: "Merci, c'est tout doux. Ça va mieux.",
  },
  joie: { nom: 'Joie', visage: '😄', couleur: '#b5e8c9', objectif: 0, parole: 'Super !', bravo: '' },
}
type Emotion = keyof typeof EMOTIONS

const etat = ref<'sommeil' | 'accueil' | Emotion>('sommeil')
const emotion = computed(() => (etat.value in EMOTIONS ? EMOTIONS[etat.value as Emotion] : null))
const voix = new Audio()
let dernierTap = 0

// Serrer = garder un ou plusieurs doigts sur l'écran (pas de capteur de pression sur l'iPhone).
// Événements tactiles plutôt que pointeurs : iOS annule le pointeur (pointercancel) sur un appui long.
const serre = ref(false)
const toucher = (e: TouchEvent) => (serre.value = e.touches.length > 0)
const souris = (e: PointerEvent, pose: boolean) => e.pointerType === 'mouse' && (serre.value = pose) // test sur PC

const progres = ref(0)
const reussi = ref(false)
const DUREE_BRAVO = 4000 // ms d'affichage du message « Bravo »
const bravoVisible = ref(false)
let minuterieBravo: ReturnType<typeof setTimeout> | undefined
let arreterGeste = () => {}

// iOS n'autorise le son qu'après un geste ; une fois `voix` lancé dans un geste,
// les lectures suivantes du même élément passent aussi (ex. « Bravo » après les secousses).
function dire(fichier: string) {
  voix.src = `/voix/${fichier}.mp3` // réassigner relance depuis le début, même fichier compris
  voix.play()
}

// Joie : toucher la bulle fait redire « Super ! » autant de fois qu'on veut.
// Sur iPhone on réagit au touchend (le clic n'arrive pas toujours)  ; preventDefault évite le double déclenchement.
const sauts = ref(0)
function toucherBulleTactile(e: TouchEvent) {
  if (etat.value !== 'joie') return // ailleurs (ex. réveil par double tap) le clic doit passer
  e.preventDefault()
  toucherBulle()
}
function toucherBulle() {
  if (etat.value !== 'joie') return
  sauts.value++
  dire('joie')
}

function tap() {
  const maintenant = Date.now()
  const double = maintenant - dernierTap < DELAI_DOUBLE_TAP
  dernierTap = double ? 0 : maintenant
  if (!double || etat.value !== 'sommeil') return
  demanderCapteurs() // dans le geste du réveil : exigé par iOS
  demanderEmotion()
}

// Endormir : coucher BAO écran contre la table quelques secondes.
// ponytail: aucune exception tant que la cohérence cardiaque n'existe pas (ne pas dormir pendant l'exercice).
ecouterCouche(() => {
  if (etat.value === 'sommeil') return
  arreterGeste()
  etat.value = 'sommeil'
  dire('bonne-nuit')
})

function demanderEmotion() {
  arreterGeste()
  etat.value = 'accueil'
  dire('bonjour')
}

function choisir(e: Emotion) {
  etat.value = e
  dire(e)
  progres.value = 0
  sauts.value = 0
  reussi.value = false
  bravoVisible.value = false
  arreterGeste = GESTES[e]()
}

// Un pas de plus vers le geste réussi ; à l'objectif, BAO félicite l'enfant.
function avancer() {
  if (reussi.value || !emotion.value) return
  const prochaineEtape = progres.value + 1
  if (new URLSearchParams(location.search).get('testeur') === '1') {
    const detail = `Progression ${prochaineEtape}/${emotion.value.objectif}`
    if (etat.value === 'tristesse') enregistrer('bercer', 'parcours', detail)
    if (etat.value === 'peur') enregistrer('serrer', 'parcours', detail)
    if (etat.value === 'colere') {
      enregistrer('secouer', 'parcours', `${detail} · appui actif`)
      enregistrer('serrer', 'parcours', `${detail} · appui maintenu`)
    }
  }
  if (++progres.value < emotion.value.objectif) return
  reussi.value = true
  arreterGeste()
  dire(`${etat.value}-bravo`)
  bravoVisible.value = true
  clearTimeout(minuterieBravo)
  minuterieBravo = setTimeout(() => (bravoVisible.value = false), DUREE_BRAVO)
}

// Chaque geste démarre son écoute et renvoie la fonction pour l'arrêter.
// ponytail: la cohérence cardiaque devra suivre chaque émotion (US-07), pas encore faite.
const GESTES: Record<Emotion, () => () => void> = {
  // Colère : serrer (appui maintenu) et secouer. Une secousse sans serrer ne compte pas.
  colere: () => ecouterSecousses(() => serre.value && avancer()),
  // Peur : serrer fort = garder l'appui 1 s par point. Relâcher remet à zéro.
  peur: () => {
    const chrono = setInterval(() => (serre.value ? avancer() : (progres.value = 0)), 1000)
    return () => clearInterval(chrono)
  },
  // Tristesse : bercer BAO de gauche à droite.
  tristesse: () => ecouterBercements(avancer),
  // Joie : BAO dit « Super ! », rien à faire.
  joie: () => () => {},
}

const consigne = computed(() => {
  if (etat.value === 'colere') return serre.value ? 'Secoue-moi !' : 'Garde le doigt sur moi…'
  if (etat.value === 'peur') return serre.value ? 'Serre encore…' : 'Garde le doigt sur moi…'
  if (etat.value === 'tristesse') return 'Berce-moi doucement…'
  return ''
})
</script>

<template>
  <main
    :class="[etat, { serre, reussi }]" @click="tap"
    @touchstart="toucher" @touchend="toucher" @touchcancel="toucher" @contextmenu.prevent
    @pointerdown="souris($event, true)" @pointerup="souris($event, false)"
  >
    <template v-if="etat === 'accueil'">
      <div class="emotions">
        <button
          v-for="(e, cle) in EMOTIONS" :key="cle" type="button"
          :style="{ background: e.couleur }" @click="choisir(cle)"
        >
          <span class="visage" aria-hidden="true">{{ e.visage }}</span>
          {{ e.nom }}
        </button>
      </div>
      <p class="question">Quelle est ton émotion ?</p>
    </template>

    <div v-else class="bulbe" :style="emotion && !reussi && { '--lumiere': emotion.couleur }" @click="toucherBulle" @touchend="toucherBulleTactile">
      <span v-if="etat === 'sommeil'" class="dort">Tape deux fois<span class="zzz" aria-hidden="true">💤</span></span>
      <span v-else-if="emotion" :key="sauts" class="visage" :class="{ saute: sauts }">{{ reussi ? '😌' : emotion.visage }}</span>
    </div>

    <button v-if="emotion" type="button" class="retour" aria-label="Retour" @click="demanderEmotion">←</button>

    <Transition name="fondu">
      <p v-if="bravoVisible && emotion" class="parole">« {{ emotion.bravo }} »</p>
    </Transition>
    <template v-if="emotion && !reussi">
      <p class="parole">« {{ emotion.parole }} »</p>
      <p v-if="emotion.objectif" class="consigne">
        {{ consigne }}
        <span class="points">
          <span v-for="i in emotion.objectif" :key="i" :class="{ fait: i <= progres }" />
        </span>
      </p>
    </template>
  </main>
</template>

<style>
/* Zone visible à travers la coque : le reste de l'écran est masqué (noir).
   ponytail: hauteur/position à mesurer sur la coque réelle. */
:root { --hauteur-visible: 70%; }
html, body, #app { margin: 0; height: 100%; background: #000; }
#app { display: flex; align-items: center; }
main {
  position: relative; width: 100%; height: var(--hauteur-visible); overflow: hidden; background: #1a1630;
  container-type: size; /* les tailles en cqmin suivent la zone visible, pas l'écran */
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 5cqmin; font-family: system-ui, sans-serif; color: #fff; user-select: none; -webkit-user-select: none;
  touch-action: none; -webkit-touch-callout: none;
}
button { font-family: inherit; touch-action: none; }
.bulbe {
  --lumiere: #a78bfa;
  width: 55cqmin; height: 55cqmin; border-radius: 50%; background: #3b3366;
  display: flex; align-items: center; justify-content: center; text-align: center;
  font-size: 1.3rem; color: #ffffff99;
  transition: background 1s, box-shadow 1s, transform .2s;
}
.serre .bulbe { transform: scale(.9); }
.dort { display: flex; flex-direction: column; align-items: center; gap: 2cqmin; }
.saute { animation: saut .4s; }
@keyframes saut { 50% { transform: scale(1.25); } }
.zzz { font-size: 12cqmin; }
.fondu-leave-active { transition: opacity 1s; }
.fondu-leave-to { opacity: 0; }
.sommeil .bulbe { transition-duration: 3s; } /* la lumière s'éteint doucement */
main:not(.sommeil) .bulbe { background: var(--lumiere); box-shadow: 0 0 25cqmin var(--lumiere); }
.bulbe .visage { font-size: 25cqmin; }
.parole { font-size: 1.5rem; text-align: center; padding: 0 1.5rem; margin: 0; }
.consigne { display: flex; flex-direction: column; align-items: center; gap: .8rem; margin: 0; opacity: .8; font-size: 1.2rem; }
.points { display: flex; gap: .8rem; }
.points span { width: 1rem; height: 1rem; border-radius: 50%; border: 2px solid #fff; transition: background .2s; }
.points .fait { background: #fff; }

/* Choix de l'émotion : 4 quarts de la zone visible */
.emotions { position: absolute; inset: 0; display: grid; grid-template: 1fr 1fr / 1fr 1fr; }
.emotions button {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2cqmin;
  border: none; color: #1a1630; font-size: 7cqmin; font-weight: 600;
}
.emotions button:active { filter: brightness(.9); }
.emotions .visage { font-size: 22cqmin; line-height: 1; }
.question {
  position: relative; pointer-events: none; margin: 0; padding: .6em 1.2em; border-radius: 99px;
  background: #1a1630e6; font-size: 5cqmin; font-weight: 600;
}

.retour {
  position: absolute; top: 4cqmin; left: 4cqmin; width: 14cqmin; height: 14cqmin; border-radius: 50%;
  border: none; background: #ffffff22; color: #fff; font-size: 7cqmin;
}
</style>
