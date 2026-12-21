# RIVOX — Application React

Site de démonstration de services à domicile, développé en React et JavaScript avec Vite.

## Démarrer

Installer Node.js et npm, puis ouvrir un terminal dans ce dossier :

```bash
npm ci
npm run dev
```

Ouvrir l'adresse affichée dans le terminal. Si PowerShell bloque `npm.ps1`, utiliser `npm.cmd ci` puis `npm.cmd run dev`.

## Commandes

- `npm run build` : compiler le site dans `dist/`.
- `npm run preview` : consulter le build.
- `npm run demo` : servir le build avec Node.js, sur http://127.0.0.1:4173.
- `npm run lint` : vérifier le code.
- `npm test` : lancer les tests unitaires.
- `npm run test:e2e` : lancer les tests Playwright avec Firefox (`npx playwright install firefox` si nécessaire).

## Fichiers

- `src/` : pages, composants, styles, données et logique de réservation.
- `public/` : images, logos, icônes et polices utilisés par le site.
- `tests/` : tests de parcours et d'accessibilité.
- `scripts/build-geography.mjs` : reconstruire les données des localités.

Les images et polices de `public/` font partie du site. Leurs sources et licences sont conservées dans ce dossier. Les sources géographiques sont indiquées dans `src/data/SOURCES.md`.

Les profils, prix et offres sont fictifs. Les réservations restent dans le stockage local du navigateur ; il n'y a ni compte, ni serveur métier, ni paiement.
