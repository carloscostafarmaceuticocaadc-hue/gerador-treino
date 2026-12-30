# Treino Carlos Costa

Plano de treino de segunda a sexta para ganhar massa ou definir, com login local e links de vídeo.

- Versão web: abra `index.html` (ou o site do GitHub Pages). Clique no nome do exercício para ver a animação ilustrativa e as dicas de execução (`animacoes.js`).
- Versão terminal: `python3 gerador_treino.py`
- Testes: `python3 -m unittest -v`

As contas da versão web ficam só no navegador (localStorage).

## Base de usuários (Supabase)

- `supabase/schema.sql`: tabelas `perfis`, `planos` e `admins`, com regras de acesso (cada aluno só vê os próprios dados; o administrador vê todos).
- `config.js`: URL do projeto e *anon public key* do Supabase. Nunca coloque a *service_role key* no site.
- `supabase/teste-schema.mjs`: testa as regras de acesso num PostgreSQL local (`npm i @electric-sql/pglite@0.3 && node supabase/teste-schema.mjs`).

## Avaliação e protocolo

- `protocolo.js`: calcula IMC, gasto calórico (Mifflin-St Jeor), meta de calorias, macros, água e um cardápio de exemplo a partir da avaliação do aluno. Menores de 18 anos e condições de risco não recebem dieta.
- Testes: `node --test teste-protocolo.js`.
- Tabela `avaliacoes` no `supabase/schema.sql` (rode o arquivo de novo no SQL Editor para criá-la).

## Privacidade (LGPD)

- `privacidade.html`: Política de Privacidade (texto-base; recomenda-se revisão por advogado).
- Cadastro exige consentimento; contas antigas aceitam no próximo login. Sem consentimento, o banco recusa a avaliação de saúde.
- O aluno pode excluir a própria conta (função `excluir_minha_conta`), o que apaga perfil, plano e avaliação.
- Preencha `contato` em `config.js` com o e-mail ou WhatsApp para assuntos de dados pessoais.

## Layout e aplicativo

- Menu lateral (Avaliação, Meu protocolo, Meu treino, Alunos para o administrador, Minha senha e Sair); no celular abre pelo botão ☰.
- "Baixar app": o site pode ser instalado como aplicativo (`manifest.webmanifest`, `sw.js`, ícones `icone-*.png`).

## Usuários (administrador)

- Página "Usuários": nome, e-mail, WhatsApp, perfil (Aluno ou Administrador), avisar por e-mail, WhatsApp (futuro), ativo e nova senha.
- Funções no banco: `admin_atualizar_usuario` e `admin_definir_senha` (só administradores). Conta desativada não entra no site nem salva dados.

## Explorar por músculo

- `musculos.js`: 14 grupos musculares, exercícios de cada um e o desenho do corpo (frente e costas) clicável. Testes: `node --test teste-musculos.js`.
- Vídeos próprios: coloque MP4 em `videos/` e ligue ao exercício em `videos/videos.json` (veja `videos/LEIA-ME.md`).
- O músculo trabalhado acende em vermelho na animação e aparece num mini corpo nos cartões.
