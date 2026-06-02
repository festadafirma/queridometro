-- ============================================================
-- QUERIDÔMETRO — Schema Principal
-- Execute este SQL no Supabase SQL Editor
-- ============================================================

-- Extensões
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABELAS
-- ============================================================

-- Empresas
create table if not exists public.companies (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  logo_url    text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Votações
create table if not exists public.votings (
  id                uuid primary key default uuid_generate_v4(),
  company_id        uuid not null references public.companies(id) on delete cascade,
  title             text not null,
  description       text,
  slug              text not null unique,
  status            text not null default 'draft' check (status in ('draft', 'active', 'closed')),
  allow_multiple    boolean not null default true,
  realtime_results  boolean not null default false,
  limit_device      boolean not null default true,
  starts_at         timestamptz,
  ends_at           timestamptz,
  created_at        timestamptz not null default now()
);

-- Participantes
create table if not exists public.participants (
  id             uuid primary key default uuid_generate_v4(),
  voting_id      uuid not null references public.votings(id) on delete cascade,
  name           text not null,
  nickname       text,
  photo_url      text,
  display_order  int not null default 0,
  active         boolean not null default true
);

-- Reações / Emojis
create table if not exists public.reactions (
  id             uuid primary key default uuid_generate_v4(),
  voting_id      uuid not null references public.votings(id) on delete cascade,
  emoji          text not null,
  label          text not null,
  description    text,
  color          text not null default '#ff1ab8',
  display_order  int not null default 0
);

-- Votos (anônimos)
create table if not exists public.votes (
  id              uuid primary key default uuid_generate_v4(),
  voting_id       uuid not null references public.votings(id) on delete cascade,
  participant_id  uuid not null references public.participants(id) on delete cascade,
  reaction_id     uuid not null references public.reactions(id) on delete cascade,
  device_hash     text not null,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
create index if not exists idx_votings_company on public.votings(company_id);
create index if not exists idx_votings_slug on public.votings(slug);
create index if not exists idx_votings_status on public.votings(status);
create index if not exists idx_participants_voting on public.participants(voting_id);
create index if not exists idx_reactions_voting on public.reactions(voting_id);
create index if not exists idx_votes_voting on public.votes(voting_id);
create index if not exists idx_votes_participant on public.votes(participant_id);
create index if not exists idx_votes_reaction on public.votes(reaction_id);
create index if not exists idx_votes_device on public.votes(voting_id, device_hash);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.companies        enable row level security;
alter table public.votings          enable row level security;
alter table public.participants     enable row level security;
alter table public.reactions        enable row level security;
alter table public.votes            enable row level security;

-- COMPANIES: autenticados gerenciam, público lê ativas
create policy "admin_all_companies" on public.companies
  for all to authenticated using (true) with check (true);

create policy "public_read_companies" on public.companies
  for select to anon using (active = true);

-- VOTINGS: autenticados gerenciam, público lê ativas
create policy "admin_all_votings" on public.votings
  for all to authenticated using (true) with check (true);

create policy "public_read_votings" on public.votings
  for select to anon using (status in ('active', 'closed'));

-- PARTICIPANTS: autenticados gerenciam, público lê ativos
create policy "admin_all_participants" on public.participants
  for all to authenticated using (true) with check (true);

create policy "public_read_participants" on public.participants
  for select to anon using (active = true);

-- REACTIONS: autenticados gerenciam, público lê
create policy "admin_all_reactions" on public.reactions
  for all to authenticated using (true) with check (true);

create policy "public_read_reactions" on public.reactions
  for select to anon using (true);

-- VOTES: autenticados gerenciam, público insere e lê
create policy "admin_all_votes" on public.votes
  for all to authenticated using (true) with check (true);

create policy "public_insert_votes" on public.votes
  for insert to anon with check (true);

create policy "public_read_votes" on public.votes
  for select to anon using (true);

-- ============================================================
-- DADOS MOCKADOS PARA TESTES
-- ============================================================

-- Empresa de exemplo
insert into public.companies (id, name, slug, active) values
  ('00000000-0000-0000-0000-000000000001', 'Acme Corp', 'acme-corp', true),
  ('00000000-0000-0000-0000-000000000002', 'Tech Startup', 'tech-startup', true)
on conflict (id) do nothing;

-- Votação de exemplo (ATIVA para testes imediatos)
insert into public.votings (
  id, company_id, title, description, slug,
  status, allow_multiple, realtime_results, limit_device
) values (
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Oscar da Firma 2026',
  'Vote nos seus colegas com os emojis que melhor os representam! 🎉',
  'oscar-da-firma-2026',
  'active', true, true, true
) on conflict (id) do nothing;

-- Participantes
insert into public.participants (voting_id, name, nickname, display_order) values
  ('00000000-0000-0000-0001-000000000001', 'Ana Carolina', 'Ana Ca', 0),
  ('00000000-0000-0000-0001-000000000001', 'Bruno Mendes', 'Brunão', 1),
  ('00000000-0000-0000-0001-000000000001', 'Carla Souza', 'Carlinha', 2),
  ('00000000-0000-0000-0001-000000000001', 'Diego Lima', 'Diegão', 3),
  ('00000000-0000-0000-0001-000000000001', 'Eva Martins', 'Evinha', 4)
on conflict do nothing;

-- Emojis/Reações
insert into public.reactions (voting_id, emoji, label, color, display_order) values
  ('00000000-0000-0000-0001-000000000001', '❤️', 'Amor', '#ef4444', 0),
  ('00000000-0000-0000-0001-000000000001', '🤯', 'Impressionante', '#8b5cf6', 1),
  ('00000000-0000-0000-0001-000000000001', '😂', 'Engraçado', '#f59e0b', 2),
  ('00000000-0000-0000-0001-000000000001', '🔥', 'Em Chamas', '#f97316', 3),
  ('00000000-0000-0000-0001-000000000001', '🐍', 'Cobra', '#22c55e', 4),
  ('00000000-0000-0000-0001-000000000001', '🏆', 'Campeão', '#eab308', 5),
  ('00000000-0000-0000-0001-000000000001', '🫶', 'Carinho', '#ec4899', 6),
  ('00000000-0000-0000-0001-000000000001', '🤬', 'Irritante', '#ef4444', 7),
  ('00000000-0000-0000-0001-000000000001', '💡', 'Criativo', '#fbbf24', 8),
  ('00000000-0000-0000-0001-000000000001', '🦂', 'Escorpião', '#dc2626', 9),
  ('00000000-0000-0000-0001-000000000001', '🪴', 'Plant Parent', '#16a34a', 10),
  ('00000000-0000-0000-0001-000000000001', '😴', 'Sonolento', '#64748b', 11)
on conflict do nothing;
