# Installation CougImmo — 5 minutes chrono

## Prérequis unique : Node.js
→ https://nodejs.org → bouton **LTS** → installer le .pkg

Vérifier : `node -v` (doit afficher v18+ ou v20+)

## Démarrer

```bash
# 1. Extraire et entrer dans le dossier
unzip cougimmo_v2.zip && cd cougimmo

# 2. Copier la config (SQLite local, aucun compte externe nécessaire)
cp .env.example .env

# 3. Installer + créer la base + données démo
npm install
npm run db:push
npm run db:seed

# 4. Lancer
npm run dev
```

Ouvrir → http://localhost:3000

## Connexion démo
| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@cougimmo.fr | admin123 |
| Comptable | comptable@cougimmo.fr | compta123 |
| Gestionnaire | gestionnaire@cougimmo.fr | gestion123 |

## Passer en production (PostgreSQL Render.com)
1. Créer une base PostgreSQL sur render.com
2. Dans `.env`, remplacer `DATABASE_URL` par l'URL Render
3. `npm run db:push` pour créer les tables
4. `npm run db:seed` pour les données initiales
5. Déployer sur Vercel : `npx vercel --prod`
