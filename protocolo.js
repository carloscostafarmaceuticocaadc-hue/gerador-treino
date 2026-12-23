/* Protocolo de dieta e treino a partir da avaliação do aluno.
 *
 * Estimativas de referência (não substituem nutricionista ou médico):
 * - Gasto em repouso (TMB): Mifflin-St Jeor.
 * - Gasto total: TMB x fator de atividade.
 * - Perder peso: déficit de 20%, nunca abaixo da TMB nem de 1200 kcal (mulher) / 1500 kcal (homem).
 * - Ganhar massa: superávit de 10%.
 * - Proteína: 2,0 g/kg (perder) ou 1,8 g/kg (ganhar), sobre o peso de referência (IMC 25 se o IMC passar de 30).
 * - Gordura: 25% das calorias. Carboidrato: o restante. Água: 35 ml/kg.
 */
(function (raiz) {
  "use strict";

  const ATIVIDADE = {
    sedentario: { nome: "Sedentário (só o treino da academia, trabalho sentado)", fator: 1.375 },
    moderado:   { nome: "Moderado (treino + anda bastante no dia a dia)", fator: 1.55 },
    alto:       { nome: "Alto (treino + trabalho físico pesado)", fator: 1.725 }
  };
  const EXPERIENCIA = {
    nunca:   { nome: "Nunca treinei ou parei há mais de 1 ano", nivel: "iniciante" },
    pouco:   { nome: "Treino há menos de 6 meses", nivel: "iniciante" },
    medio:   { nome: "Treino há 6 meses a 2 anos", nivel: "intermediario" },
    muito:   { nome: "Treino há mais de 2 anos", nivel: "avancado" }
  };
  const OBJETIVO = {
    perder: { nome: "Perder peso (definir)", treino: "definicao", ajuste: -0.20, proteina: 2.0 },
    ganhar: { nome: "Ganhar massa muscular", treino: "massa", ajuste: 0.10, proteina: 1.8 }
  };
  const RESTRICOES = {
    vegetariano: "Vegetariano (come ovos e laticínios)",
    lactose: "Sem lactose",
    gluten: "Sem glúten"
  };
  // Condições em que o site NÃO calcula dieta e encaminha a um profissional.
  const CONDICOES = {
    gestante: "Gestante ou amamentando",
    diabetes: "Diabetes",
    renal: "Doença nos rins",
    cardiaco: "Problema cardíaco ou pressão alta sem controle",
    transtorno: "Histórico de transtorno alimentar (anorexia, bulimia, compulsão)",
    lesao: "Lesão ou dor que limita algum movimento"
  };
  const SEM_DIETA = ["gestante", "diabetes", "renal", "cardiaco", "transtorno"];

  const LIMITES = { idade: [14, 90], peso: [35, 250], altura: [130, 220], refeicoes: [3, 6] };

  function validar(d) {
    const erros = [];
    if (!["M", "F"].includes(d.sexo)) erros.push("Informe o sexo.");
    for (const [campo, [min, max]] of Object.entries(LIMITES)) {
      const v = Number(d[campo]);
      if (!Number.isFinite(v) || v < min || v > max) erros.push(`${campo[0].toUpperCase() + campo.slice(1)} deve estar entre ${min} e ${max}.`);
    }
    if (!ATIVIDADE[d.atividade]) erros.push("Informe o nível de atividade.");
    if (!EXPERIENCIA[d.experiencia]) erros.push("Informe há quanto tempo treina.");
    if (!OBJETIVO[d.objetivo]) erros.push("Informe o objetivo.");
    return erros;
  }

  const arred = (x, passo = 1) => Math.round(x / passo) * passo;

  function calcular(d) {
    const erros = validar(d);
    if (erros.length) throw new Error(erros.join(" "));
    const peso = Number(d.peso), altura = Number(d.altura), idade = Number(d.idade);
    const m = altura / 100, imc = peso / (m * m);
    const obj = OBJETIVO[d.objetivo];
    const condicoes = (d.condicoes || []).filter(c => CONDICOES[c]);
    const alertas = [];
    let dietaLiberada = true;

    if (idade < 18) { dietaLiberada = false; alertas.push("Menores de 18 anos devem ter a alimentação orientada por nutricionista ou pediatra. O site mostra só o treino."); }
    const graves = condicoes.filter(c => SEM_DIETA.includes(c));
    if (graves.length) { dietaLiberada = false; alertas.push(`Por causa de: ${graves.map(c => CONDICOES[c].toLowerCase()).join(", ")}, a dieta precisa ser feita por nutricionista com acompanhamento médico. O site mostra só o treino.`); }
    if (condicoes.includes("lesao")) alertas.push("Com lesão ou dor, adapte ou retire os exercícios que doem e procure um fisioterapeuta ou médico.");
    if (d.objetivo === "perder" && imc < 18.5) { dietaLiberada = false; alertas.push("Seu IMC está abaixo do normal: não é indicado fazer dieta para perder peso. Procure um nutricionista."); }
    if (imc >= 35) alertas.push("Com IMC acima de 35, faça avaliação médica antes de começar e prefira exercícios de baixo impacto no início.");

    const tmb = 10 * peso + 6.25 * altura - 5 * idade + (d.sexo === "M" ? 5 : -161);
    const gasto = tmb * ATIVIDADE[d.atividade].fator;
    const piso = Math.max(tmb, d.sexo === "M" ? 1500 : 1200);
    let meta = gasto * (1 + obj.ajuste);
    let noPiso = false;
    if (meta < piso) { meta = piso; noPiso = true; }

    const pesoRef = imc > 30 ? 25 * m * m : peso;
    const proteina = arred(obj.proteina * pesoRef);
    const gordura = arred(meta * 0.25 / 9);
    const carbo = Math.max(0, arred((meta - proteina * 4 - gordura * 9) / 4));
    const kcal = arred(proteina * 4 + gordura * 9 + carbo * 4, 10);

    const ritmo = d.objetivo === "perder"
      ? `${(peso * 0.005).toFixed(1).replace(".", ",")} a ${(peso * 0.01).toFixed(1).replace(".", ",")} kg por semana`
      : `${(peso * 0.0025).toFixed(1).replace(".", ",")} a ${(peso * 0.005).toFixed(1).replace(".", ",")} kg por semana`;

    return {
      imc: Math.round(imc * 10) / 10,
      classeImc: imc < 18.5 ? "abaixo do peso" : imc < 25 ? "peso normal" : imc < 30 ? "sobrepeso" : imc < 35 ? "obesidade grau I" : imc < 40 ? "obesidade grau II" : "obesidade grau III",
      tmb: arred(tmb, 10), gasto: arred(gasto, 10),
      dietaLiberada, alertas, noPiso,
      kcal, proteina, gordura, carbo,
      agua: Math.round(peso * 0.035 * 10) / 10,
      ritmo,
      refeicoes: dietaLiberada ? cardapio(kcal, Number(d.refeicoes), d.restricoes || []) : [],
      treino: { objetivo: obj.treino, nivel: EXPERIENCIA[d.experiencia].nivel }
    };
  }

  // ---------------------------------------------------------------- cardápio de exemplo
  // Porções para 2000 kcal; são ajustadas proporcionalmente à meta do aluno.
  function alimentos(restricoes) {
    const veg = restricoes.includes("vegetariano"), lac = restricoes.includes("lactose"), glu = restricoes.includes("gluten");
    const leite = lac ? "leite sem lactose" : "leite desnatado";
    const iogurte = lac ? "iogurte natural sem lactose" : "iogurte natural";
    const queijo = lac ? "queijo sem lactose" : "queijo branco";
    const pao = glu ? ["tapioca", 60, "g de goma"] : ["pão integral", 2, "fatias"];
    const proteinaAlmoco = veg ? ["tofu firme ou proteína de soja hidratada", 150, "g"] : ["peito de frango ou carne magra (pesado pronto)", 130, "g"];
    const proteinaJanta = veg ? ["ovos", 3, "unidades"] : ["peixe, frango ou ovos (pesado pronto)", 120, "g"];
    return {
      cafe: { nome: "Café da manhã", itens: [[...pao], ["ovos mexidos", 2, "unidades"], [queijo, 30, "g"], ["fruta (mamão, banana ou maçã)", 1, "unidade"], ["café sem açúcar ou com adoçante", 1, "xícara"]], kcal: 0.22 },
      lancheManha: { nome: "Lanche da manhã", itens: [[iogurte, 170, "g"], ["aveia em flocos", 20, "g"], ["fruta", 1, "unidade"]], kcal: 0.10 },
      almoco: { nome: "Almoço", itens: [["arroz (pesado pronto)", 150, "g"], ["feijão", 1, "concha média"], [...proteinaAlmoco], ["salada de folhas e legumes à vontade", 0, ""], ["azeite de oliva", 1, "colher de sobremesa"]], kcal: 0.30 },
      lancheTarde: { nome: "Lanche da tarde (pré-treino)", itens: [[...pao], [veg ? "pasta de amendoim" : "frango desfiado ou atum", veg ? 20 : 60, "g"], ["banana", 1, "unidade"]], kcal: 0.13 },
      jantar: { nome: "Jantar (pós-treino)", itens: [["batata, mandioca ou arroz (pesado pronto)", 150, "g"], [...proteinaJanta], ["legumes cozidos à vontade", 0, ""], ["azeite de oliva", 1, "colher de sobremesa"]], kcal: 0.20 },
      ceia: { nome: "Ceia", itens: [[leite, 200, "ml"], ["castanhas", 15, "g"]], kcal: 0.05 }
    };
  }
  const ESTRUTURA = {
    3: ["cafe", "almoco", "jantar"],
    4: ["cafe", "almoco", "lancheTarde", "jantar"],
    5: ["cafe", "lancheManha", "almoco", "lancheTarde", "jantar"],
    6: ["cafe", "lancheManha", "almoco", "lancheTarde", "jantar", "ceia"]
  };
  const CONTAVEIS = ["unidade", "unidades", "fatias", "concha média", "colher de sobremesa", "xícara"];

  function porcao(qtd, unidade, fator) {
    if (!qtd) return "";
    if (unidade === "xícara") return `${qtd} ${unidade}`;
    if (CONTAVEIS.includes(unidade)) {
      const n = Math.max(1, Math.round(qtd * fator * 2) / 2);
      const texto = String(n).replace(".5", " e meia").replace(/^0 e meia/, "meia");
      const u = unidade === "unidades" && n <= 1 ? "unidade" : unidade === "unidade" && n > 1 ? "unidades" : unidade;
      return `${texto} ${u}`;
    }
    return `${Math.max(5, Math.round(qtd * fator / 5) * 5)} ${unidade}`;
  }

  function cardapio(kcal, nRefeicoes, restricoes) {
    const base = alimentos(restricoes), chaves = ESTRUTURA[nRefeicoes] || ESTRUTURA[5];
    const soma = chaves.reduce((s, k) => s + base[k].kcal, 0);
    const fator = kcal / 2000;
    return chaves.map(k => ({
      nome: base[k].nome,
      kcal: Math.round(kcal * base[k].kcal / soma / 10) * 10,
      itens: base[k].itens.map(([nome, qtd, un]) => {
        const p = porcao(qtd, un, fator * (1 / soma));
        return p ? `${p} de ${nome}` : nome[0].toUpperCase() + nome.slice(1);
      })
    }));
  }

  const api = { ATIVIDADE, EXPERIENCIA, OBJETIVO, RESTRICOES, CONDICOES, LIMITES, validar, calcular };
  if (typeof module !== "undefined") module.exports = api; else raiz.Protocolo = api;
})(typeof window !== "undefined" ? window : globalThis);
