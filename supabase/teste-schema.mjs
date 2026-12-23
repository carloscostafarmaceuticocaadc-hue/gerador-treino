// Testa as regras de acesso do schema.sql num PostgreSQL local (PGlite).
// Como rodar: npm i @electric-sql/pglite@0.2 && node supabase/teste-schema.mjs
import { PGlite } from "@electric-sql/pglite";
import fs from "fs";
const db = new PGlite();
let falhas = 0;
const ok = (n, c) => { if (!c) falhas++; console.log((c ? "OK    " : "FALHA ") + n); };
await db.exec(`
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
create role anon; create role authenticated;
grant usage on schema public, auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
`);
// no Supabase, o schema public já dá estes acessos por padrão às tabelas novas
await db.exec(`alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;`);
// conta criada ANTES do schema existir (caso real: cadastro feito antes de rodar o SQL)
const antiga = (await db.query(`insert into auth.users (email, raw_user_meta_data) values ('antiga@x.com', '{"nome":"Antiga","whatsapp":"(21) 98888-7777"}') returning id`)).rows[0].id;
const sql = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
await db.exec(sql); await db.exec(sql);
ok("schema roda duas vezes sem erro", true);
ok("conta antiga ganha perfil ao rodar o schema", (await db.query(`select * from public.perfis where id = $1`, [antiga])).rows[0]?.whatsapp === "21988887777");
const ins = async (email, meta) => (await db.query(`insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id`, [email, meta])).rows[0].id;
const ana = await ins("ana@x.com", { nome: "Ana", whatsapp: "(11) 99999-8888" });
const bia = await ins("bia@x.com", {});
const car = await ins("carlos@x.com", { nome: "Carlos" });
const p = Object.fromEntries((await db.query(`select * from public.perfis`)).rows.map(r => [r.email, r]));
ok("cadastro cria perfil com WhatsApp só com números", p["ana@x.com"].whatsapp === "11999998888" && p["ana@x.com"].nome === "Ana");
ok("sem nome, usa a parte do e-mail", p["bia@x.com"].nome === "bia");
await db.exec(sql.split("\n").find(l => l.startsWith("-- insert into public.admins")).slice(3).replace("seu-email@exemplo.com", "carlos@x.com"));
const como = async (uid, q, params) => { await db.exec(`reset role; select set_config('app.uid', '${uid}', false); set role authenticated;`); try { return await db.query(q, params); } finally { await db.exec("reset role"); } };
const falha = async (uid, q) => { try { await como(uid, q); return false; } catch { return true; } };
ok("aluno vê só o próprio perfil", (await como(ana, "select * from perfis")).rows.length === 1);
ok("admin vê todos os perfis", (await como(car, "select * from perfis")).rows.length === 4);
ok("aluno salva o próprio plano (upsert)", (await como(ana, "insert into planos (user_id, objetivo, nivel) values ($1,'massa','iniciante') on conflict (user_id) do update set nivel = excluded.nivel", [ana])).affectedRows === 1);
ok("aluno atualiza o próprio plano (upsert)", (await como(ana, "insert into planos (user_id, objetivo, nivel) values ($1,'definicao','avancado') on conflict (user_id) do update set objetivo = excluded.objetivo, nivel = excluded.nivel", [ana])).affectedRows === 1);
ok("aluno NÃO salva plano em nome de outro", await falha(ana, `insert into planos (user_id, objetivo, nivel) values ('${bia}','massa','iniciante')`));
ok("aluno não vê plano de outro", (await como(bia, "select * from planos")).rows.length === 0);
ok("admin vê o plano da aluna", (await como(car, "select * from planos")).rows.length === 1);
ok("aluno NÃO consegue virar admin", await falha(ana, `insert into admins (user_id) values ('${ana}')`));
ok("aluno NÃO muda o e-mail do perfil", await falha(ana, `update perfis set email = 'x@x.com' where id = '${ana}'`));
ok("aluno muda o próprio nome", (await como(ana, `update perfis set nome = 'Ana S.' where id = '${ana}'`)).affectedRows === 1);
ok("aluno não altera perfil de outro", (await como(ana, `update perfis set nome = 'hack' where id = '${bia}'`)).affectedRows === 0);
ok("objetivo inválido é recusado", await falha(ana, `update planos set objetivo = 'xyz' where user_id = '${ana}'`));
ok("aluno vê que não é admin", (await como(ana, "select * from admins")).rows.length === 0);
ok("admin vê que é admin", (await como(car, "select * from admins")).rows.length === 1);
ok("aluno salva a própria avaliação", (await como(ana, `insert into avaliacoes (user_id, sexo, idade, peso, altura, atividade, experiencia, objetivo, refeicoes, restricoes, condicoes) values ($1,'F',30,62.5,165,'moderado','pouco','perder',5,'{lactose}','{}') on conflict (user_id) do update set peso = excluded.peso`, [ana])).affectedRows === 1);
ok("aluno NÃO salva avaliação em nome de outro", await falha(ana, `insert into avaliacoes (user_id, sexo, idade, peso, altura, atividade, experiencia, objetivo, refeicoes) values ('${bia}','F',30,60,165,'moderado','pouco','perder',5)`));
ok("peso absurdo é recusado", await falha(bia, `insert into avaliacoes (user_id, sexo, idade, peso, altura, atividade, experiencia, objetivo, refeicoes) values ('${bia}','F',30,900,165,'moderado','pouco','perder',5)`));
ok("restrição desconhecida é recusada", await falha(bia, `insert into avaliacoes (user_id, sexo, idade, peso, altura, atividade, experiencia, objetivo, refeicoes, restricoes) values ('${bia}','F',30,60,165,'moderado','pouco','perder',5,'{xyz}')`));
ok("aluno não vê avaliação de outro", (await como(bia, "select * from avaliacoes")).rows.length === 0);
ok("admin vê a avaliação da aluna", (await como(car, "select * from avaliacoes")).rows.length === 1);
ok("visitante sem login não vê alunos", (await (async () => { await db.exec("select set_config('app.uid','',false); set role anon"); try { return (await db.query("select * from perfis")).rows.length; } finally { await db.exec("reset role"); } })()) === 0);
console.log(falhas ? `${falhas} FALHA(S)` : "TODOS OK");
