-- Base de usuários do Treino Carlos Costa (Supabase / PostgreSQL)
-- Como usar: no painel do Supabase, abra "SQL Editor" > "New query", cole este arquivo inteiro e clique em "Run".
-- Pode ser executado mais de uma vez sem perder dados.

-- 1. Perfil de cada aluno (1 linha por conta de login)
create table if not exists public.perfis (
  id         uuid primary key references auth.users (id) on delete cascade,
  nome       text not null check (char_length(nome) between 2 and 80),
  whatsapp   text check (whatsapp ~ '^[0-9]{10,13}$'),
  email      text not null,
  criado_em  timestamptz not null default now()
);

-- Consentimento LGPD (versão do texto aceito e quando foi aceito)
alter table public.perfis add column if not exists consentimento_em timestamptz;
alter table public.perfis add column if not exists consentimento_versao text check (char_length(consentimento_versao) <= 20);

-- Acessos ao site (o treinador vê quem está usando)
alter table public.perfis add column if not exists ultimo_acesso timestamptz;
alter table public.perfis add column if not exists acessos int not null default 0;

-- 2. Último plano gerado por cada aluno
create table if not exists public.planos (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  objetivo      text not null check (objetivo in ('massa', 'definicao')),
  nivel         text not null check (nivel in ('iniciante', 'intermediario', 'avancado')),
  atualizado_em timestamptz not null default now()
);

-- 3. Administradores (só pode ser alterado pelo SQL Editor; o site não consegue gravar aqui)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Função usada pelas regras de acesso para saber se quem está logado é administrador
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfis (id, nome, whatsapp, email, consentimento_em, consentimento_versao)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), split_part(new.email, '@', 1)),
    nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'whatsapp', ''), '\D', '', 'g'), ''),
    new.email,
    case when nullif(new.raw_user_meta_data ->> 'consentimento', '') is not null then now() end,
    left(nullif(new.raw_user_meta_data ->> 'consentimento', ''), 20)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ao_cadastrar on auth.users;
create trigger ao_cadastrar
  after insert on auth.users
  for each row execute function public.criar_perfil();

-- Cria o perfil de quem se cadastrou antes deste arquivo ser rodado
insert into public.perfis (id, nome, whatsapp, email)
select u.id,
       coalesce(nullif(trim(u.raw_user_meta_data ->> 'nome'), ''), split_part(u.email, '@', 1)),
       nullif(regexp_replace(coalesce(u.raw_user_meta_data ->> 'whatsapp', ''), '\D', '', 'g'), ''),
       u.email
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- LGPD: consentimento e exclusão da conta pelo próprio aluno
create or replace function public.tem_consentimento()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.perfis where id = auth.uid() and consentimento_em is not null);
$$;

-- O aluno registra que aceitou a Política de Privacidade (a data é sempre a do servidor)
create or replace function public.registrar_consentimento(versao text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  update public.perfis
     set consentimento_em = now(), consentimento_versao = left(versao, 20)
   where id = auth.uid();
end;
$$;

-- O aluno apaga a própria conta; perfil, plano e avaliação são apagados junto (on delete cascade)
create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.registrar_consentimento(text) from public, anon;
revoke execute on function public.excluir_minha_conta() from public, anon;
grant execute on function public.registrar_consentimento(text) to authenticated;
grant execute on function public.excluir_minha_conta() to authenticated;

-- Registra que o aluno abriu o site. Recarregar a página em menos de 30 minutos não conta como novo acesso.
create or replace function public.registrar_acesso()
returns void
language sql
security definer
set search_path = public
as $$
  update public.perfis
     set acessos = acessos + case when ultimo_acesso is null or ultimo_acesso < now() - interval '30 minutes' then 1 else 0 end,
         ultimo_acesso = now()
   where id = auth.uid();
$$;
revoke execute on function public.registrar_acesso() from public, anon;
grant execute on function public.registrar_acesso() to authenticated;

-- 4. Regras de acesso (Row Level Security): cada aluno só vê e altera os próprios dados.
alter table public.perfis enable row level security;
alter table public.planos enable row level security;
alter table public.admins enable row level security;

drop policy if exists "ver proprio perfil ou admin" on public.perfis;
create policy "ver proprio perfil ou admin" on public.perfis
  for select using (id = auth.uid() or public.eh_admin());

drop policy if exists "editar proprio perfil" on public.perfis;
create policy "editar proprio perfil" on public.perfis
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "ver proprio plano ou admin" on public.planos;
create policy "ver proprio plano ou admin" on public.planos
  for select using (user_id = auth.uid() or public.eh_admin());

drop policy if exists "criar proprio plano" on public.planos;
create policy "criar proprio plano" on public.planos
  for insert with check (user_id = auth.uid());

drop policy if exists "atualizar proprio plano" on public.planos;
create policy "atualizar proprio plano" on public.planos
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "admin ve admins" on public.admins;
create policy "admin ve admins" on public.admins
  for select using (user_id = auth.uid());

-- O aluno pode mudar nome e WhatsApp, mas não o e-mail nem a data de cadastro
revoke update on public.perfis from authenticated, anon;
grant update (nome, whatsapp) on public.perfis to authenticated;

-- 6. Avaliação do aluno (questionário que gera o protocolo de dieta e treino)
create table if not exists public.avaliacoes (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  sexo          text not null check (sexo in ('M', 'F')),
  idade         int  not null check (idade between 14 and 90),
  peso          numeric(5,1) not null check (peso between 35 and 250),
  altura        int  not null check (altura between 130 and 220),
  atividade     text not null check (atividade in ('sedentario', 'moderado', 'alto')),
  experiencia   text not null check (experiencia in ('nunca', 'pouco', 'medio', 'muito')),
  objetivo      text not null check (objetivo in ('perder', 'ganhar')),
  refeicoes     int  not null check (refeicoes between 3 and 6),
  restricoes    text[] not null default '{}' check (restricoes <@ array['vegetariano', 'lactose', 'gluten']),
  condicoes     text[] not null default '{}' check (condicoes <@ array['gestante', 'diabetes', 'renal', 'cardiaco', 'transtorno', 'lesao']),
  observacoes   text check (char_length(observacoes) <= 500),
  atualizado_em timestamptz not null default now()
);

alter table public.avaliacoes enable row level security;

drop policy if exists "ver propria avaliacao ou admin" on public.avaliacoes;
create policy "ver propria avaliacao ou admin" on public.avaliacoes
  for select using (user_id = auth.uid() or public.eh_admin());

drop policy if exists "criar propria avaliacao" on public.avaliacoes;
create policy "criar propria avaliacao" on public.avaliacoes
  for insert with check (user_id = auth.uid() and public.tem_consentimento());

drop policy if exists "atualizar propria avaliacao" on public.avaliacoes;
create policy "atualizar propria avaliacao" on public.avaliacoes
  for update using (user_id = auth.uid()) with check (user_id = auth.uid() and public.tem_consentimento());

-- Atualiza o cache da API para as tabelas novas aparecerem na hora
notify pgrst, 'reload schema';

-- 5. Tornar você administrador: cadastre-se no site primeiro, depois rode a linha abaixo
--    trocando o e-mail pelo seu (tire os dois traços do começo):
-- insert into public.admins (user_id) select id from auth.users where email = 'seu-email@exemplo.com' on conflict do nothing;
