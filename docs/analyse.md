# Analyse — BAO « dans la poche »

Source : deck *BAO — les parcours à prototyper* (Product Owner : Christelle Fritz).

## 1. Contexte

BAO (Bulbe A Optimisme) aide l'enfant à s'apaiser et à mettre un mot sur ce qu'il ressent.
Le démonstrateur est une **coque imprimée en 3D contenant un iPhone SE**. Notre webapp est donc
le « cerveau » de BAO : elle tourne en plein écran sur l'iPhone, parle, s'allume en couleur
et lit les capteurs pour reconnaître les gestes.

Posture retenue : **BAO est un confident**. Rien ne sort du téléphone sans l'accord de l'enfant.

## 2. Le parcours retenu : 03 — Dans la poche

```
Réveil (appui écran) → « Bonjour, quelle est ton émotion ? »
   ├─ Colère    → serrer BAO et le secouer ─┐
   ├─ Peur      → serrer fort BAO          ├─→ Exercice de cohérence cardiaque → « Bravo ! »
   ├─ Tristesse → bercer BAO               │
   └─ Joie      → BAO répond « Super ! »  ─┘
```

Différences avec le parcours classique : **réveil** (appui écran au lieu de deux tapes) et
**colère** (serrer + secouer au lieu de souffler). Pas de micro nécessaire.

### Cohérence cardiaque (commune à tous les parcours)

| Étape | Rendu |
|---|---|
| Invitation | « On respire ensemble ? », BAO s'allume en bleu |
| Inspire | la lumière bleue grandit pendant **3 s** |
| Expire | la lumière diminue pendant **3 s** |
| Durée | courte pour le prototype — **à fixer** (proposition : 1 min = 10 cycles) |
| Fin | « Bravo ! » |

Rythme 3 s / 3 s = rythme enfants 4-8 ans (D. O'Hare / Respirotec).

### Mise en sommeil

Classique : deux tapes → « Je vais dormir. Bonne nuit ! », la lumière s'éteint.
**Dans la poche : coucher BAO écran contre la table pendant 2 s** (capteur d'orientation) —
proposition implémentée, à valider par la PO. Jamais pendant un exercice de respiration.
Option : sommeil automatique après N minutes sans interaction.

## 3. Faisabilité technique (iPhone SE + Safari / PWA)

| Besoin | API web | Faisabilité | Remarque |
|---|---|---|---|
| Réveil par appui | Pointer events | ✅ | Ce premier appui sert aussi à débloquer le son et les capteurs (iOS exige un geste utilisateur) |
| Choix de l'émotion | Boutons tactiles | ✅ | 4 grandes zones colorées (rouge, jaune, bleu, vert). La reconnaissance vocale n'est pas fiable en PWA iOS |
| BAO parle | `speechSynthesis` (fr-FR) | ✅ | + texte affiché. Repli possible : fichiers audio enregistrés |
| BAO s'allume en couleur | CSS plein écran | ✅ | L'écran *est* la lumière de BAO |
| Secouer | `DeviceMotionEvent` (accéléromètre) | ✅ | Permission iOS `DeviceMotionEvent.requestPermission()` au réveil. HTTPS obligatoire |
| Bercer | `DeviceMotionEvent` (gyroscope / gravité) | ✅ | Oscillation lente (~0,3–1,5 Hz) répétée N fois |
| **Serrer** | — | ⚠️ | **Aucun capteur de pression** sur iPhone SE (pas de 3D Touch, `Touch.force` = 0). Voir §4 |
| Écran toujours allumé | Screen Wake Lock API | ⚠️ | iOS ≥ 16.4 ; support en mode PWA installée à vérifier sur l'appareil cible |
| Retour haptique | Vibration API | ❌ | Non supportée sur iOS. On s'en passe |
| Mode hors-ligne / installable | Service worker + manifest | ✅ | « Ajouter à l'écran d'accueil » depuis Safari |

## 4. Le problème du « serrer »

Le téléphone ne sait pas qu'on le serre. Proposition : **serrer = maintenir l'écran appuyé**
(la coque doit donc laisser l'écran accessible au toucher — c'est déjà le cas pour le réveil).

| Geste | Détection proposée |
|---|---|
| Peur — serrer fort | appui maintenu ≥ X s (seuil réglable, ex. 2 s) |
| Colère — serrer + secouer | appui maintenu **pendant** qu'une secousse est détectée |
| Contrat / « oui » (parcours 04, hors périmètre) | même geste que la peur |

Pistes écartées : capteur de pression externe via Web Bluetooth (non supporté par Safari iOS),
micro (bruit de frottement, peu fiable).

**Tous les seuils (durée d'appui, intensité de secousse, nombre de bercements) doivent être
réglables** depuis un écran de réglages caché : on calibre sur l'objet réel, dans la coque.
Cet écran affiche les signaux en direct — c'est aussi la base du parcours 02 « testeur ».

## 5. Périmètre

**Dans le prototype (v1)** : parcours « dans la poche » complet, cohérence cardiaque, mise en
sommeil, écran de réglages/signaux, PWA installable, déploiement continu.

**Hors périmètre v1** (à rediscuter) :
- Lien parents (« On prévient papa ou maman ? » + second écran couleur) : nécessite un petit
  serveur temps réel. Peut venir en v2.
- Parcours 01 classique, 02 testeur complet, 04 démarrage.
- Aucune donnée stockée côté serveur (cohérent avec la promesse de confidentialité).
  Seuls les réglages sont gardés en `localStorage`.

## 6. Questions ouvertes pour la PO

1. **Geste de mise en sommeil** dans la poche ? Proposition : double appui sur l'écran sur
   l'écran d'accueil, + sommeil auto après 5 min sans interaction.
2. **Durée de l'exercice** de cohérence cardiaque ? Proposition : 1 min.
3. **Choix de l'émotion** : boutons tactiles colorés OK ? (avec ou sans pictogrammes / visages)
4. **Serrer = appui maintenu** sur l'écran : acceptable pour le prototype ?
5. Joie → « Super ! » puis cohérence cardiaque aussi (le schéma l'indique) : confirmé ?
6. Version d'iOS de l'iPhone SE du démonstrateur (impacte Wake Lock et voix disponibles).
