// Testes do mapa de músculos. Como rodar: node --test teste-musculos.js
const test = require("node:test");
const assert = require("node:assert");
globalThis.window = { matchMedia: null };
require("./animacoes.js");
const M = require("./musculos.js");
const EX = Object.keys(globalThis.window.Animacoes.EX);

test("todo exercício de cada grupo existe com animação", () => {
  for (const g of M.GRUPOS) for (const ex of g.exercicios) assert.ok(EX.includes(ex), `${g.nome}: "${ex}" não tem animação`);
});

test("todo exercício com animação aparece em pelo menos um grupo", () => {
  const usados = new Set(M.GRUPOS.flatMap(g => g.exercicios));
  for (const ex of EX) assert.ok(usados.has(ex), `"${ex}" não está em nenhum grupo`);
});

test("14 grupos, sem exercício repetido dentro do grupo e nenhum grupo vazio", () => {
  assert.strictEqual(M.GRUPOS.length, 14);
  for (const g of M.GRUPOS) {
    assert.ok(g.exercicios.length > 0, g.nome);
    assert.strictEqual(new Set(g.exercicios).size, g.exercicios.length, g.nome);
  }
});

test("Pernas reúne quadríceps, posterior, glúteos e panturrilha sem repetir", () => {
  const pernas = M.porId("pernas");
  for (const id of ["quadriceps", "posterior", "gluteos", "panturrilha"])
    for (const ex of M.porId(id).exercicios) assert.ok(pernas.exercicios.includes(ex), `${id}: ${ex}`);
  assert.deepStrictEqual(pernas.regioes.sort(), ["gluteos", "panturrilha", "posterior", "quadriceps"]);
});

test("todo músculo do corpo (frente e costas) leva a um grupo existente", () => {
  for (const vista of ["frente", "costas"]) {
    const svg = M.corpo(vista);
    const ids = [...svg.matchAll(/data-musculo="([a-z]+)"/g)].map(m => m[1]);
    assert.ok(ids.length >= 8, vista);
    for (const id of ids) assert.ok(M.porId(id), `${vista}: ${id}`);
  }
});

test("todo grupo (exceto Pernas) pode ser clicado no corpo", () => {
  const todos = new Set([...M.corpo("frente").matchAll(/data-musculo="([a-z]+)"/g), ...M.corpo("costas").matchAll(/data-musculo="([a-z]+)"/g)].map(m => m[1]));
  for (const g of M.GRUPOS) if (g.id !== "pernas") assert.ok(todos.has(g.id), `${g.nome} não aparece no desenho`);
});

test("mini corpo destaca só os músculos pedidos", () => {
  const svg = M.mini(["peito"]);
  assert.strictEqual((svg.match(/regiao sel/g) || []).length, 2); // peito esquerdo e direito
  assert.ok(M.mini(["costas"]).includes('data-musculo="costas"'));
});

test("todo exercício tem músculo trabalhado válido", () => {
  const { ALVO } = globalThis.window.Animacoes;
  for (const ex of EX) {
    assert.ok(ALVO[ex] && ALVO[ex].length, `"${ex}" sem alvo`);
    for (const m of ALVO[ex]) assert.ok(M.porId(m), `${ex}: ${m}`);
  }
});

test("o músculo trabalhado de cada exercício está no grupo correspondente", () => {
  const { ALVO } = globalThis.window.Animacoes;
  for (const ex of EX) for (const m of ALVO[ex]) assert.ok(M.porId(m).exercicios.includes(ex), `${ex} não está em ${m}`);
});
