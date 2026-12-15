<script setup lang="ts">
import { onMounted, ref } from 'vue'

const reveille = ref(false)
const voix = new Audio('/voix/bonjour.mp3')

async function reveiller() {
  if (reveille.value) return
  reveille.value = true
  voix.currentTime = 0
  await voix.play()
}

// À l'arrivée : on tente de parler directement. Les navigateurs (iOS toujours)
// bloquent le son sans geste de l'utilisateur → BAO attend alors un appui.
onMounted(() => reveiller().catch(() => (reveille.value = false)))
</script>

<template>
  <main :class="{ reveille }" @click="reveiller">
    <div class="bulbe" />
    <p v-if="reveille" class="parole">« Bonjour, quelle est ton émotion ? »</p>
    <p v-else class="indice">Touche-moi pour me réveiller</p>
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
  transition: background 1s, box-shadow 1s;
}
.reveille .bulbe { background: #a78bfa; box-shadow: 0 0 25vmin #a78bfa; }
.parole { font-size: 1.6rem; text-align: center; padding: 0 1.5rem; }
.indice { opacity: .5; }
</style>
