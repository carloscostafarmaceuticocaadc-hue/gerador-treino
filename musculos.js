/* Explorar por músculo: grupos musculares, exercícios de cada grupo e o desenho do corpo clicável. */
(function (raiz) {
  "use strict";

  // Cada grupo lista os exercícios que trabalham o músculo (principais e auxiliares).
  const GRUPOS = [
    { id: "pernas", nome: "Pernas", junta: ["quadriceps", "posterior", "gluteos", "panturrilha"] },
    { id: "peito", nome: "Peito", exercicios: ["Supino reto", "Supino inclinado com halteres", "Crucifixo", "Crossover na polia"] },
    { id: "ombros", nome: "Ombros", exercicios: ["Desenvolvimento com halteres", "Elevação lateral", "Elevação frontal", "Face pull", "Supino inclinado com halteres"] },
    { id: "costas", nome: "Costas", exercicios: ["Puxada na frente", "Remada curvada", "Remada baixa", "Pulldown com corda"] },
    { id: "abdomen", nome: "Abdômen", exercicios: ["Prancha abdominal", "Abdominal infra", "Abdominal na polia"] },
    { id: "triceps", nome: "Tríceps", exercicios: ["Tríceps pulley", "Tríceps testa", "Tríceps corda"] },
    { id: "biceps", nome: "Bíceps", exercicios: ["Rosca direta", "Rosca alternada", "Rosca martelo"] },
    { id: "quadriceps", nome: "Quadríceps", exercicios: ["Agachamento livre", "Leg press", "Cadeira extensora", "Afundo"] },
    { id: "gluteos", nome: "Glúteos", exercicios: ["Elevação pélvica", "Agachamento livre", "Afundo", "Leg press", "Stiff"] },
    { id: "posterior", nome: "Posterior de coxa", exercicios: ["Stiff", "Mesa flexora", "Cadeira flexora", "Elevação pélvica"] },
    { id: "panturrilha", nome: "Panturrilha", exercicios: ["Panturrilha em pé", "Panturrilha sentado"] },
    { id: "antebraco", nome: "Antebraço", exercicios: ["Rosca martelo", "Rosca direta", "Rosca alternada"] },
    { id: "trapezio", nome: "Trapézio", exercicios: ["Face pull", "Remada curvada", "Remada baixa"] },
    { id: "lombar", nome: "Lombar", exercicios: ["Stiff", "Remada curvada", "Prancha abdominal"] }
  ];

  for (const g of GRUPOS) {
    if (g.junta) {
      const vistos = new Set(), lista = [];
      for (const id of g.junta) for (const ex of GRUPOS.find(x => x.id === id).exercicios) if (!vistos.has(ex)) { vistos.add(ex); lista.push(ex); }
      g.exercicios = lista;
      g.regioes = g.junta.slice();
    } else {
      g.regioes = [g.id];
    }
  }
  const porId = id => GRUPOS.find(g => g.id === id);

  // ---------------------------------------------------------------- desenho do corpo
  // Formas do lado direito do corpo (x > 80); o lado esquerdo é o espelho. viewBox 160 x 290.
  const FRENTE = {
    lado: [
      ["trapezio", "M81,41 L91,43 L101,53 L83,56 Z"],
      ["ombros", "M99,52 Q119,45 127,62 Q127,78 115,83 Q104,70 99,52 Z"],
      ["peito", "M82,57 L100,55 Q105,67 101,79 Q91,85 82,81 Z"],
      ["biceps", "M117,86 Q128,86 129,101 L125,114 Q116,114 114,101 Z"],
      ["antebraco", "M118,121 Q129,121 132,131 L138,162 Q131,166 125,162 L118,135 Z"],
      ["quadriceps", "M82,140 Q101,137 105,152 L103,198 Q93,208 85,198 Z"],
      ["panturrilha", "M86,216 Q100,213 100,226 L98,262 Q92,268 88,262 Z"]
    ],
    centro: [["abdomen", "M69,86 L91,86 L89,129 Q80,136 71,129 Z"]]
  };
  const COSTAS = {
    lado: [
      ["trapezio", "M80,42 L92,45 L103,55 L94,71 L80,86 Z"],
      ["ombros", "M99,52 Q119,45 127,62 Q127,78 115,83 Q104,70 99,52 Z"],
      ["costas", "M84,90 L95,75 Q106,85 104,103 Q98,115 84,113 Z"],
      ["triceps", "M117,86 Q128,86 129,101 L125,114 Q116,114 114,101 Z"],
      ["antebraco", "M118,121 Q129,121 132,131 L138,162 Q131,166 125,162 L118,135 Z"],
      ["gluteos", "M81,135 Q102,131 105,149 Q103,167 82,167 Z"],
      ["posterior", "M82,171 Q101,169 103,184 L101,210 Q93,215 85,209 Z"],
      ["panturrilha", "M86,216 Q100,213 100,226 L98,262 Q92,268 88,262 Z"]
    ],
    centro: [["lombar", "M70,115 L90,115 L89,132 L71,132 Z"]]
  };

  const BASE_LADO = `
    <path class="base" d="M108,58 Q123,70 125,97 L127,120 L135,162" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path class="base" d="M91,140 L94,205" stroke-width="23" fill="none" stroke-linecap="round"/>
    <path class="base" d="M93,212 L93,262 L95,280" stroke-width="15" fill="none" stroke-linecap="round"/>
    <ellipse class="base" cx="97" cy="284" rx="9" ry="3.6"/>`;
  const BASE_CENTRO = `
    <circle class="base" cx="80" cy="22" r="14"/>
    <rect class="base" x="74" y="33" width="12" height="12" rx="3"/>
    <path class="base" d="M58,52 Q80,41 102,52 L98,86 L93,132 Q98,140 100,150 L60,150 Q62,140 67,132 L62,86 Z"/>`;

  function regiao(id, d, rotulo, sel) {
    return `<path class="regiao${sel && sel.includes(id) ? " sel" : ""}" data-musculo="${id}" d="${d}"><title>${rotulo}</title></path>`;
  }
  // sel: ids de músculos já destacados (usado nas miniaturas)
  function corpo(vista, sel) {
    const m = vista === "frente" ? FRENTE : COSTAS;
    const rot = id => porId(id).nome;
    const lado = m.lado.map(([id, d]) => regiao(id, d, rot(id), sel)).join("");
    const centro = m.centro.map(([id, d]) => regiao(id, d, rot(id), sel)).join("");
    return `<svg viewBox="0 0 160 290" role="img" aria-label="Corpo visto ${vista === "frente" ? "de frente" : "de costas"}. Clique em um músculo para ver os exercícios." focusable="false">
      <g class="b">${BASE_CENTRO}<g>${BASE_LADO}</g><g transform="translate(160 0) scale(-1 1)">${BASE_LADO}</g></g>
      <g>${lado}${centro}</g>
      <g transform="translate(160 0) scale(-1 1)">${lado}</g>
    </svg>`;
  }

  // Mini corpo com os músculos trabalhados, na vista em que aparecem
  function mini(ids) {
    const naFrente = new Set(FRENTE.lado.concat(FRENTE.centro).map(r => r[0]));
    const vista = ids.some(i => naFrente.has(i)) ? "frente" : "costas";
    return corpo(vista, ids);
  }

  const api = { GRUPOS, porId, corpo, mini };
  if (typeof module !== "undefined") module.exports = api; else raiz.Musculos = api;
})(typeof window !== "undefined" ? window : globalThis);
