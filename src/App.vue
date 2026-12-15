<script setup lang="ts">
import { ref } from 'vue'

// ponytail: les deux tapes sur la coque sont simulées par un double tap à l'écran,
// à remplacer par la détection accéléromètre une fois le spike validé sur l'iPhone.
const DELAI_DOUBLE_TAP = 400 // ms

const reveille = ref(false)
const voix = new Audio('/voix/bonjour.mp3')
let dernierTap = 0

function tap() {
  const maintenant = Date.now()
  const double = maintenant - dernierTap < DELAI_DOUBLE_TAP
  dernierTap = double ? 0 : maintenant
  if (!double || reveille.value) return
  reveille.value = true
  voix.currentTime = 0
  voix.play() // dans le geste utilisateur : autorisé par iOS
}
</script>

<template>
  <main :class="{ reveille }" @click="tap">
    <div class="bulbe">
      <span v-if="!reveille">Tape deux fois</span>
    </div>
    <p v-if="reveille" class="parole">« Bonjour, quelle est ton émotion ? »</p>
  </main>
</template>

<style>
html, body, #app { margin: 0; height: 100%; background: #1a1630; }
main {
  height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 2rem; font-family: system-ui, sans-serif; color: #fff; user-select: none; -webkit-user-select: none;
  touch-action: none;
}
.bulbe {
  width: 55vmin; height: 55vmin; border-radius: 50%; background: #3b3366;
  display: flex; align-items: center; justify-content: center; text-align: center;
  font-size: 1.3rem; color: #ffffff99;
  transition: background 1s, box-shadow 1s;
}
.reveille .bulbe { background: #a78bfa; box-shadow: 0 0 25vmin #a78bfa; }
.parole { font-size: 1.6rem; text-align: center; padding: 0 1.5rem; }
</style>
