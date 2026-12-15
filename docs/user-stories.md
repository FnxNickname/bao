# User stories

Source : backlog de la PO (deck BAO). Statut pour **notre prototype « dans la poche »**.
✅ fait · 🟡 fait en partie · ⬜ à faire · — hors périmètre (autre parcours)

| ID | Parcours | En tant que… je veux… afin de… | Critères d'acceptation | Source | Statut |
|---|---|---|---|---|---|
| US-01 | Classique | enfant, réveiller BAO en lui donnant deux tapes, pour commencer à lui parler | Les deux tapes sont reconnues et BAO s'allume · BAO dit « Bonjour, quelle est ton émotion ? » | Slide 4 | 🟡 retenu à la place de US-09, tapes simulées par un double tap écran |
| US-02 | Classique | enfant, dire à BAO mon émotion (colère, peur, tristesse, joie), pour que BAO m'aide selon ce que je ressens | Les 4 émotions sont proposées · Le choix est reconnu · [Façon de choisir : US-21 à US-26] | Slide 4 | ✅ via US-21 |
| US-03 | Classique | enfant en colère, souffler sur BAO pour qu'il avale ma colère, pour me calmer sans crier | Le souffle est détecté · BAO montre qu'il « avale » la colère · La cohérence cardiaque suit | Slide 4 | — |
| US-04 | Classique | enfant qui a peur, serrer fort BAO, pour me sentir rassuré | La pression est détectée · La cohérence cardiaque suit | Slide 4 | 🟡 serrer = appui maintenu 3 s ; cohérence à venir |
| US-05 | Classique | enfant triste, bercer BAO, pour m'apaiser | Le bercement est détecté · La cohérence cardiaque suit | Slide 4 | 🟡 4 balancements ; cohérence à venir |
| US-06 | Classique | enfant joyeux, que BAO me réponde « Super ! », pour partager ma joie | BAO dit « Super ! » · La cohérence cardiaque suit | Slide 4 | 🟡 cohérence à venir |
| US-07 | Tous | enfant, faire un exercice de respiration guidé par la lumière de BAO, pour retrouver mon calme | « On respire ensemble ? » · Lumière bleue qui grandit 3 s puis diminue 3 s · Séance courte [durée à fixer] · « Bravo ! » | Slides 11-12 | ⬜ |
| US-08 | Tous | enfant, endormir BAO en lui donnant deux tapes, pour arrêter quand j'ai fini | « Je vais dormir. Bonne nuit ! » · La lumière s'éteint doucement · Impossible pendant la respiration | Slide 13 | — (voir US-11) |
| US-09 | Dans la poche | enfant, réveiller BAO en appuyant sur l'écran, pour commencer à lui parler | L'appui est reconnu et BAO s'allume · BAO dit « Bonjour, quelle est ton émotion ? » | Slide 5 | 🟡 remplacé par US-01 (choix équipe) |
| US-10 | Dans la poche | enfant en colère, serrer BAO et le secouer, pour évacuer ma colère | Serrage et secousse détectés · La cohérence cardiaque suit · Peur, tristesse, joie : comme US-04 à 06 | Slide 5 | 🟡 serrer = appui maintenu (option A) ; cohérence à venir |
| US-11 | Dans la poche | enfant, endormir BAO, pour arrêter quand j'ai fini | [Geste à définir] · Mêmes critères que US-08 | Slide 13 | 🟡 coucher BAO écran contre la table 2 s ; exception respiration à venir |
| US-12 | Lien parents | enfant, choisir si BAO prévient mes parents en le serrant pour dire oui, pour décider ce que je partage | « On prévient papa ou maman ? » · Sans « oui », rien n'est envoyé | Slide 7 | ⬜ v2 |
| US-13 | Lien parents | parent, voir la couleur de l'humeur de mon enfant sur un second écran, pour comprendre ce qu'il ressent | La couleur correspond à l'émotion · Seulement si l'enfant a dit oui | Slide 7 | ⬜ v2 |
| US-14 | Testeur | testeur, voir sur un tableau de bord quand BAO détecte bercer, souffler ou serrer, pour vérifier chaque interaction | Les trois interactions s'affichent quand elles se produisent · [Signal à définir] | Slide 8 | 🟡 dashboard intégré ; essais physiques et liaison du souffle au parcours à valider |
| US-15 | Testeur | testeur, dérouler chaque parcours de bout en bout, pour vérifier le prototype | Classique, dans la poche et démarrage testés · Chaque émotion dans chaque parcours | Slide 8 | 🟡 cahier de recette préparé ; exécution physique et parcours manquants à traiter |
| US-16 | Démarrage | enfant, que BAO s'allume et me dise « Bonjour ! » la première fois, pour faire connaissance | Premier allumage reconnu · BAO dit « Bonjour ! » | Slide 9 | — |
| US-17 | Démarrage | enfant, entendre les promesses de BAO et dire oui en le serrant, pour avoir confiance | BAO énonce ses promesses (slide 10) · Le serrage vaut accord | Slide 10 | — |
| US-18 | Démarrage | enfant, essayer chaque geste guidé par BAO, pour savoir comment lui parler | BAO guide chaque geste l'un après l'autre · Chaque geste est reconnu | Slide 11 | — |
| US-19 | Démarrage | enfant, faire un test du signal envoyé à mes parents, pour voir ce qui se passe | « On essaie de prévenir tes parents ? » · Le signal s'allume chez eux | Slide 11 | — |
| US-20 | Démarrage | enfant, faire mon premier exercice de respiration, pour apprendre à me calmer | Mêmes critères que US-07 | Slide 9 | — |
| US-21 | Choix de l'émotion | enfant, appuyer sur l'un des 4 boutons à visage, pour dire mon émotion sans parler | 4 boutons : colère, peur, tristesse, joie · Visage + couleur · L'appui lance le bon parcours | Projet d'origine | ✅ |
| US-22 | Choix de l'émotion | enfant, dire mon émotion à voix haute, pour lui parler comme à un ami | BAO écoute après sa question · « colère », « peur », « triste », « content » reconnus · Sinon il repose la question | Projet d'origine (micro) | ⬜ reconnaissance vocale peu fiable en PWA iOS |
| US-23 | Choix de l'émotion | enfant, toucher l'un des 4 visages affichés à l'écran, pour choisir sans trouver le mot | 4 visages avec leur nom · Le visage touché lance le bon parcours | Proposition | ✅ (même écran que US-21) |
| US-24 | Choix de l'émotion | enfant, faire directement le geste de mon émotion, pour ne pas avoir à choisir avant d'agir | Souffle = colère, serrage fort = peur, bercement = tristesse · [Geste joie à définir] · « Tu es en colère ? » | Proposition | ⬜ |
| US-25 | Choix de l'émotion | enfant, pencher BAO d'un côté pour choisir, pour choisir avec les mains | Un côté = une émotion · Inclinaison détectée, BAO nomme l'émotion · Confirmation en serrant | Proposition | ⬜ |
| US-26 | Choix de l'émotion | enfant, montrer une carte émotion à BAO, pour choisir avec un objet | 4 cartes illustrées · Reconnues par la caméra [faisabilité à vérifier] · BAO nomme l'émotion | Proposition | ⬜ |
