/* Animações ilustrativas dos exercícios (boneco estilizado em canvas).
 *
 * Vista lateral ("lado"): o boneco olha para a direita. Ângulos em graus:
 *   t  = tronco, medido a partir da vertical para CIMA (+ inclina para frente/direita)
 *   th = coxa, sh = canela, ua = braço, fa = antebraço: medidos a partir da vertical
 *        para BAIXO (+ aponta para frente/direita). Todos absolutos.
 *   anchor "tornozelo": o pé fica parado (ax, ay); anchor "quadril": o quadril fica parado (hx, hy).
 *   th2/sh2/ua2/fa2 = perna/braço do fundo (padrão: igual ao da frente).
 * Vista de frente ("frente"): ua/fa medidos da vertical para baixo, + para fora;
 *   s = encurtamento do braço (1 = no plano da tela, 0 = apontando para a câmera).
 */
(function () {
  "use strict";
  const W = 320, H = 240, CHAO = 222;
  const L = { tronco: 52, cabeca: 11, pescoco: 5, braco: 28, antebraco: 26, coxa: 42, canela: 40, pe: 13 };
  const COR = { corpo: "#f2f2f2", fundo: "#8a8a8a", equip: "#e10600", metal: "#5a5a5a", chao: "#333" };

  // vetor a partir da vertical para baixo
  const v = (a, len) => { const r = a * Math.PI / 180; return [Math.sin(r) * len, Math.cos(r) * len]; };
  const soma = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];

  // ------------------------------------------------------------------ exercícios
  const EX = {
    "Supino reto": {
      vista: "lado", anchor: "quadril", equip: [["banco", 60, 176, 150], ["barra"]],
      quadros: [
        { hx: 190, hy: 170, t: -90, th: 78, sh: 0, ua: 180, fa: 180 },
        { hx: 190, hy: 170, t: -90, th: 78, sh: 0, ua: 50, fa: 175 }],
      dicas: ["Pés firmes no chão e escápulas encaixadas no banco.",
              "Desça a barra controlando até tocar a linha do peito.",
              "Cotovelos a cerca de 45° do tronco, não totalmente abertos.",
              "Empurre sem tirar o quadril do banco."]
    },
    "Supino inclinado com halteres": {
      vista: "lado", anchor: "quadril", equip: [["encosto"], ["assento", 160, 176, 60, 8], ["halter"]],
      quadros: [
        { hx: 190, hy: 168, t: -55, th: 85, sh: 5, ua: 160, fa: 160 },
        { hx: 190, hy: 168, t: -55, th: 85, sh: 5, ua: 40, fa: 165 }],
      dicas: ["Banco inclinado entre 30° e 45°.",
              "Desça os halteres até a altura do peito, cotovelos levemente abaixo do banco.",
              "Suba aproximando os halteres sem bater um no outro.",
              "Mantenha os punhos alinhados com os cotovelos."]
    },
    "Crucifixo": {
      vista: "frente", deitado: true, equip: [["bancoVertical"], ["halter"]],
      quadros: [{ ua: 90, fa: 95, s: 1 }, { ua: 90, fa: 90, s: 0.18 }],
      dicas: ["Vista de cima: deitado no banco, braços abrindo e fechando.",
              "Cotovelos levemente flexionados durante todo o movimento.",
              "Abra até sentir alongar o peito, sem passar da linha dos ombros.",
              "Feche como se abraçasse uma árvore."]
    },
    "Crossover na polia": {
      vista: "frente", equip: [["cabosLaterais"]],
      quadros: [{ ua: 115, fa: 110, s: 1 }, { ua: 10, fa: -10, s: 0.75 }],
      dicas: ["Um pé à frente do outro para ter equilíbrio.",
              "Tronco levemente inclinado para frente.",
              "Traga as mãos juntas à frente do corpo, na altura do umbigo.",
              "Volte devagar, sentindo o peito alongar."]
    },
    "Puxada na frente": {
      vista: "frente", sentado: true, equip: [["barraFrente"]],
      quadros: [{ ua: 160, fa: 165, s: 1 }, { ua: 55, fa: 175, s: 1 }],
      dicas: ["Pegada um pouco mais larga que os ombros.",
              "Puxe a barra até a parte de cima do peito.",
              "Leve os cotovelos para baixo e para trás, apertando as costas.",
              "Não jogue o tronco para trás para ajudar."]
    },
    "Remada curvada": {
      vista: "lado", anchor: "tornozelo", equip: [["barra"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 60, th: 25, sh: -12, ua: 0, fa: 0 },
        { ax: 150, ay: CHAO, t: 60, th: 25, sh: -12, ua: -65, fa: 5 }],
      dicas: ["Joelhos levemente flexionados e coluna reta.",
              "Tronco inclinado entre 45° e 60°.",
              "Puxe a barra em direção ao umbigo.",
              "Contraia as costas no alto e desça controlando."]
    },
    "Remada baixa": {
      vista: "lado", anchor: "quadril", equip: [["assento", 110, 188, 70, 10], ["cabo", 295, 176], ["apoioPe", 255]],
      quadros: [
        { hx: 140, hy: 180, t: 18, th: 80, sh: 55, ua: 90, fa: 90 },
        { hx: 140, hy: 180, t: -5, th: 80, sh: 55, ua: -35, fa: 85 }],
      dicas: ["Sente com a coluna reta e os joelhos levemente flexionados.",
              "Puxe o triângulo até a altura do abdômen.",
              "Leve os cotovelos para trás, junto ao corpo.",
              "Não balance o tronco para frente e para trás."]
    },
    "Pulldown com corda": {
      vista: "lado", anchor: "tornozelo", equip: [["cabo", 250, 18]],
      quadros: [
        { ax: 150, ay: CHAO, t: 22, th: 8, sh: -6, ua: 150, fa: 150 },
        { ax: 150, ay: CHAO, t: 22, th: 8, sh: -6, ua: -5, fa: -5 }],
      dicas: ["Incline o tronco levemente à frente.",
              "Braços quase estendidos durante todo o movimento.",
              "Leve a corda até a altura das coxas.",
              "Volte devagar até sentir alongar as costas."]
    },
    "Desenvolvimento com halteres": {
      vista: "frente", sentado: true, equip: [["halter"]],
      quadros: [{ ua: 95, fa: 180, s: 1 }, { ua: 165, fa: 172, s: 1 }],
      dicas: ["Sentado, com as costas apoiadas no banco.",
              "Comece com os halteres na altura das orelhas.",
              "Empurre para cima sem travar totalmente os cotovelos.",
              "Não arqueie a lombar."]
    },
    "Elevação lateral": {
      vista: "frente", equip: [["halter"]],
      quadros: [{ ua: 10, fa: 12, s: 1 }, { ua: 88, fa: 92, s: 1 }],
      dicas: ["Cotovelos levemente flexionados.",
              "Suba os braços pelas laterais até a altura dos ombros.",
              "Não use impulso do corpo.",
              "Desça devagar, em 2 a 3 segundos."]
    },
    "Elevação frontal": {
      vista: "lado", anchor: "tornozelo", equip: [["halter"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 5, fa: 8 },
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 90, fa: 92 }],
      dicas: ["Em pé, abdômen contraído.",
              "Suba os braços à frente até a altura dos ombros.",
              "Cotovelos levemente flexionados.",
              "Não balance o tronco."]
    },
    "Face pull": {
      vista: "lado", anchor: "tornozelo", equip: [["cabo", 290, 92]],
      quadros: [
        { ax: 140, ay: CHAO, t: -4, th: 0, sh: 0, ua: 90, fa: 90 },
        { ax: 140, ay: CHAO, t: -4, th: 0, sh: 0, ua: -70, fa: 150 }],
      dicas: ["Polia na altura do rosto, com corda.",
              "Puxe a corda em direção à testa, abrindo as mãos.",
              "Cotovelos altos, na linha dos ombros.",
              "Aperte a parte de trás dos ombros no final."]
    },
    "Rosca direta": {
      vista: "lado", anchor: "tornozelo", equip: [["barra", 9]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 5, fa: 5 },
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 8, fa: 160 }],
      dicas: ["Cotovelos colados ao corpo, sem ir para frente.",
              "Suba a barra até perto dos ombros.",
              "Desça até quase estender os braços.",
              "Não balance o tronco."]
    },
    "Rosca alternada": {
      vista: "lado", anchor: "tornozelo", equip: [["halter"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 5, fa: 5, ua2: 8, fa2: 155 },
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 8, fa: 155, ua2: 5, fa2: 5 }],
      dicas: ["Um braço de cada vez.",
              "Gire o punho durante a subida, palma para cima no alto.",
              "Cotovelo parado ao lado do corpo.",
              "Desça controlando antes de subir o outro braço."]
    },
    "Rosca martelo": {
      vista: "lado", anchor: "tornozelo", equip: [["halter"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 5, fa: 5 },
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: 8, fa: 155 }],
      dicas: ["Pegada neutra: palmas viradas uma para a outra.",
              "Cotovelos fixos ao lado do corpo.",
              "Suba até perto dos ombros e desça devagar.",
              "Trabalha bíceps e antebraço."]
    },
    "Tríceps pulley": {
      vista: "lado", anchor: "tornozelo", equip: [["cabo", 200, 18]],
      quadros: [
        { ax: 150, ay: CHAO, t: 10, th: 5, sh: -4, ua: 5, fa: 150 },
        { ax: 150, ay: CHAO, t: 10, th: 5, sh: -4, ua: 5, fa: 5 }],
      dicas: ["Cotovelos colados ao corpo durante todo o movimento.",
              "Empurre a barra para baixo até estender os braços.",
              "Só o antebraço se move.",
              "Suba devagar até a altura do peito."]
    },
    "Tríceps testa": {
      vista: "lado", anchor: "quadril", equip: [["banco", 60, 176, 150], ["barra", 9]],
      quadros: [
        { hx: 190, hy: 170, t: -90, th: 78, sh: 0, ua: 192, fa: 192 },
        { hx: 190, hy: 170, t: -90, th: 78, sh: 0, ua: 195, fa: 285 }],
      dicas: ["Deitado, braços apontados para o teto.",
              "Desça a barra em direção à testa dobrando só os cotovelos.",
              "Cotovelos fechados, apontando para cima.",
              "Estenda os braços sem mexer os ombros."]
    },
    "Tríceps corda": {
      vista: "lado", anchor: "tornozelo", equip: [["cabo", 200, 18]],
      quadros: [
        { ax: 150, ay: CHAO, t: 10, th: 5, sh: -4, ua: 5, fa: 150 },
        { ax: 150, ay: CHAO, t: 10, th: 5, sh: -4, ua: 0, fa: -8 }],
      dicas: ["Cotovelos fixos ao lado do corpo.",
              "No final, abra a corda para os lados.",
              "Estenda totalmente os braços e aperte o tríceps.",
              "Volte devagar, sem deixar os cotovelos subirem."]
    },
    "Agachamento livre": {
      vista: "lado", anchor: "tornozelo", equip: [["barraOmbro"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 0, sh: 0, ua: -30, fa: 170 },
        { ax: 150, ay: CHAO, t: 40, th: 85, sh: -35, ua: 10, fa: 210 }],
      dicas: ["Pés na largura dos ombros, pontas levemente para fora.",
              "Desça levando o quadril para trás, como se fosse sentar.",
              "Coxas pelo menos paralelas ao chão (cerca de 90° no joelho).",
              "Costas retas e joelhos na direção dos pés."]
    },
    "Leg press": {
      vista: "lado", anchor: "quadril", equip: [["encosto"], ["plataforma", 135]],
      quadros: [
        { hx: 110, hy: 180, t: -45, th: 128, sh: 128, ua: 60, fa: 80 },
        { hx: 110, hy: 180, t: -45, th: 172, sh: 95, ua: 60, fa: 80 }],
      dicas: ["Lombar e quadril sempre apoiados no encosto.",
              "Pés na largura dos ombros, no meio da plataforma.",
              "Desça até os joelhos formarem cerca de 90°.",
              "Não trave os joelhos ao estender."]
    },
    "Cadeira extensora": {
      vista: "lado", anchor: "quadril", equip: [["encosto"], ["assento", 105, 182, 70, 10], ["rolo", "A"]],
      quadros: [
        { hx: 120, hy: 174, t: -10, th: 90, sh: 5, ua: 25, fa: 70 },
        { hx: 120, hy: 174, t: -10, th: 90, sh: 85, ua: 25, fa: 70 }],
      dicas: ["Costas apoiadas e joelho alinhado com o eixo da máquina.",
              "Estenda as pernas até quase travar.",
              "Segure 1 segundo no alto.",
              "Desça devagar."]
    },
    "Afundo": {
      vista: "lado", anchor: "tornozelo", equip: [["halter"]],
      quadros: [
        { ax: 180, ay: CHAO, t: 0, th: 25, sh: -3, th2: -28, sh2: -32, ua: 0, fa: 0 },
        { ax: 180, ay: CHAO, t: 3, th: 85, sh: -3, th2: -8, sh2: -82, ua: 0, fa: 0 }],
      dicas: ["Dê um passo largo à frente.",
              "Desça até os dois joelhos formarem cerca de 90°.",
              "O joelho de trás quase encosta no chão.",
              "Tronco reto e joelho da frente sem passar muito da ponta do pé."]
    },
    "Stiff": {
      vista: "lado", anchor: "tornozelo", equip: [["barra"]],
      quadros: [
        { ax: 150, ay: CHAO, t: 0, th: 8, sh: -4, ua: 0, fa: 0 },
        { ax: 150, ay: CHAO, t: 78, th: 8, sh: -4, ua: 0, fa: 0 }],
      dicas: ["Joelhos levemente flexionados e fixos.",
              "Desça a barra rente às pernas, levando o quadril para trás.",
              "Coluna sempre reta, nunca arredondada.",
              "Suba contraindo glúteos e posterior de coxa."]
    },
    "Mesa flexora": {
      vista: "lado", anchor: "quadril", equip: [["banco", 70, 172, 175], ["rolo", "A"]],
      quadros: [
        { hx: 175, hy: 164, t: -90, th: 90, sh: 90, ua: -15, fa: 0 },
        { hx: 175, hy: 164, t: -90, th: 90, sh: 195, ua: -15, fa: 0 }],
      dicas: ["Deitado de bruços, joelhos logo após a borda do banco.",
              "Quadril sempre encostado no banco.",
              "Dobre os joelhos trazendo o rolo em direção aos glúteos.",
              "Estenda devagar."]
    },
    "Cadeira flexora": {
      vista: "lado", anchor: "quadril", equip: [["encosto"], ["assento", 105, 182, 70, 10], ["rolo", "A"]],
      quadros: [
        { hx: 120, hy: 174, t: -10, th: 90, sh: 85, ua: 25, fa: 70 },
        { hx: 120, hy: 174, t: -10, th: 90, sh: -5, ua: 25, fa: 70 }],
      dicas: ["Costas apoiadas e rolo logo acima dos calcanhares.",
              "Dobre os joelhos levando os pés para baixo e para trás.",
              "Segure 1 segundo no final.",
              "Volte devagar."]
    },
    "Elevação pélvica": {
      vista: "lado", anchor: "tornozelo", equip: [["banco", 95, 186, 55], ["barraQuadril"]],
      quadros: [
        { ax: 235, ay: CHAO, t: -66, th: 135, sh: 0, ua: 60, fa: 60 },
        { ax: 235, ay: CHAO, t: -92, th: 90, sh: 0, ua: 90, fa: 30 }],
      dicas: ["Parte de cima das costas apoiada no banco.",
              "Pés firmes no chão, joelhos a 90° no alto.",
              "Suba o quadril até alinhar com os ombros e joelhos.",
              "Aperte os glúteos no alto e desça controlando."]
    },
    "Panturrilha em pé": {
      vista: "lado", anchor: "tornozelo", equip: [["degrau"]],
      quadros: [
        { ax: 150, ay: CHAO - 8, t: 0, th: 0, sh: 0, ua: 0, fa: 0, ponta: [162, CHAO - 10] },
        { ax: 150, ay: CHAO - 20, t: 0, th: 0, sh: 0, ua: 0, fa: 0, ponta: [162, CHAO - 10] }],
      dicas: ["Pontas dos pés no degrau, calcanhares para fora.",
              "Suba o máximo possível na ponta dos pés.",
              "Desça até alongar bem a panturrilha.",
              "Movimento lento, sem quicar."]
    },
    "Panturrilha sentado": {
      vista: "lado", anchor: "quadril", equip: [["assento", 100, 190, 60, 10], ["rolo", "K"]],
      quadros: [
        { hx: 130, hy: 182, t: 5, th: 90, sh: 0, ua: 40, fa: 70, ponta: [182, CHAO] },
        { hx: 130, hy: 177, t: 5, th: 90, sh: 0, ua: 40, fa: 70, ponta: [182, CHAO] }],
      dicas: ["Sentado, apoio sobre os joelhos.",
              "Suba os calcanhares o máximo possível.",
              "Desça devagar até alongar.",
              "Segure 1 segundo no alto."]
    },
    "Prancha abdominal": {
      vista: "lado", anchor: "quadril", equip: [],
      quadros: [
        { hx: 165, hy: 195, t: -80, th: 79, sh: 79, ua: 0, fa: -90 },
        { hx: 165, hy: 193, t: -81, th: 80, sh: 80, ua: 0, fa: -90 }],
      dicas: ["Antebraços no chão, cotovelos abaixo dos ombros.",
              "Corpo em linha reta da cabeça aos calcanhares.",
              "Abdômen e glúteos contraídos.",
              "Não deixe o quadril cair nem subir demais."]
    },
    "Abdominal infra": {
      vista: "lado", anchor: "quadril", equip: [],
      quadros: [
        { hx: 175, hy: 212, t: -90, th: 75, sh: 80, ua: 90, fa: 90 },
        { hx: 175, hy: 212, t: -90, th: 175, sh: 175, ua: 90, fa: 90 }],
      dicas: ["Deitado de costas, mãos ao lado do corpo.",
              "Suba as pernas juntas até apontarem para o teto.",
              "Lombar sempre encostada no chão.",
              "Desça devagar sem encostar os pés no chão."]
    },
    "Abdominal na polia": {
      vista: "lado", anchor: "quadril", equip: [["cabo", 175, 12]],
      quadros: [
        { hx: 150, hy: 180, t: 12, th: 0, sh: -90, ua: 150, fa: 205 },
        { hx: 150, hy: 180, t: 75, th: 0, sh: -90, ua: 90, fa: 130 }],
      dicas: ["Ajoelhado, corda segura ao lado da cabeça.",
              "Enrole o tronco levando os cotovelos em direção às coxas.",
              "O quadril fica parado: quem trabalha é o abdômen.",
              "Volte devagar."]
    }
  };

  // ------------------------------------------------------------------ cálculo das posições
  function poseLado(p) {
    let A, K, Hq;
    if (p.anchor === "tornozelo") {
      A = [p.ax, p.ay];
      K = sub(A, v(p.sh, L.canela));
      Hq = sub(K, v(p.th, L.coxa));
    } else {
      Hq = [p.hx, p.hy];
      K = soma(Hq, v(p.th, L.coxa));
      A = soma(K, v(p.sh, L.canela));
    }
    const rt = p.t * Math.PI / 180, cima = [Math.sin(rt), -Math.cos(rt)];
    const S = [Hq[0] + cima[0] * L.tronco, Hq[1] + cima[1] * L.tronco];
    const C = [S[0] + cima[0] * (L.pescoco + L.cabeca), S[1] + cima[1] * (L.pescoco + L.cabeca)];
    const E = soma(S, v(p.ua, L.braco)), M = soma(E, v(p.fa, L.antebraco));
    const ua2 = p.ua2 ?? p.ua, fa2 = p.fa2 ?? p.fa;
    const E2 = soma(S, v(ua2, L.braco)), M2 = soma(E2, v(fa2, L.antebraco));
    let K2 = K, A2 = A;
    if (p.th2 !== undefined) { K2 = soma(Hq, v(p.th2, L.coxa)); A2 = soma(K2, v(p.sh2, L.canela)); }
    const pe = a => p.ponta ? p.ponta : [a[0] + L.pe, a[1]];
    return { A, K, H: Hq, S, C, E, M, E2, M2, K2, A2, P: pe(A), P2: p.th2 !== undefined ? [A2[0] + L.pe * 0.3, A2[1] + 2] : pe(A), cima };
  }

  // ------------------------------------------------------------------ desenho
  function linha(ctx, pts, cor, larg) {
    ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  function circulo(ctx, p, r, cor, contorno) {
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    if (contorno) { ctx.strokeStyle = cor; ctx.lineWidth = 3; ctx.stroke(); }
    else { ctx.fillStyle = cor; ctx.fill(); }
  }
  function halter(ctx, p) {
    ctx.fillStyle = COR.equip;
    ctx.fillRect(p[0] - 9, p[1] - 4, 4, 8); ctx.fillRect(p[0] + 5, p[1] - 4, 4, 8);
    linha(ctx, [[p[0] - 6, p[1]], [p[0] + 6, p[1]]], COR.metal, 3);
  }
  function anilha(ctx, p, r) {
    circulo(ctx, p, r, COR.equip); circulo(ctx, p, r * 0.3, "#300");
  }

  function desenharLado(ctx, ex, p) {
    const q = poseLado(Object.assign({ anchor: ex.anchor }, p));
    const fundo = [];
    for (const [tipo, a, b, c, d] of ex.equip) {
      if (tipo === "banco") { ctx.fillStyle = COR.metal; ctx.fillRect(a, b, c, 8); ctx.fillRect(a + 6, b, 5, CHAO - b); ctx.fillRect(a + c - 11, b, 5, CHAO - b); }
      else if (tipo === "assento") { ctx.fillStyle = COR.metal; ctx.fillRect(a, b, c, d); ctx.fillRect(a + c / 2 - 3, b, 6, CHAO - b); }
      else if (tipo === "encosto") {
        const n = [-q.cima[1], q.cima[0]]; // perpendicular (para trás do tronco)
        const off = 8, p1 = [q.H[0] - n[0] * off, q.H[1] - n[1] * off], p2 = [q.S[0] - n[0] * off + q.cima[0] * 8, q.S[1] - n[1] * off + q.cima[1] * 8];
        linha(ctx, [p1, p2], COR.metal, 9);
        linha(ctx, [[p1[0], p1[1]], [p1[0], CHAO]], COR.metal, 5);
      }
      else if (tipo === "degrau") { ctx.fillStyle = COR.metal; ctx.fillRect(140, CHAO - 10, 60, 10); }
      else if (tipo === "apoioPe") { linha(ctx, [[a, CHAO - 45], [a, CHAO]], COR.metal, 6); }
      else if (tipo === "cabo") fundo.push(() => { linha(ctx, [q.M, [a, b]], "#bbb", 1.5); circulo(ctx, [a, b], 5, COR.metal); });
      else if (tipo === "plataforma") fundo.push(() => {
        const d2 = v(a + 90, 22); linha(ctx, [sub(q.P, d2), soma(q.P, d2)], COR.metal, 7);
      });
    }
    fundo.forEach(f => f());

    // membros do fundo
    linha(ctx, [q.H, q.K2, q.A2, q.P2], COR.fundo, 7);
    linha(ctx, [q.S, q.E2, q.M2], COR.fundo, 6);
    // tronco, cabeça e membros da frente
    linha(ctx, [q.H, q.S], COR.corpo, 11);
    circulo(ctx, q.C, L.cabeca, COR.corpo);
    linha(ctx, [q.H, q.K, q.A, q.P], COR.corpo, 8);
    linha(ctx, [q.S, q.E, q.M], COR.corpo, 7);

    for (const [tipo, a] of ex.equip) {
      if (tipo === "barra") { anilha(ctx, q.M, a || 13); }
      else if (tipo === "halter") { halter(ctx, q.M); if (p.ua2 !== undefined) halter(ctx, q.M2); }
      else if (tipo === "barraOmbro") { const tras = [-Math.cos(p.t * Math.PI / 180), -Math.sin(p.t * Math.PI / 180)]; // perpendicular, para as costas
        anilha(ctx, [q.S[0] + tras[0] * 10 - q.cima[0] * 4, q.S[1] + tras[1] * 10 - q.cima[1] * 4], 13); }
      else if (tipo === "barraQuadril") anilha(ctx, [q.H[0], q.H[1] - 12], 12);
      else if (tipo === "rolo") circulo(ctx, a === "K" ? [q.K[0], q.K[1] - 8] : [q.A[0], q.A[1] - 2], 6, COR.equip);
    }
  }

  function desenharFrente(ctx, ex, p) {
    const cx = W / 2, sentado = ex.sentado, deitado = ex.deitado;
    const hy = deitado ? 150 : sentado ? 160 : 140;
    const sy = hy - L.tronco, s = p.s ?? 1;
    if (deitado) { ctx.fillStyle = COR.metal; ctx.fillRect(cx - 16, sy - 30, 32, 150); }
    if (sentado) { ctx.fillStyle = COR.metal; ctx.fillRect(cx - 30, hy + 4, 60, 9); ctx.fillRect(cx - 4, hy + 13, 8, CHAO - hy - 13); }
    const lados = [-1, 1].map(lado => {
      const Sh = [cx + lado * 17, sy];
      const vb = v(p.ua, L.braco * s), va = v(p.fa, L.antebraco * s);
      const E = [Sh[0] + lado * vb[0], Sh[1] + vb[1] * (deitado ? 1 : 1)];
      const M = [E[0] + lado * va[0], E[1] + va[1]];
      return { lado, Sh, E, M };
    });
    for (const tipo of ex.equip.map(e => e[0])) {
      if (tipo === "cabosLaterais") lados.forEach(b => { const anc = [b.lado < 0 ? 12 : W - 12, 20]; linha(ctx, [b.M, anc], "#bbb", 1.5); circulo(ctx, anc, 5, COR.metal); });
      if (tipo === "barraFrente") { const mid = [cx, (lados[0].M[1] + lados[1].M[1]) / 2]; linha(ctx, [mid, [cx, 8]], "#bbb", 1.5); circulo(ctx, [cx, 8], 5, COR.metal); }
    }
    // pernas
    [-1, 1].forEach(lado => {
      const Hq = [cx + lado * 9, hy];
      if (deitado) linha(ctx, [Hq, [cx + lado * 11, hy + 44], [cx + lado * 12, hy + 84]], COR.corpo, 8);
      else if (sentado) linha(ctx, [Hq, [cx + lado * 22, hy + 10], [cx + lado * 24, CHAO - 4]], COR.corpo, 8);
      else linha(ctx, [Hq, [cx + lado * 13, hy + L.coxa], [cx + lado * 15, CHAO - 2]], COR.corpo, 8);
    });
    // tronco e cabeça
    ctx.fillStyle = COR.corpo;
    ctx.beginPath(); ctx.moveTo(cx - 19, sy); ctx.lineTo(cx + 19, sy); ctx.lineTo(cx + 11, hy); ctx.lineTo(cx - 11, hy); ctx.closePath(); ctx.fill();
    circulo(ctx, [cx, sy - L.pescoco - L.cabeca], L.cabeca, COR.corpo);
    lados.forEach(b => linha(ctx, [b.Sh, b.E, b.M], COR.corpo, 7));
    for (const tipo of ex.equip.map(e => e[0])) {
      if (tipo === "halter") lados.forEach(b => halter(ctx, b.M));
      if (tipo === "barraFrente") { linha(ctx, [[lados[0].M[0] - 14, lados[0].M[1]], [lados[1].M[0] + 14, lados[1].M[1]]], COR.equip, 5); }
      if (tipo === "cabosLaterais") lados.forEach(b => circulo(ctx, b.M, 4, COR.equip));
    }
  }

  function interpolar(a, b, k) {
    const r = {};
    for (const chave of Object.keys(a)) {
      const x = a[chave], y = b[chave];
      r[chave] = Array.isArray(x) ? x.map((xi, i) => xi + (y[i] - xi) * k) : (typeof x === "number" ? x + (y - x) * k : x);
    }
    return r;
  }
  const suave = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // fase 0..1 -> fator 0..1 (pausa no início e no fim do movimento)
  function fator(fase) {
    if (fase < 0.12) return 0;
    if (fase < 0.5) return suave((fase - 0.12) / 0.38);
    if (fase < 0.62) return 1;
    return 1 - suave((fase - 0.62) / 0.38);
  }

  function desenhar(ctx, nome, fase) {
    const ex = EX[nome];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0e0e0e"; ctx.fillRect(0, 0, W, H);
    linha(ctx, [[0, CHAO + 1], [W, CHAO + 1]], COR.chao, 2);
    const p = interpolar(ex.quadros[0], ex.quadros[1], fator(fase));
    (ex.vista === "frente" ? desenharFrente : desenharLado)(ctx, ex, p);
  }

  // ------------------------------------------------------------------ API pública
  let animId = null;
  function iniciar(canvas, nome, duracaoMs = 2600) {
    parar();
    const ctx = canvas.getContext("2d");
    const escala = window.devicePixelRatio || 1;
    canvas.width = W * escala; canvas.height = H * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    const reduzir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const passo = agora => {
      desenhar(ctx, nome, reduzir ? 0.5 : ((agora - t0) % duracaoMs) / duracaoMs);
      if (!reduzir) animId = requestAnimationFrame(passo);
    };
    animId = requestAnimationFrame(passo);
  }
  function parar() { if (animId) cancelAnimationFrame(animId); animId = null; }

  window.Animacoes = { EX, iniciar, parar, desenhar, tem: nome => nome in EX, W, H };
})();
