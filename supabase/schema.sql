-- GitHub Wrapped — esquema do banco (rodar no SQL Editor do Supabase)

create table if not exists wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table if not exists reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

-- índices para o ranking e para contar reações
create index if not exists wrapped_views_idx on wrapped (views desc);
create index if not exists reactions_wrapped_idx on reactions (wrapped_id);

-- leitura pública; escrita só pelo servidor (chave secreta ignora o RLS)
alter table wrapped enable row level security;
alter table reactions enable row level security;
create policy "leitura publica" on wrapped for select using (true);
create policy "leitura publica" on reactions for select using (true);

-- contador de visualizações sem condição de corrida
create or replace function increment_views(w uuid) returns void
language sql
set search_path = public
as $$
  update wrapped set views = views + 1 where id = w;
$$;

-- ranking de reações: total por Wrapped
create or replace view wrapped_reactions with (security_invoker = true) as
select
  w.id,
  w.username,
  w.year,
  w.views,
  count(r.id)::int as total_reactions
from wrapped w
left join reactions r on r.wrapped_id = w.id
group by w.id;

-- Permissões: projetos novos do Supabase não liberam automaticamente as
-- tabelas criadas por SQL. Só o servidor (service_role = chave secreta) acessa;
-- o navegador nunca fala com o banco, então anon/authenticated ficam de fora.
grant usage on schema public to service_role;
grant select, insert, update, delete on wrapped, reactions to service_role;
grant select on wrapped_reactions to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function increment_views(uuid) to service_role;
