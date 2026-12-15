# Architecture

## Stack

- **Vite + Vue 3 + TypeScript**
- **PrimeVue** (thème Aura) — surtout pour l'écran de réglages ; l'écran principal de BAO
  est une scène plein écran en CSS
- **vite-plugin-pwa** — manifest + service worker (installable, hors-ligne)
- Aucun backend : site statique servi par nginx

## Structure prévue

```
src/
  main.ts
  App.vue              # bascule BAO / réglages
  bao/
    parcours.ts        # machine à états du parcours (états + transitions)
    gestes.ts          # détection appui maintenu / secousse / bercement
    voix.ts            # speechSynthesis fr-FR
    reglages.ts        # seuils réglables, persistés en localStorage
  components/
    Scene.vue          # lumière plein écran + texte
    ChoixEmotion.vue   # 4 zones colorées
    Respiration.vue    # cohérence cardiaque 3 s / 3 s
    Reglages.vue       # seuils + signaux capteurs en direct
```

Pas de vue-router ni de store : un seul état réactif (`parcours.ts`) suffit pour un parcours
linéaire. On en ajoutera si le parcours 02/04 l'exige.

## Machine à états

```
sommeil ──appui──▶ accueil ──choix──▶ geste(émotion) ──geste reconnu──▶ respiration ──▶ bravo ──▶ accueil
   ▲                  │                                                                         │
   └──geste sommeil / inactivité (jamais pendant respiration)◀──────────────────────────────────┘
```

Joie : `geste(joie)` = BAO dit « Super ! » puis enchaîne directement.

## Voix

Les phrases de BAO sont fixes : elles sont **pré-enregistrées en MP3** (`public/voix/`) avec une
voix neuronale naturelle, puis mises en cache par le service worker (fonctionne hors-ligne,
même rendu sur tous les appareils). Pour (re)générer une phrase :

```
pip install edge-tts
edge-tts --voice fr-FR-DeniseNeural --rate=-10% --text "Bonjour, quelle est ton émotion ?" --write-media public/voix/bonjour.mp3
```

## Contraintes iOS

- HTTPS obligatoire (capteurs, service worker).
- `DeviceMotionEvent.requestPermission()` + première parole doivent être déclenchés dans le
  handler du **premier appui** (réveil).
- Installation : Safari → Partager → « Sur l'écran d'accueil ». Manifest en `display: fullscreen`
  / `standalone`, orientation portrait.
