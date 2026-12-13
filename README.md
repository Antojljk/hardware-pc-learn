# HardwarePC — Parcours Technicien SAV

> Plateforme d'apprentissage interactive pour devenir technicien SAV PC en 12 semaines.
> Un seul parcours, progressif et guidé : cours, diagnostics, études de cas, examens blancs et mises en situation client.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)

## Le parcours

Un programme de 12 semaines, à raison d'environ 4 h par semaine :

- 39 cours répartis dans l'ordre des semaines
- 10 scénarios de diagnostic de pannes réelles
- 3 études de cas complètes en fin de parcours (capstone)
- 3 examens blancs pour valider les étapes
- Des mises en situation client pour travailler la communication technique

Chaque semaine combine théorie, atelier pratique, compétence client et un livrable concret.

## Fonctionnalités principales

| Module | Description |
|--------|-------------|
| **Tableau de bord** | Semaine en cours, progression du parcours, niveau, XP, série et domaines à renforcer |
| **Cours** | 39 cours classés par semaine, avec explication simple, approche technique, exemples, erreurs fréquentes et points clés |
| **Quiz** | Quiz libre et adaptatif, 55 questions catégorisées |
| **Examens blancs** | Examen Débutant, Assembleur et Technicien, chronométrés, avec historique |
| **Entretiens blancs** | 5 rôles × 4 niveaux, avec évaluation heuristique des réponses |
| **Diagnostic PC** | 10 scénarios de pannes réelles, raisonnement guidé et cause racine |
| **Mode technicien** | Diagnostic sans guidage, comme en intervention |
| **Mode client** | Simulation conversationnelle : technique et relation client |
| **Constructeur PC** | Vérification de compatibilité en direct et scoring performance / valeur / évolutivité |
| **Défis** | Configurations à budget imposé, avec contraintes |
| **Glossaire** | 134 termes, recherche et filtres par niveau et catégorie |
| **Révisions espacées** | Algorithme de type SM-2, cartes générées depuis le glossaire |
| **Tuteur IA** | Réponses locales, ou OpenAI / Gemini si une clé est fournie |
| **Progression** | Statistiques, graphiques, domaines forts et faibles, badges |
| **Monitoring et benchmarks** | Lecture des capteurs et interprétation des mesures |
| **Base de connaissances** | Fiches par catégorie de composant |
| **Admin** | Vue d'ensemble des contenus |

## Stack

- **Framework** : Next.js 14 (App Router) + TypeScript
- **UI** : Tailwind CSS, Lucide React
- **Base de données** : Prisma + PostgreSQL (`DATABASE_URL` + `DIRECT_URL`)
- **Paiements** : Stripe et PayPal, paiement unique du parcours (webhook Stripe)
- **Emails** : Resend (optionnel)
- **Auth** : JWT (jose) + bcryptjs, cookie de session httpOnly
- **Graphiques** : Recharts
- **Validation** : Zod

## Installation

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env : renseigner une base PostgreSQL (locale ou distante)

# 3. Initialiser la base de données + seed
npm run setup
# ou étape par étape :
npm run prisma:generate
npm run prisma:push
npm run prisma:seed

# 4. Lancer en dev
npm run dev
```

L'application sera accessible sur **http://localhost:3000**.

### Variables d'environnement

Voir `.env.example` pour la liste complète. Les principales :

```env
DATABASE_URL="postgresql://..."        # Base PostgreSQL (poolée)
DIRECT_URL="postgresql://..."          # Connexion directe (migrations)
JWT_SECRET="..."                       # 32+ caractères
NEXT_PUBLIC_APP_URL="http://localhost:3000"

OPENAI_API_KEY="..."                   # Optionnel — tuteur IA
GEMINI_API_KEY="..."                   # Optionnel — chat technicien

STRIPE_SECRET_KEY="..."                # Paiement unique du parcours
STRIPE_WEBHOOK_SECRET="..."            # Signature du webhook

ADMIN_USER_IDS="..."                   # Optionnel — IDs admin séparés par des virgules
```

Sans `OPENAI_API_KEY`, le tuteur fonctionne en mode local (banque de réponses pédagogiques pré-écrites). Sans `GEMINI_API_KEY`, le chat technicien bascule sur ses réponses de secours.

## Architecture

```
hardware-pc-learn/
├── prisma/
│   ├── schema.prisma           # Modèles : User, Lesson, QuizQuestion, Exam, … (PostgreSQL)
│   └── seed.ts                 # Peuple la DB depuis src/content/*
├── src/
│   ├── app/                    # Routes Next.js (App Router)
│   │   ├── api/                # API routes
│   │   ├── auth/               # Login / Register / Guest
│   │   ├── parcours/           # Programme Technicien SAV
│   │   ├── cours/              # Cours classés par semaine
│   │   ├── quiz/               # Quiz libre & adaptatif
│   │   ├── examens/            # Examens blancs
│   │   ├── entretiens/         # Entretiens simulés
│   │   ├── diagnostic/         # Laboratoire de diagnostic
│   │   ├── constructeur/       # Builder + défis
│   │   ├── glossaire/          # Glossaire
│   │   ├── revisions/          # Révisions espacées
│   │   ├── tuteur/             # Tuteur IA
│   │   ├── progression/        # Statistiques
│   │   ├── monitoring/         # Capteurs PC
│   │   ├── benchmarks/         # Comprendre les benchs
│   │   ├── base-connaissances/ # Fiches par catégorie
│   │   ├── mode-technicien/    # Diagnostic libre
│   │   ├── mode-client/        # Simulation client
│   │   ├── admin/              # Admin
│   │   ├── profil/             # Profil
│   │   └── parametres/         # Paramètres
│   ├── components/             # Composants partagés
│   │   └── shell/              # Layout (Sidebar, TopBar, MobileNav)
│   ├── content/                # Données pédagogiques (statiques)
│   │   ├── parcours-technicien-sav.ts  # Programme des 12 semaines
│   │   ├── courses.ts          # Cours
│   │   ├── quizzes.ts          # Questions & examens
│   │   ├── glossary.ts         # Glossaire
│   │   ├── components.ts       # Catalogue composants PC
│   │   └── diagnostics.ts      # Scénarios de diagnostic
│   └── lib/
│       ├── auth.ts             # Auth (JWT, sessions)
│       ├── compat.ts           # Compatibilité + scoring PC builds
│       ├── gamification.ts     # XP, streaks, mastery, badges
│       ├── interview.ts        # Banque questions + évaluateur heuristique
│       ├── prisma.ts           # Client Prisma
│       ├── utils.ts            # Helpers
│       └── xp.ts               # Niveaux + domaines
```

## Commandes utiles

```bash
npm run dev              # Dev server
npm run build            # Build production
npm run start            # Serveur production
npm run lint             # ESLint
npm run prisma:generate  # Régénère le client Prisma
npm run prisma:push      # Synchronise le schéma avec la DB
npm run prisma:seed      # Peuple la DB
npm run setup            # Tout en un : generate + push + seed
```

## Sécurité

- Mots de passe hashés (bcrypt, 10 rounds)
- Sessions JWT (jose, HS256) en cookie httpOnly
- Validation Zod côté serveur pour toutes les routes API
- Aucun secret exposé côté client
- Routes protégées (redirection vers `/auth` si non connecté)

## Système de progression

- **7 niveaux** : Débutant → Initié → Assembleur → Technicien I → Technicien confirmé → Expert → Maître
- **XP** : cours (30), quiz (10/q), examen (12/q), entretien (0.6 × score), diagnostic (0.5 × score), révision (2/q)
- **Badges** : premier cours, premier quiz, expert CPU / GPU, maître du dépannage, configuration parfaite, série de 7 jours…
- **Série** : nombre de jours consécutifs d'activité
- **Maîtrise par domaine** : calculée depuis les détails des quiz, avec quatre niveaux (maîtrisé, acquis, à renforcer, à travailler)
- **Révisions espacées** : algorithme de type SM-2, cartes générées depuis le glossaire au premier passage

## Licence et données

Tout le contenu pédagogique est original et techniquement validé.
Le runtime nécessite une base PostgreSQL. Stripe est requis pour le paiement du parcours ; Resend pour les emails, OpenAI et Gemini pour les assistants IA (ces trois derniers étant optionnels, avec des replis locaux).

---

Conçu pour les passionnés de hardware qui veulent en faire leur métier.