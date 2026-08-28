-- GYMFLEX — schéma v0
-- Isolation multi-salle par salle_id (pas encore de plans d'abonnement / facturation).

create extension if not exists "uuid-ossp";

-- Une salle = un gérant indépendant utilisant l'app.
create table salles (
  id uuid primary key default uuid_generate_v4(),
  nom text not null,
  prefixe_export text not null,        -- ex: [GYMFLEX] — pré-rempli depuis "nom" à la création
  created_at timestamptz not null default now()
);

-- Comptes gérants/staff, rattachés à une salle.
create table gerants (
  id uuid primary key default uuid_generate_v4(),
  salle_id uuid not null references salles(id) on delete cascade,
  telephone text not null unique,
  nom text not null,
  created_at timestamptz not null default now()
);

-- Membres/clients de la salle.
create table clients (
  id uuid primary key default uuid_generate_v4(),
  salle_id uuid not null references salles(id) on delete cascade,
  nom text not null,
  prenom text not null,
  telephone text not null,
  qr_code_id text not null unique,      -- identifiant encodé dans le QR
  solde_credits int not null default 0, -- séances restantes (carnet)
  derniere_presence timestamptz,
  mode_paiement_pref text,              -- déduit des transactions, dénormalisé pour l'export CSV
  total_depense int not null default 0, -- FCFA, dénormalisé pour l'export CSV
  created_at timestamptz not null default now(),
  unique (salle_id, telephone)
);
create index idx_clients_salle_inactivite on clients (salle_id, derniere_presence);

-- Chaque encaissement / passage.
create table transactions (
  id uuid primary key default uuid_generate_v4(),
  salle_id uuid not null references salles(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  gerant_id uuid references gerants(id),
  prestation text not null,             -- 'Séance unique' | 'Pass 10 Entrées' | ...
  montant_total int not null,           -- FCFA
  montant_cash int not null default 0,
  montant_mobile int not null default 0,
  operateur_mobile text,                -- 'Wave' | 'Orange Money' | 'Free Money' | null
  ref_transaction_mobile text,          -- saisie manuelle en v0
  rendu_monnaie int not null default 0,
  statut_sync text not null default 'synced', -- 'pending' | 'synced' — géré côté client (IndexedDB) avant écriture ici
  created_at timestamptz not null default now()
);
create index idx_transactions_salle_date on transactions (salle_id, created_at);

-- Clôture de caisse journalière (v1, la table existe déjà pour ne pas migrer plus tard).
create table clotures (
  id uuid primary key default uuid_generate_v4(),
  salle_id uuid not null references salles(id) on delete cascade,
  date date not null,
  fond_initial int not null default 0,
  especes_comptees int not null default 0,
  theorique_cash int not null default 0,
  ecart int not null default 0,
  valide boolean not null default false,
  created_at timestamptz not null default now(),
  unique (salle_id, date)
);

-- Row Level Security : un gérant ne voit que sa propre salle.
alter table clients enable row level security;
alter table transactions enable row level security;
alter table clotures enable row level security;

create policy "gerant_scope_clients" on clients
  using (salle_id in (select salle_id from gerants where gerants.id = auth.uid()));
create policy "gerant_scope_transactions" on transactions
  using (salle_id in (select salle_id from gerants where gerants.id = auth.uid()));
create policy "gerant_scope_clotures" on clotures
  using (salle_id in (select salle_id from gerants where gerants.id = auth.uid()));

-- TEMPORAIRE (v0 uniquement) : il n'y a pas encore d'authentification gérant (étape 7),
-- donc la clé "anon" utilisée par l'app ne peut pas satisfaire auth.uid() ci-dessus,
-- et toutes les requêtes sont bloquées. Ces policies ouvrent l'accès en attendant.
-- ⚠️ À SUPPRIMER dès que l'étape 7 (auth gérant) est en place, sinon n'importe qui avec
-- la clé anon (publique par nature) peut lire/écrire toutes les salles.
create policy "v0_anon_read_clients" on clients for select using (true);
create policy "v0_anon_write_clients" on clients for insert with check (true);
create policy "v0_anon_read_transactions" on transactions for select using (true);
create policy "v0_anon_write_transactions" on transactions for insert with check (true);
