# Backlog

Chaque tâche est vérifiée par Pierre avant commit + push sur `main` (= mise en prod).

| # | Tâche | Statut |
|---|---|---|
| 0 | Analyse + documentation | ✅ |
| 1 | Squelette Vite + Vue 3 + TS + PrimeVue + PWA (manifest, icônes, SW) | ✅ |
| 1b | US : BAO dit « Bonjour, quelle est ton émotion ? » à l'arrivée (voix naturelle) | ✅ |
| 2 | Déploiement : Caddy, HTTPS, GitHub Actions → prod à chaque push | ✅ |
| 2a | Réveil par deux tapes, simulé par un double tap écran (« Tape deux fois » dans la bulle) → voix | ✅ |
| 4a | US : choisir son émotion — 4 boutons visage + couleur, lance la branche (couleur, visage, phrase) | ✅ |
| 7a | Colère : serrer (appui maintenu, option A) + secouer ×3 → « Bravo ! Ta colère est partie. » | ✅ |
| 4b | Émotions en grand (1/4 d'écran chacune), bouton retour, zone visible réduite (coque) | ✅ |
| 9a | Endormir BAO : le coucher écran contre la table 2 s → « Je vais dormir. Bonne nuit ! » | ✅ |
| 7c | Peur (appui maintenu 3 s), tristesse (4 balancements), joie (« Super ! ») | ✅ en revue |
| 7b | Serrage réel : module ESP32 + capteur de force, vu comme clavier Bluetooth (option B) | plus tard |
| 2b | Spike : détection des deux tapes sur la coque (accéléromètre) | à faire |
| 3 | Scène BAO : lumière plein écran, texte, voix (`speechSynthesis`), wake lock | à faire |
| 4 | Machine à états du parcours : sommeil → accueil → choix émotion | à faire |
| 5 | Détection des gestes : appui maintenu, secousse, bercement + permission capteurs | à faire |
| 6 | Écran de réglages caché : seuils réglables + signaux en direct | à faire |
| 7 | Branches émotion : colère, peur, tristesse, joie | à faire |
| 8 | Cohérence cardiaque 3 s / 3 s + « Bravo ! » | à faire |
| 9 | Mise en sommeil (geste à valider) + sommeil auto | à faire |
| 10 | Test sur l'iPhone SE dans la coque, calibration | à faire |
| 11 | US-14 : exposer le dashboard sur `/dashboard` avec le certificat du site | ✅ code local ; déploiement après revue/confirmation |

Plus tard (hors v1) : lien parents (second écran), parcours 02 testeur, 04 démarrage.
