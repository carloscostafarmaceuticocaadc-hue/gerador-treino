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
      vista: "lado", brucos: true, anchor: "quadril", equip: [["banco", 70, 172, 175], ["rolo", "A"]],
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
      vista: "lado", brucos: true, anchor: "quadril", equip: [],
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

  // ------------------------------------------------------------------ desenho (figura com volume)
  const PELE = ["#e0a882", "#9c6446"], PELE_F = ["#a36c4c", "#5f3a26"];
  const ROUPA = ["#2b2b2b", "#070707"], ROUPA_F = ["#1a1a1a", "#050505"];
  const TENIS = ["#f4f4f4", "#9a9a9a"], VERM = "#e10600";
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  function linha(ctx, pts, cor, larg) {
    ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  function circulo(ctx, p, r, cor) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fillStyle = cor; ctx.fill(); }

  // segmento do corpo afinando de r1 para r2, com sombreado lateral
  function membro(ctx, a, b, r1, r2, cores) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const r = Math.max(r1, r2);
    const g = ctx.createLinearGradient(a[0] - nx * r, a[1] - ny * r, a[0] + nx * r, a[1] + ny * r);
    g.addColorStop(0, cores[0]); g.addColorStop(0.55, cores[0]); g.addColorStop(1, cores[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * r1, a[1] + ny * r1); ctx.lineTo(b[0] + nx * r2, b[1] + ny * r2);
    ctx.lineTo(b[0] - nx * r2, b[1] - ny * r2); ctx.lineTo(a[0] - nx * r1, a[1] - ny * r1);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], r1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b[0], b[1], r2, 0, Math.PI * 2); ctx.fill();
  }

  function perna(ctx, H, K, A, P, fundo) {
    const pele = fundo ? PELE_F : PELE;
    membro(ctx, H, K, 10, 7, pele);                       // coxa
    const panturrilha = lerp(K, A, 0.35);
    membro(ctx, K, panturrilha, 6.5, 7, pele);            // panturrilha
    membro(ctx, panturrilha, A, 7, 4.2, pele);
    membro(ctx, H, lerp(H, K, 0.62), 11.5, 9.5, fundo ? ROUPA_F : ROUPA); // bermuda
    if (!fundo) linha(ctx, [lerp(H, K, 0.08), lerp(H, K, 0.6)], VERM, 1.6);
    membro(ctx, lerp(A, P, -0.15), P, 5, 3.8, fundo ? ["#bdbdbd", "#6e6e6e"] : TENIS); // tênis
    const sola = [lerp(A, P, -0.25), lerp(A, P, 1.05)];
    linha(ctx, sola.map(q => [q[0], q[1] + 4]), fundo ? "#7a0300" : VERM, 2.2);
  }

  function braco(ctx, S, E, M, fundo) {
    const pele = fundo ? PELE_F : PELE;
    const biceps = lerp(S, E, 0.45);
    membro(ctx, S, biceps, 7.5, 6.8, pele);               // ombro e bíceps
    membro(ctx, biceps, E, 6.8, 4.6, pele);
    membro(ctx, E, M, 4.8, 3.6, pele);                    // antebraço
    circulo(ctx, M, 4.3, pele[0]);                        // mão
  }

  function cabeca(ctx, C, cima, frente) {
    // pescoço
    const base = [C[0] - cima[0] * (L.cabeca + L.pescoco + 2), C[1] - cima[1] * (L.cabeca + L.pescoco + 2)];
    membro(ctx, base, [C[0] - cima[0] * 4, C[1] - cima[1] * 4], 5.5, 5, PELE);
    // cabelo (atrás e em cima) e rosto
    const tras = [-frente[0], -frente[1]];
    circulo(ctx, [C[0] + tras[0] * 1.5 + cima[0] * 1.5, C[1] + tras[1] * 1.5 + cima[1] * 1.5], L.cabeca + 0.8, "#1b1410");
    const g = ctx.createRadialGradient(C[0] + frente[0] * 3, C[1] + frente[1] * 3 - 2, 2, C[0], C[1], L.cabeca + 1);
    g.addColorStop(0, PELE[0]); g.addColorStop(1, PELE[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C[0] + frente[0] * 1.2 - cima[0] * 1, C[1] + frente[1] * 1.2 - cima[1] * 1, L.cabeca - 0.6, 0, Math.PI * 2); ctx.fill();
    // nariz, olho, orelha e barba
    const nariz = [C[0] + frente[0] * (L.cabeca + 1.5), C[1] + frente[1] * (L.cabeca + 1.5)];
    ctx.fillStyle = PELE[0]; ctx.beginPath();
    ctx.moveTo(C[0] + frente[0] * 8 + cima[0] * 2, C[1] + frente[1] * 8 + cima[1] * 2);
    ctx.lineTo(nariz[0], nariz[1]); ctx.lineTo(C[0] + frente[0] * 8 - cima[0] * 2, C[1] + frente[1] * 8 - cima[1] * 2); ctx.fill();
    circulo(ctx, [C[0] + frente[0] * 6.5 + cima[0] * 2.5, C[1] + frente[1] * 6.5 + cima[1] * 2.5], 1.2, "#1b1410");
    circulo(ctx, [C[0] - frente[0] * 1 , C[1] - frente[1] * 1], 2.4, PELE[1]);
    ctx.globalAlpha = 0.3;
    circulo(ctx, [C[0] + frente[0] * 5 - cima[0] * 6, C[1] + frente[1] * 5 - cima[1] * 6], 4.2, "#6b6b6b");
    ctx.globalAlpha = 1;
  }

  function tronco(ctx, Hq, S, cima, frente) {
    membro(ctx, Hq, S, 12.5, 14, ROUPA);                  // regata
    // peito levemente projetado para a frente
    ctx.fillStyle = ROUPA[0];
    ctx.beginPath(); ctx.ellipse(...lerp(Hq, S, 0.72).map((x, i) => x + frente[i] * 4), 10, 7, Math.atan2(cima[1], cima[0]), 0, Math.PI * 2); ctx.fill();
    linha(ctx, [lerp(Hq, S, 0.1), lerp(Hq, S, 0.85)], VERM, 1.8); // costura vermelha
    circulo(ctx, Hq, 12, ROUPA[1]);                       // cós da bermuda
  }

  function anilha(ctx, p, r) {
    const g = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.1, p[0], p[1], r);
    g.addColorStop(0, "#ff3b2f"); g.addColorStop(1, "#7d0000");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2a0000"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.72, 0, Math.PI * 2); ctx.stroke();
    circulo(ctx, p, r * 0.22, "#cfcfcf"); circulo(ctx, p, r * 0.1, "#555");
  }
  function halterPonta(ctx, p) { // halter visto de lado (de ponta)
    const g = ctx.createLinearGradient(p[0], p[1] - 7, p[0], p[1] + 7);
    g.addColorStop(0, "#4a4a4a"); g.addColorStop(1, "#111");
    ctx.fillStyle = g; ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; ctx.lineTo(p[0] + Math.cos(a) * 7.5, p[1] + Math.sin(a) * 7.5); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = VERM; ctx.lineWidth = 1.4; ctx.stroke();
    circulo(ctx, p, 2, "#bbb");
  }
  function halterDeitado(ctx, p) { // halter visto de frente (comprido)
    linha(ctx, [[p[0] - 9, p[1]], [p[0] + 9, p[1]]], "#9a9a9a", 3);
    for (const s of [-1, 1]) {
      const g = ctx.createLinearGradient(p[0], p[1] - 7, p[0], p[1] + 7);
      g.addColorStop(0, "#4a4a4a"); g.addColorStop(1, "#111");
      ctx.fillStyle = g; ctx.fillRect(p[0] + s * 9 - (s < 0 ? 6 : 0), p[1] - 7, 6, 14);
      ctx.fillStyle = VERM; ctx.fillRect(p[0] + s * 9 - (s < 0 ? 6 : 0), p[1] - 7, 6, 2);
    }
  }
  function estofado(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#3a3a3a"); g.addColorStop(1, "#101010");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 3) : ctx.rect(x, y, w, h); ctx.fill();
    ctx.fillStyle = VERM; ctx.fillRect(x + 2, y + h - 1.5, w - 4, 1.5);
  }
  function pe_(ctx, x, y1, y2) {
    const g = ctx.createLinearGradient(x - 3, 0, x + 3, 0);
    g.addColorStop(0, "#8a8a8a"); g.addColorStop(1, "#3a3a3a");
    ctx.fillStyle = g; ctx.fillRect(x - 2.5, y1, 5, y2 - y1);
  }

  // ---------------------------------------------------------------- músculo trabalhado (destaque)
  const ALVO = {
    "Supino reto": ["peito"], "Supino inclinado com halteres": ["peito", "ombros"], "Crucifixo": ["peito"], "Crossover na polia": ["peito"],
    "Puxada na frente": ["costas"], "Remada curvada": ["costas"], "Remada baixa": ["costas"], "Pulldown com corda": ["costas"],
    "Desenvolvimento com halteres": ["ombros"], "Elevação lateral": ["ombros"], "Elevação frontal": ["ombros"], "Face pull": ["ombros", "trapezio"],
    "Rosca direta": ["biceps"], "Rosca alternada": ["biceps"], "Rosca martelo": ["biceps", "antebraco"],
    "Tríceps pulley": ["triceps"], "Tríceps testa": ["triceps"], "Tríceps corda": ["triceps"],
    "Agachamento livre": ["quadriceps", "gluteos"], "Leg press": ["quadriceps", "gluteos"], "Cadeira extensora": ["quadriceps"], "Afundo": ["quadriceps", "gluteos"],
    "Stiff": ["posterior", "gluteos", "lombar"], "Mesa flexora": ["posterior"], "Cadeira flexora": ["posterior"], "Elevação pélvica": ["gluteos"],
    "Panturrilha em pé": ["panturrilha"], "Panturrilha sentado": ["panturrilha"],
    "Prancha abdominal": ["abdomen"], "Abdominal infra": ["abdomen"], "Abdominal na polia": ["abdomen"]
  };
  const NOME_MUSCULO = { peito: "Peito", ombros: "Ombros", costas: "Costas", abdomen: "Abdômen", triceps: "Tríceps", biceps: "Bíceps", quadriceps: "Quadríceps",
    gluteos: "Glúteos", posterior: "Posterior de coxa", panturrilha: "Panturrilha", antebraco: "Antebraço", trapezio: "Trapézio", lombar: "Lombar" };
  const BRILHO = "rgba(255,58,44,0.66)";

  function brilho(ctx, fn) {
    ctx.save(); ctx.fillStyle = BRILHO; ctx.shadowColor = "#ff2a1f"; ctx.shadowBlur = 9;
    fn(); ctx.restore();
  }
  function capsula(ctx, a, b, larg) { linha(ctx, [a, b], BRILHO, larg); }
  function elipse(ctx, c, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); }

  function destacarLado(ctx, ex, q, frente) {
    const rot = Math.atan2(q.S[1] - q.H[1], q.S[0] - q.H[0]);
    const mv = (c, d, k) => [c[0] + d[0] * k, c[1] + d[1] * k];
    brilho(ctx, () => {
      for (const m of ex.alvo || []) {
        if (m === "peito") elipse(ctx, mv(lerp(q.H, q.S, 0.74), frente, 4), 9, 6, rot);
        else if (m === "costas") elipse(ctx, mv(lerp(q.H, q.S, 0.6), frente, -7), 13, 5, rot);
        else if (m === "ombros") elipse(ctx, q.S, 8.5, 8.5, 0);
        else if (m === "biceps" || m === "triceps") { capsula(ctx, lerp(q.S, q.E, 0.15), lerp(q.S, q.E, 0.9), 11); capsula(ctx, lerp(q.S, q.E2, 0.15), lerp(q.S, q.E2, 0.9), 11); }
        else if (m === "antebraco") { capsula(ctx, lerp(q.E, q.M, 0.1), lerp(q.E, q.M, 0.9), 8); capsula(ctx, lerp(q.E2, q.M2, 0.1), lerp(q.E2, q.M2, 0.9), 8); }
        else if (m === "quadriceps" || m === "posterior") capsula(ctx, lerp(q.H, q.K, 0.08), lerp(q.H, q.K, 0.92), 17);
        else if (m === "gluteos") elipse(ctx, mv(q.H, frente, -5), 10, 10, 0);
        else if (m === "panturrilha") capsula(ctx, lerp(q.K, q.A, 0.1), lerp(q.K, q.A, 0.75), 11);
        else if (m === "abdomen") capsula(ctx, mv(lerp(q.H, q.S, 0.12), frente, 3), mv(lerp(q.H, q.S, 0.5), frente, 3), 12);
        else if (m === "trapezio") capsula(ctx, q.S, lerp(q.S, q.C, 0.6), 9);
        else if (m === "lombar") elipse(ctx, mv(lerp(q.H, q.S, 0.2), frente, -6), 8, 5, rot);
      }
    });
  }
  function destacarFrente(ctx, ex, f) {
    const { cx, hy, sy } = f;
    brilho(ctx, () => {
      for (const m of ex.alvo || []) {
        if (m === "peito") for (const l of [-1, 1]) elipse(ctx, [cx + l * 8, sy + 11], 8, 6, 0);
        else if (m === "costas") for (const l of [-1, 1]) elipse(ctx, [cx + l * 14, sy + 24], 4.5, 14, 0);
        else if (m === "ombros") f.lados.forEach(b => elipse(ctx, b.Sh, 8.5, 8.5, 0));
        else if (m === "biceps" || m === "triceps") f.lados.forEach(b => capsula(ctx, lerp(b.Sh, b.E, 0.15), lerp(b.Sh, b.E, 0.9), 11));
        else if (m === "antebraco") f.lados.forEach(b => capsula(ctx, lerp(b.E, b.M, 0.1), lerp(b.E, b.M, 0.9), 8));
        else if (m === "quadriceps" || m === "posterior") f.pernas.forEach(([H, K]) => capsula(ctx, lerp(H, K, 0.08), lerp(H, K, 0.92), 16));
        else if (m === "gluteos") for (const l of [-1, 1]) elipse(ctx, [cx + l * 8, hy + 2], 8, 8, 0);
        else if (m === "panturrilha") f.pernas.forEach(([H, K, A]) => capsula(ctx, lerp(K, A, 0.1), lerp(K, A, 0.8), 11));
        else if (m === "abdomen") elipse(ctx, [cx, sy + 31], 8, 13, 0);
        else if (m === "trapezio") for (const l of [-1, 1]) capsula(ctx, [cx + l * 3, sy - 2], [cx + l * 14, sy + 3], 8);
        else if (m === "lombar") elipse(ctx, [cx, hy - 8], 9, 5, 0);
      }
    });
  }

  function desenharLado(ctx, ex, p, escala) {
    const q = poseLado(Object.assign({ anchor: ex.anchor }, p));
    let frente = [-q.cima[1], q.cima[0]];
    if (ex.brucos) frente = [-frente[0], -frente[1]];
    const depois = [];
    for (const [tipo, a, b, c, d] of ex.equip) {
      if (tipo === "banco") { pe_(ctx, a + 9, b + 6, CHAO); pe_(ctx, a + c - 9, b + 6, CHAO); estofado(ctx, a, b, c, 9); }
      else if (tipo === "assento") { pe_(ctx, a + c / 2, b + d - 2, CHAO); estofado(ctx, a, b, c, d); }
      else if (tipo === "encosto") {
        const n = [-q.cima[1], q.cima[0]], off = 10;
        const p1 = [q.H[0] - n[0] * off, q.H[1] - n[1] * off], p2 = [q.S[0] - n[0] * off + q.cima[0] * 10, q.S[1] - n[1] * off + q.cima[1] * 10];
        pe_(ctx, p1[0], p1[1], CHAO);
        membro(ctx, p1, p2, 5, 5, ["#3a3a3a", "#0e0e0e"]);
      }
      else if (tipo === "degrau") estofado(ctx, 138, CHAO - 10, 64, 10);
      else if (tipo === "apoioPe") { pe_(ctx, a, CHAO - 45, CHAO); estofado(ctx, a - 4, CHAO - 48, 8, 20); }
      else if (tipo === "cabo") { linha(ctx, [q.M, [a, b]], "#9a9a9a", 1.2); circulo(ctx, [a, b], 6, "#3a3a3a"); circulo(ctx, [a, b], 2.5, "#999"); }
      else if (tipo === "plataforma") depois.push(() => { const d2 = v(a + 90, 24); membro(ctx, sub(q.P, d2), soma(q.P, d2), 4, 4, ["#555", "#1a1a1a"]); });
    }
    // sombra no chão
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse((q.H[0] + q.A[0]) / 2, CHAO + 1, 40, 4, 0, 0, Math.PI * 2); ctx.fill();

    perna(ctx, q.H, q.K2, q.A2, q.P2, true);
    braco(ctx, q.S, q.E2, q.M2, true);
    if (ex.equip.some(e => e[0] === "halter") && p.ua2 !== undefined) halterPonta(ctx, q.M2);
    tronco(ctx, q.H, q.S, q.cima, frente);
    cabeca(ctx, q.C, q.cima, frente);
    perna(ctx, q.H, q.K, q.A, q.P, false);
    braco(ctx, q.S, q.E, q.M, false);
    destacarLado(ctx, ex, q, frente);
    depois.forEach(f => f());

    for (const [tipo, a] of ex.equip) {
      if (tipo === "barra") anilha(ctx, q.M, (a || 13) + 3);
      else if (tipo === "halter") halterPonta(ctx, q.M);
      else if (tipo === "barraOmbro") { const tras = [-Math.cos(p.t * Math.PI / 180), -Math.sin(p.t * Math.PI / 180)];
        anilha(ctx, [q.S[0] + tras[0] * 12 + q.cima[0] * 2, q.S[1] + tras[1] * 12 + q.cima[1] * 2], 16); }
      else if (tipo === "barraQuadril") anilha(ctx, [q.H[0], q.H[1] - 14], 14);
      else if (tipo === "rolo") { const c = a === "K" ? [q.K[0], q.K[1] - 9] : [q.A[0], q.A[1] - 2];
        const g = ctx.createRadialGradient(c[0] - 2, c[1] - 2, 1, c[0], c[1], 7); g.addColorStop(0, "#444"); g.addColorStop(1, "#000");
        circulo(ctx, c, 7, VERM); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1], 6, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  function poseFrente(ex, p) {
    const cx = W / 2, hy = ex.deitado ? 150 : ex.sentado ? 160 : 140, sy = hy - L.tronco, s = p.s ?? 1;
    const lados = [-1, 1].map(lado => {
      const Sh = [cx + lado * 18, sy + 3];
      const vb = v(p.ua, L.braco * s), va = v(p.fa, L.antebraco * s);
      const E = [Sh[0] + lado * vb[0], Sh[1] + vb[1]];
      return { lado, Sh, E, M: [E[0] + lado * va[0], E[1] + va[1]] };
    });
    const pernas = [-1, 1].map(lado => {
      const Hq = [cx + lado * 8, hy];
      if (ex.deitado) return [Hq, [cx + lado * 10, hy + 44], [cx + lado * 11, hy + 84]];
      if (ex.sentado) return [Hq, [cx + lado * 24, hy + 6], [cx + lado * 26, CHAO - 6]];
      return [Hq, [cx + lado * 12, hy + L.coxa], [cx + lado * 14, CHAO - 6]];
    });
    return { cx, hy, sy, lados, pernas };
  }

  function desenharFrente(ctx, ex, p) {
    const f = poseFrente(ex, p), { cx, hy, sy } = f;
    if (ex.deitado) estofado(ctx, cx - 17, sy - 32, 34, 152);
    if (ex.sentado) { pe_(ctx, cx, hy + 12, CHAO); estofado(ctx, cx - 32, hy + 4, 64, 10); estofado(ctx, cx - 15, sy - 20, 30, L.tronco + 24); }
    const tipos = ex.equip.map(e => e[0]);
    if (tipos.includes("cabosLaterais")) f.lados.forEach(b => { const anc = [b.lado < 0 ? 10 : W - 10, 16]; linha(ctx, [b.M, anc], "#9a9a9a", 1.2); circulo(ctx, anc, 6, "#3a3a3a"); });
    if (tipos.includes("barraFrente")) { const y = (f.lados[0].M[1] + f.lados[1].M[1]) / 2; linha(ctx, [[cx, y], [cx, -20]], "#9a9a9a", 1.2); }
    if (!ex.deitado) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(cx, CHAO + 1, 34, 4, 0, 0, Math.PI * 2); ctx.fill(); }

    // pernas: coxa, canela, bermuda e tênis
    for (const [Hq, K, A] of f.pernas) {
      membro(ctx, Hq, K, 9.5, 7, PELE); membro(ctx, K, A, 6.8, 4.4, PELE);
      membro(ctx, Hq, lerp(Hq, K, 0.62), 11, 9.5, ROUPA);
      if (!ex.deitado) membro(ctx, A, [A[0] + (A[0] > cx ? 4 : -4), A[1] + 4], 5.5, 5, TENIS);
    }
    // tronco (regata) com faixa vermelha
    const g = ctx.createLinearGradient(cx - 20, 0, cx + 20, 0);
    g.addColorStop(0, ROUPA[1]); g.addColorStop(0.5, ROUPA[0]); g.addColorStop(1, ROUPA[1]);
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(cx - 20, sy + 2); ctx.quadraticCurveTo(cx, sy - 4, cx + 20, sy + 2);
    ctx.lineTo(cx + 13, hy + 4); ctx.lineTo(cx - 13, hy + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = VERM; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 8, sy - 1); ctx.quadraticCurveTo(cx, sy + 9, cx + 8, sy - 1); ctx.stroke();
    // pescoço e cabeça
    membro(ctx, [cx, sy + 2], [cx, sy - L.pescoco - 2], 5.5, 5, PELE);
    const C = [cx, sy - L.pescoco - L.cabeca];
    circulo(ctx, [C[0] - 10.5, C[1] + 1], 2.6, PELE[1]); circulo(ctx, [C[0] + 10.5, C[1] + 1], 2.6, PELE[1]);
    circulo(ctx, [C[0], C[1] - 1.5], L.cabeca + 0.6, "#1b1410");
    const gc = ctx.createRadialGradient(C[0] - 3, C[1] - 1, 2, C[0], C[1] + 1, L.cabeca);
    gc.addColorStop(0, PELE[0]); gc.addColorStop(1, PELE[1]);
    ctx.fillStyle = gc; ctx.beginPath(); ctx.ellipse(C[0], C[1] + 1.6, L.cabeca - 1.2, L.cabeca - 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.3; ctx.fillStyle = "#6b6b6b"; ctx.beginPath(); ctx.ellipse(C[0], C[1] + 7, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    circulo(ctx, [C[0] - 3.8, C[1]], 1.2, "#1b1410"); circulo(ctx, [C[0] + 3.8, C[1]], 1.2, "#1b1410");
    // braços
    f.lados.forEach(b => braco(ctx, b.Sh, b.E, b.M, false));
    destacarFrente(ctx, ex, f);
    if (tipos.includes("halter")) f.lados.forEach(b => halterDeitado(ctx, b.M));
    if (tipos.includes("barraFrente")) { const y1 = f.lados[0].M[1], y2 = f.lados[1].M[1];
      linha(ctx, [[f.lados[0].M[0] - 16, y1], [f.lados[1].M[0] + 16, y2]], "#bdbdbd", 4);
      linha(ctx, [[f.lados[0].M[0] - 16, y1], [f.lados[0].M[0] - 4, y1]], VERM, 4); linha(ctx, [[f.lados[1].M[0] + 4, y2], [f.lados[1].M[0] + 16, y2]], VERM, 4); }
    if (tipos.includes("cabosLaterais")) f.lados.forEach(b => circulo(ctx, b.M, 3.5, VERM));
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
  function fator(fase) {
    if (fase < 0.12) return 0;
    if (fase < 0.5) return suave((fase - 0.12) / 0.38);
    if (fase < 0.62) return 1;
    return 1 - suave((fase - 0.62) / 0.38);
  }

  // enquadramento: aproxima a câmera para o corpo ocupar a tela
  const enquadramentos = {};
  function enquadrar(nome) {
    if (enquadramentos[nome]) return enquadramentos[nome];
    const ex = EX[nome], pts = [];
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const p = interpolar(ex.quadros[0], ex.quadros[1], k);
      if (ex.vista === "frente") {
        const f = poseFrente(ex, p);
        f.lados.forEach(b => pts.push(b.Sh, b.E, b.M)); f.pernas.forEach(pp => pts.push(...pp));
        pts.push([f.cx, f.sy - L.pescoco - 2 * L.cabeca]);
      } else {
        const q = poseLado(Object.assign({ anchor: ex.anchor }, p));
        pts.push(q.A, q.K, q.H, q.S, q.E, q.M, q.E2, q.M2, q.K2, q.A2, q.P, q.P2,
                 [q.C[0], q.C[1] - L.cabeca], [q.C[0] - L.cabeca, q.C[1]], [q.C[0] + L.cabeca, q.C[1]]);
      }
    }
    for (const [tipo, a, b, c] of ex.equip)
      if (tipo === "banco" || tipo === "assento") pts.push([a, b], [a + c, b]);
    let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
    let y0 = Math.min(...pts.map(p => p[1])) - 18;
    const yChao = CHAO + 6;
    const s = Math.min((W - 30) / (x1 - x0 + 30), (H - 14) / (yChao - y0), 2.2);
    const tx = W / 2 - (x0 + x1) / 2 * s, ty = H - 8 - yChao * s;
    return (enquadramentos[nome] = { s, tx, ty });
  }

  function cenario(ctx, chaoY) {
    const g = ctx.createLinearGradient(0, 0, 0, chaoY);
    g.addColorStop(0, "#1e1e1e"); g.addColorStop(1, "#0b0b0b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, chaoY);
    // luz de academia e suporte de anilhas ao fundo
    const luz = ctx.createRadialGradient(W / 2, -20, 10, W / 2, -20, W * 0.7);
    luz.addColorStop(0, "rgba(255,255,255,0.10)"); luz.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = luz; ctx.fillRect(0, 0, W, chaoY);
    ctx.globalAlpha = 0.18;
    for (const x of [18, W - 18]) {
      ctx.fillStyle = "#555"; ctx.fillRect(x - 2, chaoY - 120, 4, 120);
      for (let i = 0; i < 3; i++) circulo(ctx, [x, chaoY - 20 - i * 34], 14 - i * 2, "#7a0a06");
    }
    ctx.globalAlpha = 1;
    const gp = ctx.createLinearGradient(0, chaoY, 0, H);
    gp.addColorStop(0, "#262626"); gp.addColorStop(1, "#0c0c0c");
    ctx.fillStyle = gp; ctx.fillRect(0, chaoY, W, H - chaoY);
    linha(ctx, [[0, chaoY], [W, chaoY]], "#3a3a3a", 1);
  }

  function desenhar(ctx, nome, fase) {
    const ex = EX[nome], e = enquadrar(nome);
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    cenario(ctx, CHAO * e.s + e.ty);
    ctx.translate(e.tx, e.ty); ctx.scale(e.s, e.s);
    const p = interpolar(ex.quadros[0], ex.quadros[1], fator(fase));
    (ex.vista === "frente" ? desenharFrente : desenharLado)(ctx, ex, p);
    ctx.restore();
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

  for (const [nome, alvo] of Object.entries(ALVO)) if (EX[nome]) EX[nome].alvo = alvo;
  window.Animacoes = { EX, ALVO, NOME_MUSCULO, iniciar, parar, desenhar, tem: nome => nome in EX, W, H };
})();
