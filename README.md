# BAO — Bulbe A Optimisme · « dans la poche »

Prototype du parcours **BAO dans la poche** : une webapp installable (PWA) qui tourne sur
l'iPhone SE glissé dans la coque de BAO. BAO se réveille par un appui sur l'écran, demande à
l'enfant son émotion, l'accompagne avec un geste (serrer, secouer, bercer) puis termine par
un exercice de cohérence cardiaque.

- Prod : https://bao.pierre.lebeuz.fr
- Stack : Vue 3 + TypeScript + PrimeVue + Vite (PWA)

## Docs

- [Analyse du parcours et faisabilité](docs/analyse.md)
- [Architecture](docs/architecture.md)
- [Déploiement](docs/deploiement.md)
- [Backlog](docs/backlog.md)
- [User stories (PO)](docs/user-stories.md)

## Dev

```
npm install
npm run dev
```

Les capteurs (secousse, bercement) nécessitent HTTPS et un vrai téléphone :
`npm run dev:mobile` puis ouvrir `https://<ip-du-pc>:5173` sur l'iPhone (même Wi-Fi),
accepter l'avertissement de certificat.
