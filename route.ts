# CougImmo 🏠

**CRM de gestion de patrimoine immobilier multi-entités**

Application web moderne pour gérer plusieurs entités propriétaires, leurs biens, locataires, baux, paiements, quittances et travaux depuis une interface unique.

---

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Framework | Next.js 14 (App Router) |
| Base de données | PostgreSQL (Render.com) |
| ORM | Prisma |
| Auth | NextAuth.js (credentials + JWT) |
| UI | Tailwind CSS + shadcn/ui |
| PDF | @react-pdf/renderer |
| Email | Resend |
| Stockage docs | Supabase Storage |
| Hébergement | Vercel (front) + Render (DB) |

---

## Démarrage rapide

### 1. Prérequis
- Node.js 18+
- PostgreSQL (local ou Render.com)

### 2. Installation

```bash
git clone <repo>
cd cougimmo
npm install
```

### 3. Variables d'environnement

```bash
cp .env.example .env
```

Remplir le fichier `.env` :

```env
DATABASE_URL="postgresql://user:password@host:5432/cougimmo?sslmode=require"
NEXTAUTH_SECRET="votre-secret-aleatoire-long"
NEXTAUTH_URL="http://localhost:3000"
RESEND_API_KEY="re_xxxxxxxxxxxx"
```

### 4. Base de données

```bash
npm run db:push      # Crée les tables
npm run db:seed      # Injecte les données de démo
```

### 5. Lancement

```bash
npm run dev
# → http://localhost:3000
```

---

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@cougimmo.fr | admin123 |
| Comptable | comptable@cougimmo.fr | compta123 |
| Gestionnaire | gestionnaire@cougimmo.fr | gestion123 |

---

## Entités préconfigurées

| Entité | Type | Couleur |
|--------|------|---------|
| Père — Nom propre | Personne physique | 🔵 Bleu |
| SC Immobilier | SC | 🟡 Or |
| SCI JSCI Invest | SCI | 🟢 Vert |

---

## Architecture des modules

```
app/
├── dashboard/          # Tableau de bord (KPIs, alertes)
├── entities/           # Entités propriétaires (admin)
│   ├── new/            # Formulaire création
│   └── [id]/edit/      # Formulaire modification
├── properties/         # Biens immobiliers
│   ├── new/            # Formulaire création
│   └── [id]/           # Fiche bien (bail, paiements, travaux, docs)
├── tenants/            # Locataires
│   ├── new/            # Formulaire création + bail
│   └── [id]/           # Fiche locataire (historique complet)
├── leases/             # Baux actifs
├── payments/           # Paiements mensuels + validation
├── receipts/           # Quittances (génération + envoi)
├── notices/            # Avis d'échéance (génération + envoi masse)
├── reminders/          # Relances impayés (auto + manuel)
├── revisions/          # Réindexations IRL/ILC (calcul + courrier)
├── interventions/      # Travaux & interventions
│   └── new/            # Formulaire nouvelle intervention
├── documents/          # Bibliothèque documentaire
├── search/             # Recherche globale cross-entités
└── settings/           # Utilisateurs & rôles (admin)

api/
├── entities/           # CRUD entités
├── properties/         # CRUD biens
├── tenants/            # CRUD locataires
├── leases/             # CRUD + résiliation baux
├── payments/[id]/      # Validation paiement
├── receipts/           # Génération + validation + envoi
├── notices/            # Génération masse + envoi
├── reminders/          # Envoi relances
├── revisions/          # Application réindexation
├── interventions/      # CRUD travaux
└── users/              # CRUD utilisateurs
```

---

## Rôles et permissions

| Action | Admin | Gestionnaire | Comptable | Lecteur |
|--------|:-----:|:------------:|:---------:|:-------:|
| Entités (CRUD) | ✅ | ❌ | ❌ | ❌ |
| Biens (CRUD) | ✅ | ✅ | ❌ | 👁 |
| Locataires (CRUD) | ✅ | ✅ | ❌ | 👁 |
| Baux | ✅ | ✅ | 👁 | 👁 |
| Paiements | ✅ | ❌ | ✅ | ❌ |
| Quittances | ✅ | ❌ | ✅ | ❌ |
| Avis d'échéance | ✅ | ❌ | ✅ | ❌ |
| Réindexations | ✅ | ❌ | ✅ | ❌ |
| Relances | ✅ | ✅ | ❌ | ❌ |
| Travaux | ✅ | ✅ | ❌ | 👁 |
| Documents | ✅ | ✅ | 👁 | 👁 |
| Paramètres | ✅ | ❌ | ❌ | ❌ |

---

## Types de baux supportés

- **Bail nu** — Révision IRL, durée 3 ans, dépôt 1 mois
- **Bail meublé** — Révision IRL, durée 1 an, dépôt 2 mois
- **Bail commercial** — Révision ILC/ICC/ILAT, durée 9 ans, dépôt variable

---

## Workflow paiement → quittance

```
1. Génération avis d'échéance (auto mensuel ou manuel)
   ↓
2. Suivi paiement (statut EN_ATTENTE)
   ↓
3. Clic "Valider paiement reçu" → statut RECU
   ↓
4. Génération quittance PDF
   ↓
5. Validation manuelle de la quittance
   ↓
6. Envoi par email au locataire
   ↓
7. Archivage PDF dans le dossier locataire
```

---

## Réindexation automatique

- Détection automatique des baux dont la date anniversaire arrive
- Calcul du nouveau loyer : `nouveau loyer = ancien loyer × (nouvel indice / ancien indice)`
- Saisie manuelle ou récupération API INSEE (IRL/ILC)
- Génération courrier de révision
- Mise à jour automatique du bail et des paiements futurs
- Historique complet des révisions par bail

---

## Déploiement production

### Vercel
```bash
vercel --prod
```

### Render.com (PostgreSQL)
1. Créer une base PostgreSQL sur Render
2. Copier la `DATABASE_URL` dans les variables d'env Vercel
3. `npm run db:push` depuis le terminal Render ou en local avec la prod URL

### Variables requises en production
```env
DATABASE_URL=
NEXTAUTH_SECRET=           # openssl rand -base64 32
NEXTAUTH_URL=              # https://votre-domaine.com
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=
```

---

## À développer (roadmap)

- [ ] Génération PDF quittances (@react-pdf)
- [ ] Envoi emails Resend (avis, quittances, relances)
- [ ] Import/export CSV locataires
- [ ] Stockage documents Supabase Storage
- [ ] Récupération indices IRL/ILC depuis API INSEE
- [ ] Application mobile (PWA)
- [ ] Notifications push (baux expirant, impayés)
- [ ] Rapport comptable annuel par entité
- [ ] Intégration signature électronique
- [ ] Module DPE / diagnostics

---

## Scripts disponibles

```bash
npm run dev          # Développement local
npm run build        # Build production
npm run start        # Démarrer en production
npm run db:push      # Synchroniser le schéma Prisma
npm run db:migrate   # Migration avec historique
npm run db:studio    # Prisma Studio (GUI base de données)
npm run db:seed      # Données de démonstration
npm run db:generate  # Regénérer le client Prisma
```

---

*CougImmo — Gestion de patrimoine immobilier · 2024*
