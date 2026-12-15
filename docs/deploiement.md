# Déploiement

- URL : **https://bao.pierre.lebeuz.fr**
- Serveur : VPS-LL (`ubuntu@193.70.3.116`, alias SSH `VPS-LL`)
- Repo : `github.com/PieroLB/bao`, branche `main`

## Principe : chaque push sur `main` part en prod

GitHub Actions (`.github/workflows/deploy.yml`) à chaque push sur `main` :

1. `npm ci` → `npm run build` (type-check + build Vite)
2. `rsync` du dossier `dist/` vers `/var/www/bao` sur le VPS via SSH

Si le build échoue, rien n'est déployé.

## Mise en place (une seule fois)

1. **DNS** : enregistrement `A` `bao.pierre.lebeuz.fr` → `193.70.3.116`
2. **VPS** : nginx + certbot
   ```
   sudo mkdir -p /var/www/bao && sudo chown ubuntu:ubuntu /var/www/bao
   # /etc/nginx/sites-available/bao  (voir ci-dessous), puis :
   sudo ln -s /etc/nginx/sites-available/bao /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d bao.pierre.lebeuz.fr
   ```
3. **Clé de déploiement** : paire SSH dédiée (pas la clé perso), clé publique dans
   `~/.ssh/authorized_keys` du VPS, clé privée dans le secret GitHub `DEPLOY_SSH_KEY`.
   Empreinte du serveur dans le secret `DEPLOY_KNOWN_HOSTS` (`ssh-keyscan 193.70.3.116`).
4. **Licence PrimeVue** : secret GitHub `VITE_PRIMEVUE_LICENSE`, passé en variable d'env au
   `npm run build`. En local : `.env.local` (copie de `.env.example`, non versionné).
   ⚠️ La clé est injectée dans le JS livré au navigateur : elle reste lisible par qui inspecte l'app.

## Config nginx

```nginx
server {
    server_name bao.pierre.lebeuz.fr;
    root /var/www/bao;
    index index.html;

    # le service worker et index.html ne doivent jamais être mis en cache
    location = /sw.js       { add_header Cache-Control "no-cache"; }
    location = /index.html  { add_header Cache-Control "no-cache"; }
    location /assets/       { add_header Cache-Control "public, max-age=31536000, immutable"; }
    location /              { try_files $uri $uri/ /index.html; }
}
```

## Mise à jour sur l'iPhone

La PWA récupère la nouvelle version au prochain lancement (service worker en `autoUpdate`).
Si besoin : fermer complètement l'app et la relancer.
