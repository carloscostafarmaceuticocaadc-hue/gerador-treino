// Testes do cálculo do protocolo. Como rodar: node --test teste-protocolo.js
const test = require("node:test");
const assert = require("node:assert");
const P = require("./protocolo.js");

const base = { sexo: "M", idade: 30, peso: 80, altura: 180, atividade: "sedentario", experiencia: "medio", objetivo: "perder", refeicoes: 5, restricoes: [], condicoes: [] };

test("TMB pela fórmula de Mifflin-St Jeor", () => {
  // 10*80 + 6,25*180 - 5*30 + 5 = 1780
  assert.strictEqual(P.calcular(base).tmb, 1780);
  // mulher: 10*60 + 6,25*165 - 5*25 - 161 = 1345,25
  assert.strictEqual(P.calcular({ ...base, sexo: "F", peso: 60, altura: 165, idade: 25 }).tmb, 1350);
});

test("perder peso aplica déficit de 20% e ganhar aplica superávit de 10%", () => {
  const gasto = 1780 * 1.375;
  assert.ok(Math.abs(P.calcular(base).kcal - gasto * 0.8) <= 15);
  assert.ok(Math.abs(P.calcular({ ...base, objetivo: "ganhar" }).kcal - gasto * 1.1) <= 15);
});

test("meta nunca fica abaixo da TMB nem do piso de 1200 kcal (mulher)", () => {
  const r = P.calcular({ ...base, sexo: "F", peso: 50, altura: 155, idade: 60, objetivo: "perder" });
  assert.ok(r.kcal >= Math.max(1200, r.tmb) - 10, `kcal ${r.kcal}, tmb ${r.tmb}`);
  assert.ok(r.noPiso);
});

test("macros fecham a meta calórica", () => {
  const r = P.calcular(base);
  const soma = r.proteina * 4 + r.gordura * 9 + r.carbo * 4;
  assert.ok(Math.abs(soma - r.kcal) <= 10);
  assert.strictEqual(r.proteina, 160); // 2,0 g/kg x 80 kg
});

test("com IMC acima de 30 a proteína usa o peso de referência (IMC 25)", () => {
  const r = P.calcular({ ...base, peso: 120 });
  assert.strictEqual(r.proteina, Math.round(2 * 25 * 1.8 * 1.8)); // 162 g, não 240 g
});

test("menor de idade e condições de risco não recebem dieta", () => {
  assert.strictEqual(P.calcular({ ...base, idade: 16 }).dietaLiberada, false);
  for (const c of ["gestante", "diabetes", "renal", "cardiaco", "transtorno"]) {
    const r = P.calcular({ ...base, condicoes: [c] });
    assert.strictEqual(r.dietaLiberada, false, c);
    assert.strictEqual(r.refeicoes.length, 0, c);
  }
  assert.strictEqual(P.calcular({ ...base, condicoes: ["lesao"] }).dietaLiberada, true);
});

test("IMC baixo não recebe dieta para perder peso", () => {
  assert.strictEqual(P.calcular({ ...base, peso: 55, altura: 180 }).dietaLiberada, false);
  assert.strictEqual(P.calcular({ ...base, peso: 55, altura: 180, objetivo: "ganhar" }).dietaLiberada, true);
});

test("cardápio respeita o número de refeições e as restrições", () => {
  for (const n of [3, 4, 5, 6]) assert.strictEqual(P.calcular({ ...base, refeicoes: n }).refeicoes.length, n);
  const veg = JSON.stringify(P.calcular({ ...base, restricoes: ["vegetariano", "lactose", "gluten"] }).refeicoes);
  assert.ok(!/frango|carne|peixe|atum/.test(veg), "vegetariano sem carne");
  assert.ok(!/pão|desnatado|queijo branco|iogurte natural,/.test(veg), "sem glúten e sem lactose");
  assert.ok(/tapioca/.test(veg) && /sem lactose/.test(veg) && /tofu/.test(veg));
});

test("calorias das refeições somam a meta", () => {
  const r = P.calcular(base);
  const soma = r.refeicoes.reduce((s, x) => s + x.kcal, 0);
  assert.ok(Math.abs(soma - r.kcal) <= 30, `${soma} vs ${r.kcal}`);
});

test("treino indicado vem do objetivo e da experiência", () => {
  assert.deepStrictEqual(P.calcular(base).treino, { objetivo: "definicao", nivel: "intermediario" });
  assert.deepStrictEqual(P.calcular({ ...base, objetivo: "ganhar", experiencia: "nunca" }).treino, { objetivo: "massa", nivel: "iniciante" });
});

test("dados fora dos limites são recusados", () => {
  assert.throws(() => P.calcular({ ...base, peso: 20 }), /Peso/);
  assert.throws(() => P.calcular({ ...base, altura: 300 }), /Altura/);
  assert.throws(() => P.calcular({ ...base, sexo: "" }), /sexo/);
});
