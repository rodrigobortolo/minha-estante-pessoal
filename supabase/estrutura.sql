-- =====================================================================
-- MINHA ESTANTE PESSOAL — estrutura do banco no Supabase (PostgreSQL)
-- Como usar: Painel do Supabase → SQL Editor → New query → cole tudo → Run
-- =====================================================================

-- Pode ser no MESMO projeto da Minha Estante: aqui a tabela é "itens_pessoal".
-- A tabela "itens" (da Minha Estante) não é tocada.

-- 1. A tabela: uma linha por item da estante.
--    "dados" guarda o item inteiro em JSON (jsonb). Assim, quando o site
--    ganhar campos novos, não precisamos mudar a tabela.
create table if not exists public.itens_pessoal (
  user_id        uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id             text        not null,
  dados          jsonb       not null,
  atualizado_em  timestamptz not null default now(),
  primary key (user_id, id)          -- o mesmo id pode existir em contas diferentes
);

-- 2. Segurança (RLS = Row Level Security): liga as regras por linha.
--    Sem uma regra que permita, ninguém lê nem escreve nada.
alter table public.itens_pessoal enable row level security;

-- 3. As regras: cada pessoa só enxerga e mexe nas PRÓPRIAS linhas.
--    auth.uid() = o id de quem está logado no site.
drop policy if exists "ver os meus itens"    on public.itens_pessoal;
drop policy if exists "criar os meus itens"  on public.itens_pessoal;
drop policy if exists "mudar os meus itens"  on public.itens_pessoal;
drop policy if exists "apagar os meus itens" on public.itens_pessoal;

create policy "ver os meus itens"    on public.itens_pessoal for select to authenticated using (auth.uid() = user_id);
create policy "criar os meus itens"  on public.itens_pessoal for insert to authenticated with check (auth.uid() = user_id);
create policy "mudar os meus itens"  on public.itens_pessoal for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "apagar os meus itens" on public.itens_pessoal for delete to authenticated using (auth.uid() = user_id);

-- 4. Permissão para usuários logados usarem a tabela (as regras acima continuam valendo).
grant select, insert, update, delete on public.itens_pessoal to authenticated;

-- 5. Atualiza "atualizado_em" sozinho a cada mudança.
create or replace function public.marcar_atualizacao_pessoal() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

drop trigger if exists itens_pessoal_atualizado on public.itens_pessoal;
create trigger itens_pessoal_atualizado before update on public.itens_pessoal
  for each row execute function public.marcar_atualizacao_pessoal();

-- Pronto! Para conferir: Table Editor → itens_pessoal (vai estar vazia até você entrar no site).
