# Déploiement

- URL : **https://bao.pierre.lebeuz.fr**
- Serveur : VPS-LL (`193.70.3.116`, Ubuntu 24.04, alias SSH `VPS-LL`)
- Repo : `github.com/PieroLB/bao`, branche `main`

## Principe : chaque push sur `main` part en prod

GitHub Actions (`.github/workflows/deploy.yml`) à chaque push sur `main` :

1. `npm ci` → `npm run build` (type-check + build Vite)
2. `rsync --delete` du dossier `dist/` vers `/srv/bao/www` (utilisateur `deploy`)

Si le build échoue, rien n'est déployé. Suivi : onglet *Actions* du repo ou `gh run watch`.

## Serveur (déjà en place)

- **Caddy** sert tous les sites du VPS, HTTPS automatique (Let's Encrypt).
  `/etc/caddy/Caddyfile` importe `/etc/caddy/sites/*.caddy`.
- Site BAO : `/etc/caddy/sites/bao.caddy` → fichiers statiques de `/srv/bao/www`
  (propriétaire `deploy`). `sw.js` et `index.html` en `no-cache`, `/assets/*` en cache long.
- Le build produit aussi `dist/dashboard/index.html` : l'URL `/dashboard` sert le dashboard avec le certificat public du domaine, sans certificat local auto-signé.
- Après modification : `sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy`.

## Secrets GitHub

| Secret | Rôle |
|---|---|
| `DEPLOY_SSH_KEY` | clé privée dédiée (`github-actions-bao`), sa clé publique est dans `~deploy/.ssh/authorized_keys` |
| `DEPLOY_KNOWN_HOSTS` | empreinte du serveur (`ssh-keyscan -t ed25519 193.70.3.116`) |
| `VITE_PRIMEVUE_LICENSE` | licence PrimeVue, injectée au build. En local : `.env.local` (copie de `.env.example`) |

⚠️ La licence PrimeVue est injectée dans le JS livré au navigateur : lisible par qui inspecte l'app.

Révoquer la clé de déploiement : supprimer la ligne `github-actions-bao` de
`/home/deploy/.ssh/authorized_keys`.

## Mise à jour sur l'iPhone

La PWA récupère la nouvelle version au prochain lancement (service worker en `autoUpdate`).
Si besoin : fermer complètement l'app et la relancer.
