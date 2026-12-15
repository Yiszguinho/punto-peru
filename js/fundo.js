// fundo.js · o pano de fundo do site: bordados dos ingredientes do ceviche em três profundidades,
// como numa foto com profundidade de campo, nas margens livres ao lado do miolo (rodada 6).
//  - longe: pequeno, bege e fora de foco, anda devagar (0,3 da rolagem)
//  - meio: os bordados nítidos em cor suave, com sombra curta (0,6)
//  - perto: grandes, em cor suave e bem desfocados, espiando da borda; andam mais rápido que a página (1,28)
// A rolagem faz a paralaxe e gira cada peça devagar; a velocidade da rolagem faz os bordados tremularem
// como pano (mola); o mouse empurra as camadas, mais as de perto.
// Tudo fica atrás do conteúdo (z-index -1): as seções escuras e as faixas passam por cima.
// Nenhuma peça passa por cima de outra: cada uma só entra onde, em toda a rolagem, não encosta nas já postas.
// Depois da camada do meio, um passe de preenchimento põe peças nos vãos grandes (sem passar de 3 visíveis por lado; 2 na tela larga).
// Celular: uma profundidade por lado (velocidades diferentes no mesmo lado se cruzariam).
// Movimento reduzido: as peças ficam presas à página, paradas.

const TAU = Math.PI * 2;
const P = n => +n.toFixed(1);
const pol = (cx, cy, r, a) => [P(cx + Math.cos(a) * r), P(cy + Math.sin(a) * r)];
const CREME = '#FFF6E2';

function aleatorio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* ---------------- desenhos (bordado: preenchimento em cetim, borda grossa e pesponto) ---------------- */
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const elip = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const cetim = d => `<path d="${d}" fill="url(#fd-cetim)"/>`;
const luz = d => `<path d="${d}" fill="url(#fd-luz)"/>`;
const linha = (d, cor, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const peca = (d, cor, borda, w = 4.5) =>
  `<path d="${d}" fill="${cor}" stroke="${borda}" stroke-width="${w}" stroke-linejoin="round"/>${cetim(d)}`;
const pesponto = (d, cor = CREME, w = 1.7) => linha(d, cor, w, ' stroke-dasharray="3.4 3.2" opacity=".92"');
const cabo = d => linha(d, '#2F5A22', 6) + linha(d, '#4E8436', 2.8);

const SABUGO = 'M60 6C77 6 84 30 82 58C80 84 72 100 60 100C48 100 40 84 38 58C36 30 43 6 60 6Z';

const CORES = {
  fucsia: ['#B0285A', '#DC6A93', '#7A173F'],
  laranja: ['#C4511F', '#EC8C55', '#863112'],
  ocre: ['#D29A2A', '#F2C862', '#93660F'],
  petroleo: ['#0C7478', '#45A9A8', '#064A4D'],
  roxo: ['#6E2A63', '#A0609A', '#45183F'],
  rosa: ['#CF7E99', '#EEB4C6', '#9A4D66'],
  azul: ['#3E3D84', '#7473BC', '#25245A'],
};
const PALETA = ['fucsia', 'ocre', 'petroleo', 'laranja', 'roxo', 'azul', 'rosa'];

const DESENHOS = {
  // limão cortado: casca, albedo, nove gomos com fios de suco
  limao: {
    vb: [120, 120],
    svg() {
      let s = peca(circ(60, 60, 53), '#3E7A2E', '#22451A');
      s += '<circle cx="60" cy="60" r="45.5" fill="#F2F3D3"/>' + pesponto(circ(60, 60, 49.4), '#D7EAA6', 1.5);
      for (let i = 0; i < 9; i++) {
        const a0 = i / 9 * TAU + .07, a1 = (i + 1) / 9 * TAU - .07, am = (a0 + a1) / 2;
        const [x0, y0] = pol(60, 60, 41, a0), [x1, y1] = pol(60, 60, 41, a1), [xi, yi] = pol(60, 60, 5.5, am);
        const d = `M${xi} ${yi}L${x0} ${y0}A41 41 0 0 1 ${x1} ${y1}Z`;
        s += `<path d="${d}" fill="${i % 2 ? '#B7D25B' : '#AACA4F'}" stroke="#CBDF88" stroke-width="1" stroke-linejoin="round"/>` + cetim(d);
        const [a, b] = pol(60, 60, 17, am - .12), [e, f] = pol(60, 60, 30, am - .07);
        const [g, h] = pol(60, 60, 23, am + .13), [k, l] = pol(60, 60, 35, am + .1);
        s += linha(`M${a} ${b}L${e} ${f}M${g} ${h}L${k} ${l}`, '#E4F0A8', 1.8, ' opacity=".85"');
      }
      return s + '<circle cx="60" cy="60" r="4.6" fill="#F2F3D3"/>' + luz(circ(60, 60, 53));
    },
  },
  // ají amarillo: a pimenta do Peru, curva, com cálice e cabo
  aji: {
    vb: [120, 120],
    svg() {
      const corpo = 'M30 34C18 48 24 70 40 84C56 98 82 108 110 110C96 100 80 86 70 70C60 54 58 40 56 32C50 22 38 24 30 34Z';
      return peca(corpo, '#E3961A', '#8E520B')
        + linha('M38 46C38 63 50 80 73 94', '#F8CE63', 6, ' opacity=".85"')
        + pesponto('M48 42C50 59 62 76 86 92')
        + luz(corpo)
        + cabo('M45 25C43 15 47 8 57 6')
        + peca('M24 38C26 26 38 20 44 24C50 20 62 24 62 34C56 32 52 36 46 34C40 38 30 34 24 38Z', '#3F6B2A', '#23401A', 3);
    },
  },
  // cebola roxa em rodela: anéis com a borda roxa e o miolo claro
  cebola: {
    vb: [120, 120],
    svg() {
      let s = peca(elip(60, 61, 53, 51), '#6E2463', '#3F1138');
      s += '<ellipse cx="60" cy="61" rx="46.5" ry="44.6" fill="#F4E3EE"/>' + pesponto(elip(60, 61, 49.8, 47.8), '#E6B5D5', 1.5);
      for (const r of [39, 30.5, 22, 13.5]) {
        const k = 39 - r, cx = P(60 + k * .07), cy = P(61 - k * .1);
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${P(r * .955)}" fill="none" stroke="#A54A90" stroke-width="3.4"/>`;
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${P(r - 2.9)}" ry="${P((r - 2.9) * .955)}" fill="none" stroke="#DCAACC" stroke-width="1.3"/>`;
      }
      return s + '<ellipse cx="62.6" cy="57.3" rx="5" ry="4.6" fill="#E3BCD7"/>' + cetim(elip(60, 61, 46.5, 44.6)) + luz(elip(60, 61, 53, 51));
    },
  },
  // milho roxo (o da chicha morada): espiga de grãos com a palha aberta
  milho: {
    vb: [120, 120],
    svg() {
      const cores = ['#6C2471', '#7D3079', '#5B1C61', '#8A3A86', '#4E1655'];
      let g = '';
      for (let i = 0, y = 9; y < 100; i++, y += 6.4) {
        for (let k = -3; k <= 3; k++) {
          const x = 60 + (k + (i % 2) * .5) * 7.4;
          g += `<rect x="${P(x - 3.2)}" y="${P(y - 2.7)}" width="6.4" height="5.4" rx="2.4" fill="${cores[(((i * 3 + k * 7) % 5) + 5) % 5]}"/>`
            + `<ellipse cx="${P(x - 1.1)}" cy="${P(y - 1.2)}" rx="1.5" ry="1" fill="#C07DB8" opacity=".75"/>`;
        }
      }
      return `<path d="${SABUGO}" fill="#2B0E31"/><g clip-path="url(#fd-sabugo)">${g}</g>` + luz(SABUGO)
        + `<path d="${SABUGO}" fill="none" stroke="#18061C" stroke-width="4"/>`
        + peca('M60 116C40 110 22 86 24 54C34 78 46 96 62 104Z', '#DCC27C', '#96803F', 3) + linha('M57 111C44 101 33 86 29 68', '#B19750', 1.4)
        + peca('M60 116C80 110 98 86 96 54C86 78 74 96 58 104Z', '#E4CD8C', '#96803F', 3) + linha('M63 111C76 101 87 86 91 68', '#B19750', 1.4);
    },
  },
  // peixe do ceviche: corpo petróleo, barriga clara, escamas e pesponto na linha lateral
  peixe: {
    vb: [120, 120],
    svg() {
      const corpo = 'M8 62C22 36 58 30 84 50L108 34C103 50 103 72 108 88L84 72C58 92 22 88 8 62Z';
      let s = peca('M38 44C44 28 60 26 72 40C60 36 48 38 38 44Z', '#0C5356', '#053C3E', 2.6) + peca(corpo, '#0A6A6E', '#053C3E');
      s += '<path d="M12 66C28 82 58 84 82 70C60 77 32 77 12 66Z" fill="#8EC4BE"/>';
      let esc = '';
      for (const x of [46, 56, 66]) for (const y of [50, 60]) esc += `M${x} ${y}q4.5 4.5 0 9`;
      s += linha(esc, '#2E8F8E', 1.6) + linha('M92 60L106 41M92 61L106 81M93 60.5L107 60.5', '#3A9A97', 1.6);
      s += linha('M33 47C39 55 39 69 33 77', '#CFE6E2', 2.2) + pesponto('M38 63C54 64 70 63 86 61') + luz(corpo);
      return s + `<circle cx="21" cy="58" r="5.6" fill="${CREME}" stroke="#053C3E" stroke-width="1.4"/><circle cx="22" cy="58" r="2.7" fill="#1E1410"/><circle cx="20.6" cy="56.6" r="1" fill="#fff"/>`;
    },
  },
  // rocoto: a pimenta redonda e vermelha do rocoto relleno
  rocoto: {
    vb: [120, 120],
    svg() {
      const corpo = 'M60 30C86 28 102 48 100 72C98 94 82 108 68 102C64 108 56 108 52 102C38 108 22 94 20 72C18 48 34 28 60 30Z';
      return peca(corpo, '#C8321F', '#771509')
        + linha('M57 38C49 62 49 86 55 102M63 38C73 60 75 86 66 101', '#9B2314', 2.6, ' opacity=".75"')
        + linha('M36 50C30 62 32 78 40 88', '#F07D61', 6, ' opacity=".8"')
        + pesponto('M88 54C94 68 92 84 82 96', '#F7B9A6')
        + luz(corpo)
        + cabo('M60 26C59 16 64 9 73 7')
        + peca('M41 35C46 22 74 22 79 35C72 31 66 38 60 34C54 38 48 31 41 35Z', '#3F6B2A', '#23401A', 3);
    },
  },
  // pompom de lã: fios curtos em volta, claros em cima à esquerda e escuros embaixo (luz de cima)
  pompom: {
    vb: [100, 100],
    svg(r, [c, cl, ce]) {
      const fios = [];
      // muitos fios curtos e meio deitados (a lã fofa), a ponta de fora nunca passa do raio 37: silhueta redonda
      for (let i = 0; i < 240; i++) {
        const a = r() * TAU, r1 = 4 + Math.sqrt(r()) * 28, l = 5 + r() * 6, da = (r() - .5) * .9;
        const [x0, y0] = pol(50, 50, r1, a), [x1, y1] = pol(50, 50, Math.min(r1 + l, 36 + r() * 2.5), a + da);
        const sombra = Math.cos(a + 2.3) * (r1 / 30) + (r() - .5) * .7;
        fios.push({ r1, d: `M${x0} ${y0}L${x1} ${y1}`, cor: sombra > .32 ? cl : sombra < -.32 ? ce : c });
      }
      fios.sort((a, b) => a.r1 - b.r1);
      return `<circle cx="50" cy="50" r="31" fill="${c}"/><circle cx="50" cy="50" r="31" fill="url(#fd-luz)"/>`
        + `<g fill="none" stroke-width="2" stroke-linecap="round">${fios.map(f => `<path d="${f.d}" stroke="${f.cor}"/>`).join('')}</g>`
        + '<circle cx="50" cy="50" r="33" fill="url(#fd-luz)" opacity=".7"/>';
    },
  },
  // borla (franja de acabamento da manta): cordão, cabeça, amarração e franja; balança pelo topo
  borla: {
    vb: [60, 140],
    svg(r, [c, cl, ce], faixa) {
      const fios = [];
      for (let i = 0; i < 17; i++) {
        const t = i / 16 - .5, xt = 30 + t * 20, xb = 30 + t * 34 + (r() - .5) * 3, yb = 127 + (r() - .5) * 8, xm = (xt + xb) / 2 + (r() - .5) * 2;
        fios.push(`<path d="M${P(xt)} 42Q${P(xm)} 90 ${P(xb)} ${P(yb)}" stroke="${[c, cl, ce][(i * 2 + (r() < .3 ? 1 : 0)) % 3]}"/>`);
      }
      return linha('M30 0L30 20', ce, 3)
        + `<g fill="none" stroke-width="2.9" stroke-linecap="round">${fios.join('')}</g>`
        + `<ellipse cx="30" cy="30" rx="11" ry="12" fill="${c}"/>` + luz(elip(30, 30, 11, 12))
        + `<rect x="17" y="37" width="26" height="9" rx="3" fill="${faixa}"/>` + linha('M19 40.5H41M19 43.5H41', '#1d120b', .9, ' opacity=".22"');
    },
  },
};

const DEFS = `<svg class="fundo_defs" width="0" height="0" focusable="false"><defs>
<pattern id="fd-cetim" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="1.1" height="3.2" fill="#fff" opacity=".16"/><rect x="1.7" width=".5" height="3.2" fill="#000" opacity=".07"/></pattern>
<radialGradient id="fd-luz" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1d120b" stop-opacity=".2"/></radialGradient>
<clipPath id="fd-sabugo"><path d="${SABUGO}"/></clipPath>
<filter id="fd-f-longe" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="linear" slope="0.0706" intercept="0.8863"/><feFuncG type="linear" slope="0.0824" intercept="0.8471"/><feFuncB type="linear" slope="0.1059" intercept="0.7608"/></feComponentTransfer><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="fd-f-meio" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".62"/><feComponentTransfer><feFuncR type="linear" slope="0.58" intercept="0.405"/><feFuncG type="linear" slope="0.58" intercept="0.394"/><feFuncB type="linear" slope="0.58" intercept="0.368"/></feComponentTransfer><feDropShadow dx="0" dy="3" stdDeviation="2.2" flood-color="#2a1e16" flood-opacity=".16"/></filter>
<filter id="fd-f-perto" x="-45%" y="-45%" width="190%" height="190%" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".7"/><feComponentTransfer><feFuncR type="linear" slope="0.66" intercept="0.33"/><feFuncG type="linear" slope="0.66" intercept="0.32"/><feFuncB type="linear" slope="0.66" intercept="0.3"/></feComponentTransfer><feGaussianBlur stdDeviation="4.6"/></filter>
</defs></svg>`;

/** SVG de uma peça (também serve para conferir os desenhos em tamanho grande).
 *  O desfoque e a sombra vão dentro do SVG: ficam pintados uma vez só, e o giro de cada quadro não refaz o filtro. */
export function desenho(tipo, i = 0, semente = 1, camada = '') {
  const D = DESENHOS[tipo], r = aleatorio(semente);
  const cor = CORES[PALETA[i % PALETA.length]], faixa = CORES[PALETA[(i + 3) % PALETA.length]][0];
  const corpo = D.svg(r, cor, faixa);
  return `<svg viewBox="0 0 ${D.vb[0]} ${D.vb[1]}" aria-hidden="true" focusable="false">${camada ? `<g filter="url(#fd-f-${camada})">${corpo}</g>` : corpo}</svg>`;
}

/* ---------------- camadas ---------------- */
const INGREDIENTES = ['limao', 'aji', 'cebola', 'milho', 'peixe', 'rocoto'];
const TAM = { limao: .9, aji: 1, cebola: .88, milho: 1.02, peixe: 1.05, rocoto: .9, pompom: .52, borla: .95 };
// metade da peça girada, em fração da altura da caixa (o desenho não enche os cantos)
const RAIO = { limao: .47, aji: .56, cebola: .46, milho: .48, peixe: .46, rocoto: .54, pompom: .4 };
// rodada 5: sem pompons e borlas (chamavam atenção demais); só bordados dos ingredientes, tom sobre tom
const MISTO_A = ['limao', 'aji', 'cebola', 'milho', 'peixe', 'rocoto'];
const MISTO_B = ['peixe', 'cebola', 'limao', 'rocoto', 'milho', 'aji'];
// seções que cobrem o fundo (escuras): atrás delas não adianta pôr peça
const COBRE = '.section_casa, .rodape';
// o que nenhuma peça pode cobrir
const CONTEUDO = 'main h1, main h2, main h3, main p, main li, main a.button, main .foto_quadro, main .aba, main .fala, main iframe, main table, main address, .hero_palco, .hero_foto';
const CAMADAS = {
  // n = peças por lado a cada tela (antes de tirar as que encostariam em outra); lados: 0 esquerda, 1 direita.
  // A ordem é a prioridade: quem vem antes escolhe o lugar primeiro; a de longe nasce espiando da borda.
  // f = filtro da profundidade (rodada 6): longe bege e fora de foco, meio em cor suave e nítido,
  // perto em cor suave, grande e bem desfocado, espiando da borda (como o primeiro plano de uma foto).
  // tela larga (margem livre de 200 px ou mais): três profundidades nos dois lados
  pc: [
    { nome: 'meio', f: 'meio', s: .6, k: 1, n: .55, tipos: INGREDIENTES, giro: .01, mouse: 12, tremor: .4, vis: .45, lados: [0, 1], enche: true },
    { nome: 'perto', f: 'perto', s: 1.28, k: 1.55, n: .42, tipos: MISTO_B, giro: .014, mouse: 22, tremor: .25, vis: .35, lados: [0, 1], borda: true, folga: 1.2 },
    { nome: 'longe', f: 'longe', s: .3, k: .55, n: 1, tipos: MISTO_A, giro: .006, mouse: 5, tremor: 0, vis: .4, lados: [0, 1], borda: true },
  ],
  // margem estreita: uma profundidade por lado (velocidades diferentes no mesmo lado acabariam se cruzando)
  estreito: [
    { nome: 'meio', f: 'meio', s: .6, k: 1, n: .9, tipos: MISTO_A, giro: .01, mouse: 10, tremor: .4, vis: .45, lados: [0, 1], enche: true },
    { nome: 'perto', f: 'perto', s: 1.22, k: 1.3, n: .32, tipos: MISTO_B, giro: .012, mouse: 16, tremor: .3, vis: .45, lados: [0, 1], borda: true, folga: 1.2 },
    // longe por último: só entra onde não cruza com as outras em nenhum momento da rolagem
    { nome: 'longe', f: 'longe', s: .3, k: .5, n: .8, tipos: MISTO_B, giro: .006, mouse: 4, tremor: 0, vis: .4, lados: [0, 1], borda: true },
  ],
  // celular: sem margem livre, as peças só espiam dentro do respiro lateral
  cel: [
    { nome: 'meio', f: 'meio', s: .66, k: 1, n: .6, tipos: MISTO_A, giro: .01, mouse: 0, tremor: .4, vis: .3, lados: [0], enche: true },
    { nome: 'perto', f: 'meio', s: .66, k: 1, n: .55, tipos: MISTO_B, giro: .01, mouse: 0, tremor: .4, vis: .3, lados: [1], enche: true },
  ],
};

export function fundo({ rm = false, fina = false, mqCel } = {}) {
  const d = document.documentElement;
  const el = document.createElement('div');
  el.className = 'fundo' + (rm ? ' is-parado' : '');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = DEFS;
  document.body.prepend(el);

  const nos = new Map();
  let itens = [], vw = 0, vh = 0, docH = 0;

  function no(chave, tipo, i, camada) {
    let n = nos.get(chave);
    if (n && n.tipo === tipo) return n;
    n?.el.remove();
    const item = document.createElement('div');
    item.innerHTML = `<div class="fundo_giro">${desenho(tipo, i, hash(chave), camada)}</div>`;
    n = { el: item, giro: item.firstChild, tipo };
    el.appendChild(item);
    nos.set(chave, n);
    return n;
  }

  function montar() {
    if (rm) el.style.height = '0px'; // mede só a página, sem a camada parada
    vw = d.clientWidth; vh = rm ? innerHeight : (el.clientHeight || innerHeight); docH = d.scrollHeight;
    const cel = mqCel ? mqCel.matches : vw < 901;
    const rem = parseFloat(getComputedStyle(d).fontSize) || 16;
    const pad = Math.min(Math.max(1.25 * rem, .045 * vw), 4.5 * rem);
    const m = cel ? 0 : (vw - Math.min(vw - 2 * pad, 78 * rem)) / 2;
    const modo = cel ? 'cel' : m < 200 ? 'estreito' : 'pc';
    const B = cel ? Math.min(Math.max(88, vw * .25), 112) : Math.min(Math.max(6.5 * rem, m * .6), 11.6 * rem);
    const rolagem = Math.max(0, docH - vh);
    if (rm) el.style.height = docH + 'px';
    const usados = new Set(), postos = [];
    itens = [];

    // obstáculos: textos, fotos e botões que avançam sobre a margem (o topo é mais largo que o miolo) entram como
    // peças paradas na página (velocidade 1); assim nenhuma peça passa atrás deles em nenhum momento da rolagem
    const lim = cel ? pad - 4 : m - 1;
    for (const e of document.querySelectorAll(CONTEUDO)) {
      if (e.closest(COBRE)) continue;
      const q = e.getBoundingClientRect();
      if (!q.width || !q.height) continue;
      const Y0 = q.top + scrollY + q.height / 2, hh = q.height / 2, hw = q.width / 2;
      // tapa: avança de verdade sobre a margem (mais de 20 px); uma lasca não fecha o vão, só entra na conta do choque
      if (q.left < lim) postos.push({ lado: 0, cx: q.left + hw, Y0, s: 1, hw, hh, mouse: 0, obst: true, tapa: q.left < lim - 20 });
      if (q.right > vw - lim) postos.push({ lado: 1, cx: vw - q.right + hw, Y0, s: 1, hw, hh, mouse: 0, obst: true, tapa: vw - q.right < lim - 20 });
    }

    // Nenhuma peça passa por cima de outra: a caixa da peça nova não pode encostar na de uma já posta do mesmo lado
    // em nenhum momento da rolagem em que ela esteja na tela (com velocidades diferentes, a distância muda em linha reta).
    const encosta = b => postos.some(a => {
      if (a.lado !== b.lado) return false;
      // contra o conteúdo a folga é o quanto o mouse empurra a peça (a caixa do conteúdo já é exata)
      const folga = a.obst ? 8 + (fina ? b.mouse * .5 : 0) : 16 + (fina ? Math.abs(a.mouse - b.mouse) : 0);
      if (Math.abs(a.cx - b.cx) >= a.hw + b.hw + (a.obst ? folga : folga * .6)) return false;
      const L = a.hh + b.hh + folga, d0 = a.Y0 - b.Y0, ds = a.s - b.s;
      if (Math.abs(ds) < 1e-6) return Math.abs(d0) < L;
      let lo = (d0 - L) / ds, hi = (d0 + L) / ds;
      if (lo > hi) [lo, hi] = [hi, lo];
      lo = Math.max(lo, 0, (b.Y0 - vh - b.hh) / b.s);
      hi = Math.min(hi, rolagem, (b.Y0 + b.hh + 90) / b.s);
      return lo < hi;
    });

    // põe uma peça: tenta cada altura de Y0s e cada x da margem até achar um lugar que não encoste em nenhuma
    function colocar(cam, s, lado, chave, tipo, Y0s, sorteio, idx) {
      const { jx, jt, r0, sinal, fase } = sorteio;
      const vb = DESENHOS[tipo].vb, borla = tipo === 'borla';
      let alto = B * cam.k * TAM[tipo] * (.82 + jt * .3);
      // meia = metade da largura para pôr na margem; a borla balança, então a caixa de choque é mais larga
      const meia = a => borla ? a * .215 + 6 : a * RAIO[tipo];
      const xs = [];
      if (cel) xs.push(pad - 3 - meia(alto));
      else {
        const dentro = m - 14 - cam.mouse * .5;
        if (cam.borda) {
          for (let x = -meia(alto) * .2 + jx * 10; x <= dentro - meia(alto); x += 12) xs.push(x);
        } else {
          const x0 = meia(alto) * .8, x1 = dentro - meia(alto);
          if (x1 >= x0) for (let x = x1 - jx * Math.min(24, (x1 - x0) * .25); x >= x0; x -= 12) xs.push(x);
          else {
            if (dentro < cam.vis * 2 * meia(alto)) alto *= dentro / (cam.vis * 2 * meia(alto));
            xs.push(dentro - meia(alto));
          }
        }
      }
      const largo = alto * vb[0] / vb[1];
      if (!cel && largo < 38) return false;
      const fo = cam.folga || 1, hw = (borla ? alto * .36 : meia(alto)) * fo, hh = (borla ? alto * .5 : meia(alto)) * fo;
      let posto = null;
      for (const Y0 of Y0s) {
        for (const cx of xs) {
          const b = { lado, cx, Y0, s, hw, hh, mouse: cam.mouse };
          if (!encosta(b)) { posto = b; break; }
        }
        if (posto) break;
      }
      if (!posto) return false; // sem lugar livre: a peça fica de fora
      posto.tipo = tipo;
      postos.push(posto);
      const x = lado ? vw - posto.cx : posto.cx;
      const n = no(chave, tipo, idx, cam.f || cam.nome);
      usados.add(chave);
      n.el.className = `fundo_item is-${cam.nome}`;
      n.el.style.width = largo.toFixed(1) + 'px';
      n.el.style.height = alto.toFixed(1) + 'px';
      n.el.style.setProperty('--t', alto.toFixed(1) + 'px');
      n.giro.style.transformOrigin = borla ? '50% 0' : '';
      itens.push({
        ...n, s, Y0: posto.Y0, x: x - largo / 2, alto, largo, borla,
        A: (posto.Y0 - vh / 2) / s,
        r0: borla ? 0 : (r0 - .5) * 50, gv: cam.giro * sinal, mouse: cam.mouse, tremor: cam.tremor * fase,
        dir: sinal, ang: 0, angV: 0, fora: false,
      });
      return true;
    }
    const sortear = r => ({ jy: r(), jx: r(), jt: r(), r0: r(), sinal: r() < .5 ? -1 : 1, fase: .7 + r() * .6 });

    // vãos (rodada 7): onde um lado da tela ficaria com um trecho grande sem peça (fora das seções escuras, que
    // cobrem o fundo, e do conteúdo que avança sobre a margem), entra uma peça no meio do vão. Teto: 3 visíveis por lado.
    const topoH = document.querySelector('.topo')?.offsetHeight || 0;
    const cobre = [...document.querySelectorAll(COBRE)].map(e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
    const alvo = (cel ? .5 : modo === 'pc' ? .5 : .46) * (vh - topoH);
    // na tela larga as peças são grandes: o vão só ganha peça se o lado tiver no máximo uma à vista
    const teto = modo === 'pc' ? 2 : 3;
    const vaos = (lado, y) => {
      const iv = [];
      for (const p of postos) {
        if (p.lado !== lado || (p.obst && !p.tapa)) continue;
        const cy = p.Y0 - y * p.s, k = p.obst ? 1 : .8; // conteúdo na margem não é vão: só não conta como peça
        if (!(cy + p.hh > topoH && cy - p.hh < vh)) continue;
        // peça escondida atrás de uma seção escura nem conta nem tapa vão
        if (!p.obst && cobre.some(([a, b]) => cy > a - y && cy < b - y)) continue;
        iv.push([cy - p.hh * k, cy + p.hh * k, p.obst ? 0 : 1]);
      }
      for (const [a, b] of cobre) if (b - y > topoH && a - y < vh) iv.push([a - y, b - y, 0]);
      iv.sort((u, w) => u[0] - w[0]);
      let cur = topoH, g = null, n = 0;
      for (const [a, b, peca] of iv) {
        if (peca) n++;
        if (a > cur && (!g || a - cur > g[1] - g[0])) g = [cur, a];
        cur = Math.max(cur, b);
      }
      if (vh > cur && (!g || vh - cur > g[1] - g[0])) g = [cur, vh];
      return { g, n };
    };
    function encher(cam, lado) {
      const s = rm ? 1 : cam.s, r = aleatorio(hash(modo + 'enche' + lado));
      let k = 0;
      for (let y = 0; y <= rolagem + 1; y += vh * .15) {
        for (let volta = 0; volta < 3; volta++) {
          const { g, n } = vaos(lado, y);
          if (!g || g[1] - g[0] < alvo || n >= teto) break;
          // fora do centro do vão, cada lado para um canto (os dois lados não ficam em espelho)
          const so = sortear(r), folga = (g[1] - g[0]) * .16, meio = (g[0] + g[1]) / 2 + (lado ? 1 : -1) * folga * .8;
          // a peça que entra não repete nenhuma que esteja na tela nessa hora, de nenhum lado
          const vistos = new Set(postos.filter(q => !q.obst && Math.abs(q.Y0 - y * q.s - meio) < vh * (q.lado === lado ? .8 : .3)).map(q => q.tipo));
          let tipo = cam.tipos[(k * 2 + lado * 3) % cam.tipos.length];
          for (let t = 0; t < cam.tipos.length && vistos.has(tipo); t++) tipo = cam.tipos[(k * 2 + lado * 3 + t + 1) % cam.tipos.length];
          const ok = colocar(cam, s, lado, `${modo}-enche-${lado}-${k}`, tipo,
            [0, -1, 1, -.5, .5, -1.5, 1.5, -2, 2].map(t => y * s + meio + t * folga), so, k + lado * 2 + 1);
          k++;
          if (!ok) break;
        }
      }
    }

    // as camadas, em ritmo regular com um pouco de sorte na altura. A camada que enche fecha os vãos logo depois
    // de posta, antes das outras: as de outra velocidade só ocupam o que sobrar (senão bloqueiam o preenchimento).
    for (const cam of CAMADAS[modo]) {
      const s = rm ? 1 : cam.s;
      const extensao = rolagem * s + vh;
      const passo = (vh + B * cam.k) / cam.n;
      for (const lado of cam.lados) {
        const r = aleatorio(hash(modo + cam.nome + lado));
        let L = (lado ? .5 : 0) * passo - B * .3, i = 0;
        while (L < extensao + B) {
          // sempre os mesmos sorteios por peça: a peça i não muda quando a página cresce
          const so = sortear(r);
          // não repete a peça de uma vizinha do mesmo lado que aparece junto na tela
          let tipo = cam.tipos[(i + lado * 3) % cam.tipos.length];
          const perto = new Set(postos.filter(q => q.lado === lado && !q.obst && Math.abs(q.Y0 / q.s - L / s) < vh * 1.4 / s).map(q => q.tipo));
          for (let t = 1; t < cam.tipos.length && perto.has(tipo); t++) tipo = cam.tipos[(i + lado * 3 + t) % cam.tipos.length];
          const chave = `${modo}-${cam.nome}-${cam.f || ''}-${lado}-${i}`;
          const Y0base = L + (so.jy - .5) * passo * .4;
          L += passo; i++;
          colocar(cam, s, lado, chave, tipo, [0, .2, -.2, .4, -.4].map(k => Y0base + k * passo), so, i + lado * 2);
        }
        if (cam.enche) encher(cam, lado);
      }
    }
    if (location.search.includes('depura')) window.__fundo = { postos, cobre, vaos, modo, m, B, vh, topoH };
    for (const [chave, n] of nos) if (!usados.has(chave)) { n.el.remove(); nos.delete(chave); }
    if (rm) {
      for (const it of itens) {
        it.el.style.transform = `translate3d(${it.x.toFixed(1)}px,${(it.Y0 - it.alto / 2).toFixed(1)}px,0)`;
        it.giro.style.transform = `rotate(${it.r0.toFixed(1)}deg)`;
      }
      return;
    }
    for (const it of itens) it.fora = false;
    desenhar(true);
  }

  /* ---------------- quadro a quadro (só enquanto algo se mexe) ---------------- */
  let raf = 0, t0 = 0, ultY = scrollY, vs = 0, quieto = 0, mx = 0, my = 0, amx = 0, amy = 0;
  const pedir = () => { if (!raf) raf = requestAnimationFrame(passo); };
  function desenhar(tudo) {
    const y = scrollY;
    let mola = false;
    for (const it of itens) {
      const ys = it.Y0 - y * it.s;
      const fora = ys < -it.alto * 1.6 || ys > vh + it.alto * 1.6;
      if (fora && it.fora && !tudo) continue;
      it.fora = fora;
      const tx = it.x - mx * it.mouse * .5, ty = ys - it.alto / 2 - my * it.mouse;
      it.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      // mola: borla balança pela velocidade; bordado tremula (inclina para trás) e volta
      const alvo = it.borla ? Math.max(-30, Math.min(30, vs * 1.1)) * it.dir : Math.max(-22, Math.min(22, vs * .55)) * it.tremor;
      it.angV = (it.angV + (alvo - it.ang) * (it.borla ? .035 : .05)) * (it.borla ? .93 : .86);
      it.ang += it.angV;
      if (Math.abs(it.angV) > .01 || Math.abs(alvo - it.ang) > .05) mola = true;
      it.giro.style.transform = it.borla
        ? `rotate(${it.ang.toFixed(2)}deg)`
        : `perspective(700px) rotateX(${it.ang.toFixed(2)}deg) rotate(${(it.r0 + (y - it.A) * it.gv).toFixed(2)}deg)`;
    }
    return mola;
  }
  function passo(t) {
    raf = 0;
    const dt = t0 ? Math.min(3, Math.max(.3, (t - t0) / 16.67)) : 1;
    t0 = t;
    const y = scrollY, v = (y - ultY) / dt;
    ultY = y;
    vs += (v - vs) * .22;
    mx += (amx - mx) * Math.min(1, .07 * dt); my += (amy - my) * Math.min(1, .07 * dt);
    const mola = desenhar(false);
    const ativo = mola || Math.abs(v) > .01 || Math.abs(vs) > .02 || Math.abs(amx - mx) > .002 || Math.abs(amy - my) > .002;
    if (ativo) { quieto = 0; pedir(); }
    else if (++quieto < 10) pedir();
    else t0 = 0;
  }

  montar();
  // a página cresce quando o cardápio e as fotos chegam: refaz as posições (as peças já criadas continuam)
  let espera = 0, largura = vw, corpo = document.body.offsetHeight;
  const remontar = () => { clearTimeout(espera); espera = setTimeout(montar, 120); };
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (Math.abs(h - corpo) > 2) { corpo = h; remontar(); }
  }).observe(document.body);
  addEventListener('resize', () => { if (d.clientWidth !== largura || (!mqCel?.matches && Math.abs(innerHeight - vh) > 60)) { largura = d.clientWidth; remontar(); } });
  mqCel?.addEventListener('change', remontar);
  if (rm) return;
  addEventListener('scroll', pedir, { passive: true });
  if (fina) addEventListener('pointermove', e => { amx = e.clientX / vw * 2 - 1; amy = e.clientY / vh * 2 - 1; pedir(); }, { passive: true });
}
