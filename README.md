# GYMFLEX — v0

POS offline-first pour salles de sport au Sénégal — encaissement Cash / Mobile Money, accès Pay-As-You-Go.

## Démarrage

```bash
npm install
cp .env.local.example .env.local   # renseigne tes clés Supabase
npm run dev
```

## Base de données

1. Crée un projet sur [supabase.com](https://supabase.com) (gratuit)
2. Exécute `supabase/schema.sql` dans l'éditeur SQL Supabase
3. Copie l'URL du projet et la clé "anon" dans `.env.local`

## Ce qui est fait (v0)

- Écran d'encaissement : recherche client, choix prestation, Cash / Mobile Money / Mixte
- Rendu de monnaie affiché en grand
- File offline (IndexedDB) : chaque transaction est enregistrée localement puis synchronisée
  automatiquement dès que la connexion revient (`lib/offlineQueue.ts`)
- Service worker basique pour que l'app charge même sans réseau (`public/sw.js`)
- Schéma Supabase complet (`supabase/schema.sql`), avec isolation multi-salle par `salle_id`
  et Row Level Security

## Prochaines étapes (dans l'ordre)

1. **Brancher la recherche client sur Supabase** (actuellement `CLIENTS_DEMO` en dur dans `app/page.tsx`)
   — avec un cache local des clients déjà vus pour que la recherche marche aussi hors-ligne
2. **Formulaire "nouveau client"** quand la recherche ne trouve personne
3. **Génération QR code** à la création du client + écran de scan (`html5-qrcode`, déjà en dépendance)
4. **Export CSV/VCF** avec préfixe `salles.prefixe_export`
5. **Bouton "Partager WhatsApp"** — lien `wa.me` avec message pré-rempli (liste des inactifs ou reçu individuel)
6. **Écran de clôture de caisse journalière** (la table `clotures` existe déjà dans le schéma)
7. **Auth gérant** (Supabase Auth par téléphone) pour remplacer `salle_id: "DEMO_SALLE_ID"` en dur

## Pourquoi ces choix

- **Offline-first dès la v0** : la connectivité en salle n'est pas garantie. Toute transaction
  passe d'abord par IndexedDB, jamais directement par le réseau — l'UI ne bloque jamais en attendant Supabase.
- **Pas d'API Mobile Money en v0** : la saisie de la référence de transaction est manuelle.
  L'intégration API Wave/Orange Money viendra en v2, une fois le produit validé sur le terrain.
- **Pas de facturation/abonnement en v0** : le multi-salle n'est qu'une isolation de données
  (`salle_id`), pas encore un vrai modèle SaaS avec plans payants.
