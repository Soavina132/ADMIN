# Lalao MADA — Ludo & Domino

Application web frontend pour les jeux Ludo et Domino en ligne.

## Stack
- React 18 + TypeScript
- Vite (build)
- Tailwind CSS
- Supabase (backend + auth + realtime)
- React Router

## Configuration
Variables d'environnement (voir .env):
- `VITE_SUPABASE_URL` — URL du projet Supabase
- `VITE_SUPABASE_PROJECT_ID` — ID du projet
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Clé publique (anon)

## Développement
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Déploiement Vercel
Le projet est configuré pour Vercel (voir vercel.json).

## Fonctionnalités
- Authentification (téléphone + mot de passe)
- Jeu de Ludo (plateau, dé, pions)
- Jeu de Domino (plateau, tuiles, mains)
- Tournois (inscription, classement)
- Hall of Fame (gagnants de tournois)
- Bonus quotidien
- Système de parrainage
- Profil joueur (solde, ELO, statistiques)
