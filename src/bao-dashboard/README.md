# BAO — Dashboard testeur · Sprint 3 / US-14

Extension Vue 3 / TypeScript pour le dépôt https://github.com/PieroLB/bao, basée sur les fichiers publics `src/App.vue`, `src/gestes.ts` et `src/main.ts` consultés le 15/12/2026.

## Lancer le mode testeur

Le dashboard est intégré au dépôt BAO dans `src/bao-dashboard/src/`. Il n'est pas nécessaire de lancer `installer.mjs` : ce script servait à intégrer une archive séparée et refusera une intégration déjà faite.

Depuis la racine du dépôt BAO (le dossier qui contient `package.json` et `src/`), lancer `npm install` si les dépendances ne sont pas installées, puis `npm run dev`. Ouvrir `http://localhost:5173/?testeur=1`. Sans le paramètre `?testeur=1`, l'application conserve son interface normale.

Pour tester les capteurs sur téléphone, lancer `npm run dev:mobile` puis ouvrir l'URL HTTPS affichée par Vite sur le smartphone connecté au même Wi-Fi. Autoriser les capteurs et le microphone dans le dashboard. Après déploiement, ouvrir `https://bao.pierre.lebeuz.fr/dashboard` : cette route utilise le certificat HTTPS public du site. Le mode superposé reste accessible avec `https://bao.pierre.lebeuz.fr/?testeur=1`.

## Utilisation

- **Test capteurs** : activer le mouvement et bercer / secouer le téléphone. Les fonctions de détection existantes de BAO sont réutilisées. Maintenir le bouton tactile pendant 3 secondes pour tester le serrage (pas un capteur de pression). Activer le microphone pour tester un candidat souffle ; régler le seuil RMS selon le bruit ambiant.
- **Parcours BAO** : fermer le dashboard avec Retour à BAO, faire les gestes dans l'application, puis rouvrir le bouton Testeur. Les événements réellement acceptés par la progression de BAO sont journalisés : chaque balancement, chaque secousse avec appui, serrage lorsque l'objectif de peur ou de colère est atteint. Les événements sont conservés en mémoire pour cette page seulement.
- **Simulation** : boutons de démonstration ; événements clairement séparés par source, ne pas les présenter comme des tests réels.
- Filtrer le journal par source et exporter les résultats CSV avant de recharger la page. Les compteurs sont des nombres d'événements, pas des pourcentages de réussite.
- Le dashboard fonctionne sur le même appareil, pas comme un moniteur distant. Le microphone et les écouteurs de test sont arrêtés à la fermeture du panneau et lorsque la page passe en arrière-plan. Aucun audio brut enregistré ou envoyé. Activer les capteurs uniquement avec l'accord du testeur. Ne pas utiliser des données d'enfants pour la démonstration.

## Recette proposée

| Test | Action | Attendu |
|---|---|---|
| US14-01 | Activer le mouvement, bercer | Événements Bercer source Test capteurs |
| US14-02 | Activer le micro, souffler 1 s | Candidat souffle si RMS dépasse le seuil 350 ms |
| US14-03 | Maintenir le bouton tactile ≥ 3 s | 1 événement Serrer |
| US14-04 | Relâcher avant 3 s | Pas d'événement Serrer |
| US14-05 | Ne rien faire, puis parler/bruit près du micro | Observer faux positifs éventuels, ajuster et documenter |
| US14-06 | Retour à BAO, choisir tristesse, bercer | Source BAO, progression enregistrée |
| US14-07 | Retour à BAO, choisir peur, tenir jusqu'au succès | Source BAO, Serrer après objectif atteint |
| US14-08 | Retour à BAO, choisir colère, maintenir et secouer | Source BAO, secousses acceptées et serrage final |
| US14-09 | Simuler puis filtrer par source BAO | Événements simulés exclus |
| US14-10 | Exporter CSV, fermer/réouvrir panneau | Journal conservé, export lisible |

## Limites / validation

Le souffle utilise un seuil d'énergie sonore maintenu ; il peut confondre parole, musique ou bruit avec un souffle. Le détecteur est expérimental et fonctionne seulement dans le dashboard, pas encore dans le parcours classique de BAO. L'US-15 (recette complète des parcours) n'est pas couverte par ce module. La compilation complète Vue/Vite a été vérifiée avec succès ; les tests physiques sur téléphone restent à effectuer.
