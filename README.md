# Treino Carlos Costa

Plano de treino de segunda a sexta para ganhar massa ou definir, com login local e links de vídeo.

- Versão web: abra `index.html` (ou o site do GitHub Pages). Clique no nome do exercício para ver a animação ilustrativa e as dicas de execução (`animacoes.js`).
- Versão terminal: `python3 gerador_treino.py`
- Testes: `python3 -m unittest -v`

As contas da versão web ficam só no navegador (localStorage).

## Base de usuários (Supabase)

- `supabase/schema.sql`: tabelas `perfis`, `planos` e `admins`, com regras de acesso (cada aluno só vê os próprios dados; o administrador vê todos).
- `config.js`: URL do projeto e *anon public key* do Supabase. Nunca coloque a *service_role key* no site.
- `supabase/teste-schema.mjs`: testa as regras de acesso num PostgreSQL local (`npm i @electric-sql/pglite@0.2 && node supabase/teste-schema.mjs`).
