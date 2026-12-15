# Cahier de recette — Sprint 3 / US-15

## But et règles de recette

Valider les parcours de bout en bout, consigner les résultats et ouvrir une anomalie pour chaque écart. Une vérification n'est **réussie** que si toutes les étapes et tous les critères du scénario passent. Ne pas compter une simulation du dashboard comme une détection physique.

Les essais de capteurs doivent être réalisés sur le téléphone cible, en HTTPS, avec l'autorisation du testeur. Le dashboard est accessible avec `?testeur=1`. Il n'existe pas de fonction de cohérence cardiaque, de démarrage guidé ni de lien parental dans la version actuelle : les tests correspondants sont bloqués, pas réussis.

**État initial de la recette :** 0 test exécuté. Les statuts « À exécuter » et « Bloqué » sont des états de suivi, pas des résultats observés sur un appareil.

## Préparation

1. Depuis le dépôt BAO, lancer `npm run dev` pour un essai navigateur ou `npm run dev:mobile` pour un téléphone sur le même réseau.
2. Ouvrir l'URL de test avec `?testeur=1`. Pour les capteurs, utiliser HTTPS et accorder les permissions mouvement et microphone nécessaires.
3. Noter le modèle de téléphone, l'OS, le navigateur, la version/build, la date et le nom du testeur.
4. Effacer le journal du dashboard avant chaque scénario. Pour comparer le parcours et le capteur, noter la source de chaque événement.
5. Ne pas enregistrer d'informations personnelles ni de données d'enfant dans les preuves de test.

## Parcours classique — US-01 à US-08

| ID | Étapes | Résultat attendu | État initial |
|---|---|---|---|
| T01 — Colère / souffle | Réveiller BAO, choisir Colère, souffler, observer le dashboard et terminer l'exercice | Souffle reconnu par le parcours, réaction BAO, respiration guidée puis fin du parcours | **Bloqué** — souffle et respiration non reliés au parcours |
| T02 — Peur / serrer | Réveiller BAO, choisir Peur, maintenir l'appui jusqu'à validation, terminer l'exercice | Serrage reconnu, réaction BAO, respiration guidée puis fin du parcours | **À exécuter** pour le geste ; respiration bloquante |
| T03 — Tristesse / bercer | Réveiller BAO, choisir Tristesse, effectuer les balancements, terminer l'exercice | Bercements comptés, réaction BAO, respiration guidée puis fin du parcours | **À exécuter** pour le geste ; respiration bloquante |
| T04 — Joie | Réveiller BAO, choisir Joie et attendre la réponse | BAO dit « Super ! », puis propose et termine l'exercice de respiration | **Partiel** — réponse disponible ; respiration absente |

## Parcours dans la poche — US-09 à US-11

| ID | Étapes | Résultat attendu | État initial |
|---|---|---|---|
| T05 — Colère / serrer et secouer | Réveiller par appui, choisir Colère, garder l'appui et secouer jusqu'à validation, observer le journal | Réveil par appui, serrage et secousses reconnus, respiration guidée et parcours terminé | **Partiel** — parcours actuel attend un double-tap écran pour le réveil ; gestes disponibles, respiration absente |
| T06 — Peur / serrer | Réveiller par appui, choisir Peur et maintenir l'appui jusqu'à validation | Réveil par appui, serrage reconnu, respiration guidée et parcours terminé | **Partiel** — réveil par appui simple non implémenté ; respiration absente |
| T07 — Tristesse / bercer | Réveiller par appui, choisir Tristesse, bercer BAO jusqu'à validation | Réveil par appui, bercements reconnus, respiration guidée et parcours terminé | **Partiel** — réveil par appui simple non implémenté ; respiration absente |
| T08 — Joie | Réveiller par appui et choisir Joie | Réveil par appui, BAO dit « Super ! », puis respiration guidée | **Partiel** — réveil par appui simple non implémenté ; respiration absente |

> La version actuelle ne sépare pas encore les parcours classique et poche : elle emploie le double-tap écran pour le réveil. Confirmer avec la Product Owner si l'équipe doit livrer les deux modes dans ce sprint.

## Parcours de démarrage — US-16 à US-20

| ID | Étapes | Résultat attendu | État initial |
|---|---|---|---|
| T09 — Premier allumage | Lancer BAO pour la première fois | Bonjour et présentation de BAO | **Hors périmètre actuel** — parcours d'onboarding absent |
| T10 — Promesses | Suivre la présentation et accepter en serrant BAO | Promesses énoncées ; serrage enregistré comme acceptation | **Hors périmètre actuel** — parcours d'onboarding absent |
| T11 — Apprentissage des gestes | Effectuer successivement souffle, bercement et serrage guidés | Consigne et détection correctes pour les trois gestes | **Hors périmètre actuel** — apprentissage absent ; souffle non relié au parcours |
| T12 — Signal parental | Déclencher le test du lien parental | Signal de test visible uniquement après consentement | **Hors périmètre actuel** — lien parental v2 absent |
| T13 — Première respiration | Terminer le premier exercice guidé | Cycles de 3 s inspiration / 3 s expiration puis confirmation de fin | **Bloqué** — exercice de respiration absent |

## Tests complémentaires

| ID | Étapes | Résultat attendu | État initial |
|---|---|---|---|
| T14 — Aucun geste | Activer le test capteur, ne pas interagir pendant 60 s | Aucun geste reconnu ni progression du parcours | À exécuter sur téléphone |
| T15 — Mauvais geste | Choisir une émotion et effectuer un autre geste que celui demandé | Aucun succès ni progression incorrecte | À exécuter sur téléphone |
| T16 — Gestes successifs | Enchaîner plusieurs gestes, revenir au choix d'émotion puis recommencer | Pas de double comptage, de fuite d'écouteur ou de réaction d'une ancienne émotion | À exécuter sur téléphone |
| T17 — Mise en veille pendant respiration | Démarrer une respiration, tenter le geste de mise en veille | BAO reste éveillé pendant l'exercice | **Bloqué** — respiration absente |
| T18 — Consentement parental | Refuser le partage, puis tenter d'envoyer un signal parental | Aucun signal n'est envoyé sans consentement | **Hors périmètre actuel** — lien parental v2 absent |
| T19 — Compatibilité Android | Répéter T05 à T08 sur Android, noter les permissions et erreurs console | Réveil, capteurs, voix et gestes utilisables sans régression | À exécuter sur appareil Android |

## Feuille de résultats à remplir

| ID test | Date / testeur | Appareil / OS / navigateur | Résultat (OK / KO / bloqué) | Preuve / événement dashboard | Anomalie |
|---|---|---|---|---|---|
| T01–T19 |  |  |  |  |  |

## Fiche anomalie

Créer une fiche distincte par défaut observé. Ne pas créer de bug pour une fonctionnalité déclarée hors périmètre sans validation de la Product Owner.

| Champ | À renseigner |
|---|---|
| ID | BUG-S3-xx |
| Test lié | Txx |
| Parcours / émotion |  |
| Appareil / OS / navigateur |  |
| Étapes pour reproduire |  |
| Résultat attendu |  |
| Résultat observé |  |
| Source dashboard / heure |  |
| Gravité | Bloquante / majeure / mineure |
| Statut | À qualifier / à corriger / corrigée / retestée |

## Critères de clôture US-15

- Les résultats réels des parcours disponibles sont saisis, y compris les échecs et les limites matérielles.
- Chaque anomalie a un identifiant, des étapes de reproduction, une gravité et un statut ; les corrections sont retestées.
- Les tests bloqués ou hors périmètre sont signalés à la Product Owner, jamais présentés comme réussis.
- La Sprint Review présente les preuves, les anomalies ouvertes et les décisions de périmètre.