-- Cria só a tabela de avaliações (para quem já rodou o schema.sql antes).
-- Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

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
  for insert with check (user_id = auth.uid());

drop policy if exists "atualizar propria avaliacao" on public.avaliacoes;
create policy "atualizar propria avaliacao" on public.avaliacoes
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Atualiza o cache da API para a tabela nova aparecer na hora
notify pgrst, 'reload schema';
