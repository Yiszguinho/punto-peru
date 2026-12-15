// Punto Perú · conceito "La Manta"
import { fotos } from './fotos.js?v=18';
import { fundo } from './fundo.js?v=22';

const d = document.documentElement;
const rm = d.classList.contains('rm');
const fina = matchMedia('(hover:hover) and (pointer:fine)').matches;
const mqCel = matchMedia('(max-width: 900px)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const temGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- WhatsApp: toda chamada leva uma mensagem pronta ---------------- */
const WA = '5511996500479';
const MSG = {
  reservar: () => 'Olá! Vim pelo site do Punto Perú e quero reservar uma mesa. Somos __ pessoas, para o dia __, às __.',
  duvida: () => 'Olá! Vim pelo site do Punto Perú e tenho uma dúvida.',
  valores: c => `Olá! Vim pelo site do Punto Perú e queria saber os valores da parte de ${c} do cardápio.`,
  prato: p => `Olá! Vim pelo site do Punto Perú e quero pedir: ${p}. Pode me passar o valor?`,
};
function ligarZap(a) {
  const k = a.dataset.zap, f = MSG[k];
  if (!f) return;
  const t = k === 'valores' ? f(a.dataset.cap || 'pratos') : k === 'prato' ? f(a.dataset.prato) : f();
  a.href = `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
}

/* ---------------- horário ao vivo (fuso de São Paulo, com feriados) ---------------- */
const FERIADOS = new Set([
  '2026-01-01', '2026-01-25', '2026-04-03', '2026-04-21', '2026-05-01', '2026-06-04', '2026-07-09', '2026-09-07', '2026-10-12', '2026-11-02', '2026-11-15', '2026-11-20', '2026-12-25',
  '2027-01-01', '2027-01-25', '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27', '2027-07-09', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25',
]);
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
function agoraSP() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const g = t => partes.find(p => p.type === t).value;
  const h = +g('hour') % 24;
  return { dia: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')], h, m: +g('minute'), data: `${g('year')}-${g('month')}-${g('day')}` };
}
const somaDia = (iso, k) => { const [y, m, dd] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd + k)).toISOString().slice(0, 10); };
function horasDe(dia, iso) {
  if (dia === 1 || dia === 2) return null; // segunda e terça: fechado (mesmo em feriado)
  if (dia === 0 || FERIADOS.has(iso)) return [12, 17];
  return [11, 22];
}
function status() {
  const a = agoraSP(), min = a.h * 60 + a.m, hoje = horasDe(a.dia, a.data);
  let txt = '', aberto = false;
  if (hoje && min >= hoje[0] * 60 && min < hoje[1] * 60) { aberto = true; txt = `Aberto agora · até ${hoje[1]}h`; }
  else if (hoje && min < hoje[0] * 60) txt = `Abre hoje às ${hoje[0]}h`;
  else {
    for (let k = 1; k <= 7; k++) {
      const dia = (a.dia + k) % 7, hs = horasDe(dia, somaDia(a.data, k));
      if (hs) { txt = `Fechado agora · abre ${k === 1 ? 'amanhã' : DIAS[dia]} às ${hs[0]}h`; break; }
    }
  }
  $$('[data-status]').forEach(el => { el.textContent = txt; el.dataset.aberto = aberto ? '1' : '0'; });
  const feriado = FERIADOS.has(a.data) && a.dia !== 1 && a.dia !== 2;
  $$('tr[data-dias]').forEach(tr => {
    const dias = tr.dataset.dias.split(',').map(Number);
    const e = feriado ? dias.includes(0) : dias.includes(a.dia);
    tr.classList.toggle('is-hoje', e);
    e ? tr.setAttribute('aria-current', 'date') : tr.removeAttribute('aria-current');
  });
}

/* ---------------- conteúdo (mini-CMS em JSON) ---------------- */
const json = u => fetch(u, { cache: 'no-cache' }).then(r => r.json()).catch(() => null);
const CLARO = new Set(['ocre', 'rosa']); // listras claras pedem texto escuro

function montarPratos(itens) {
  const g = $('[data-pratos]');
  if (!g) return;
  g.innerHTML = itens.map(p => `
    <article class="prato">
      <figure class="foto" data-foto="${esc(p.foto)}" data-foco="${esc(p.foco || '50 50')}">
        <div class="foto_quadro"><img src="${esc(p.foto)}" alt="${esc(p.nome)}" width="1200" height="1500" loading="lazy" decoding="async"></div>
        ${p.selo ? `<span class="etiqueta" lang="es">${esc(p.selo)}</span>` : ''}
      </figure>
      <h3>${esc(p.nome)}</h3>
      <p class="prato_sobre">${esc(p.sobre)}</p>
      ${p.fala ? `<blockquote><p>${esc(p.fala)}</p><cite>${esc(p.autor)}, no Google</cite></blockquote>` : ''}
      <a class="prato_pedir" data-zap="prato" data-prato="${esc(p.nome)}" href="https://wa.me/${WA}" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-zap"/></svg>Pedir pelo WhatsApp</a>
    </article>`).join('');
}

function montarCardapio(caps) {
  const abas = $('[data-abas]'), listas = $('[data-listas]'), corpo = $('[data-corpo]'), fig = $('[data-foto-troca]'), et = $('[data-cap-etiqueta]');
  if (!abas || !listas) return;
  abas.innerHTML = caps.map((c, i) => `<button class="aba${CLARO.has(c.cor) ? ' is-claro' : ''}" type="button" role="tab" id="aba-${c.id}" aria-controls="painel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" style="--c:var(--fio-${c.cor})">${esc(c.nome)}</button>`).join('');
  listas.innerHTML = caps.map((c, i) => `
    <div class="cardapio_lista${i === 0 ? ' is-ativa' : ''}" role="tabpanel" id="painel-${c.id}" aria-labelledby="aba-${c.id}" tabindex="0" style="--c:var(--fio-${c.cor})"${i === 0 ? '' : ' inert'}>
      <h3>${esc(c.nome)}</h3>
      <p class="cardapio_intro">${esc(c.intro)}</p>
      <ul${c.itens.length <= 6 ? ' class="is-curta"' : ''}>${c.itens.map(it => `<li${it.destaque ? ' class="is-destaque"' : ''}><b>${esc(it.nome)}</b>${it.nota ? (it.destaque ? `<em lang="es">${esc(it.nota)}</em>` : `<span>${esc(it.nota)}</span>`) : ''}</li>`).join('')}</ul>
      <a class="button is-zap" data-zap="valores" data-cap="${esc(c.nome)}" href="https://wa.me/${WA}" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-zap"/></svg><span class="rola-txt">Pedir os valores no WhatsApp</span></a>
    </div>`).join('');
  const bts = $$('.aba', abas), paineis = $$('.cardapio_lista', listas);
  let atual = 0;
  function escolher(i, focar) {
    const c = caps[i];
    bts.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    paineis.forEach((p, k) => { p.classList.toggle('is-ativa', k === i); p.inert = k !== i; });
    if (focar) bts[i].focus();
    corpo.style.setProperty('--c', `var(--fio-${c.cor})`);
    if (c.foto) {
      et.hidden = true;
      fotos.trocar(fig, c.foto, c.foco || '50 50', c.alt || `Prato da parte de ${c.nome} do cardápio`, rm);
    } else {
      et.innerHTML = `<span lang="es">${esc(c.nome)}</span><small>${c.itens.length} pratos nesta parte do cardápio</small>`;
      et.hidden = false;
      fotos.trocar(fig, 'fotos/manta-trama.webp', '50 50', '', rm);
    }
    atual = i;
  }
  abas.addEventListener('click', e => { const b = e.target.closest('.aba'); if (b) escolher(bts.indexOf(b)); });
  abas.addEventListener('keydown', e => {
    const i = bts.indexOf(document.activeElement);
    if (i < 0) return;
    const mapa = { ArrowRight: (i + 1) % bts.length, ArrowLeft: (i - 1 + bts.length) % bts.length, Home: 0, End: bts.length - 1 };
    if (e.key in mapa) { e.preventDefault(); escolher(mapa[e.key], true); }
  });
  escolher(atual);
}

function montarAvaliacoes(itens) {
  const g = $('[data-avaliacoes]');
  if (!g) return;
  g.innerHTML = itens.map(a => `<figure class="fala"><blockquote><p>${esc(a.fala)}</p></blockquote><figcaption>${esc(a.autor)} · no Google</figcaption></figure>`).join('');
}

/* ---------------- botões com letras que rolam (só com mouse) ---------------- */
function montarRola() {
  if (!fina || rm || !temGsap) return;
  $$('.rola-txt').forEach(s => {
    if (s.dataset.rola) return;
    s.dataset.rola = '1';
    const txt = s.textContent.trim();
    const letras = [...txt].map(c => `<span>${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    s.innerHTML = `<span class="sr">${esc(txt)}</span><span class="rola" aria-hidden="true"><span class="cima">${letras}</span><span class="baixo">${letras}</span></span>`;
    const cima = $$('.cima > span', s), baixo = $$('.baixo > span', s);
    gsap.set(baixo, { yPercent: 115 });
    const tl = gsap.timeline({ paused: true })
      .to(cima, { yPercent: -115, stagger: .014, duration: .4, ease: 'power3.inOut' }, 0)
      .to(baixo, { yPercent: 0, stagger: .014, duration: .4, ease: 'power3.inOut' }, 0);
    const bt = s.closest('a,button');
    bt.addEventListener('mouseenter', () => tl.play());
    bt.addEventListener('mouseleave', () => tl.reverse());
  });
}

/* ---------------- rolagem suave e âncoras ---------------- */
let lenis = null;
let manta3d = null;
if (temGsap) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ overwrite: 'auto' });
}
if (temGsap && fina && !rm && window.Lenis) {
  lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.addEventListener('refresh', () => lenis.resize());
}
const topo = $('.topo');
function irPara(alvo) {
  const off = -(topo.offsetHeight + 20);
  if (alvo.id === 'inicio') { lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' }); return; }
  if (lenis) lenis.scrollTo(alvo, { offset: off });
  else scrollTo({ top: alvo.getBoundingClientRect().top + scrollY + off, behavior: rm ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const alvo = id.length > 1 && document.getElementById(id.slice(1));
  if (!alvo) return;
  e.preventDefault();
  fecharMenu(false);
  irPara(alvo);
  if (alvo.tagName === 'MAIN') { alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); }
});

/* ---------------- menu do celular ---------------- */
const btMenu = $('.topo_menu'), menu = $('#menu-celular');
function abrirMenu() {
  menu.hidden = false;
  btMenu.setAttribute('aria-expanded', 'true');
  btMenu.querySelector('.sr').textContent = 'Fechar menu';
  d.classList.add('menu-aberto');
  lenis?.stop();
  if (temGsap && !rm) gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .55, ease: 'expo.out' });
  menu.querySelector('a').focus();
}
function fecharMenu(focar = true) {
  if (!menu || menu.hidden) return;
  btMenu.setAttribute('aria-expanded', 'false');
  btMenu.querySelector('.sr').textContent = 'Abrir menu';
  const fim = () => { menu.hidden = true; d.classList.remove('menu-aberto'); lenis?.start(); };
  if (temGsap && !rm) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .32, ease: 'power2.in', onComplete: fim });
  else fim();
  if (focar) btMenu.focus();
}
btMenu?.addEventListener('click', () => (menu.hidden ? abrirMenu() : fecharMenu()));
document.addEventListener('keydown', e => {
  if (!menu || menu.hidden) return;
  if (e.key === 'Escape') { fecharMenu(); return; }
  if (e.key !== 'Tab') return;
  const foc = [btMenu, ...$$('a', menu)];
  const i = foc.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); foc[foc.length - 1].focus(); }
  else if (!e.shiftKey && i === foc.length - 1) { e.preventDefault(); foc[0].focus(); }
});
mqCel.addEventListener('change', e => { if (!e.matches) fecharMenu(false); });

/* ---------------- topo, progresso, botão fixo, link ativo ---------------- */
const barra = $('.progresso span');
let ultY = scrollY;
function aoRolar() {
  const max = d.scrollHeight - innerHeight;
  barra.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  topo.classList.toggle('is-rolado', scrollY > 8);
  if (!lenis) { manta3d?.setVel(scrollY - ultY); ultY = scrollY; }
}
addEventListener('scroll', aoRolar, { passive: true });
addEventListener('resize', aoRolar);
aoRolar();
const zapFixo = $('.zap-fixo');
new IntersectionObserver(([e]) => zapFixo.classList.toggle('is-visivel', !e.isIntersecting)).observe($('#inicio'));
const links = $$('.topo_nav a');
const linkObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.classList.toggle('is-ativo', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => linkObs.observe(s));

/* ---------------- manta 3D do topo ---------------- */
const mantaPronta = (async () => {
  const el = $('.hero_manta');
  if (!el) return;
  try {
    const m = await import('./manta3d.js?v=11');
    manta3d = await m.iniciar(el, { mobile: !fina || mqCel.matches, rm });
    el.classList.add('is-3d');
    if (lenis) lenis.on('scroll', e => manta3d.setVel(e.velocity));
  } catch (e) {
    console.warn('manta 3D indisponível, fica a foto', e);
  }
})();

/* ---------------- fotos: hover com profundidade (só mouse) ----------------
   A foto inclina na direção do mouse, sobe, ganha contorno de fio e o pesponto por dentro (CSS em .foto.is-perto). */
function profundidade() {
  if (!fina) return;
  let geracao = 0; // sobe a cada rolagem: a caixa medida antes deixa de valer
  addEventListener('scroll', () => { geracao++; }, { passive: true });
  $$('.foto').forEach(fig => {
    if (fig.dataset.prof) return;
    fig.dataset.prof = '1';
    let caixa = null, medida = -1, raf = 0, x = 0, y = 0;
    // caixa de layout (offset*, que ignora transform): o próprio giro não mexe na conta
    const medir = () => {
      const pai = fig.offsetParent, r = pai ? pai.getBoundingClientRect() : { left: 0, top: 0 };
      const l = r.left + (pai ? pai.clientLeft : 0) + fig.offsetLeft, t = r.top + (pai ? pai.clientTop : 0) + fig.offsetTop;
      caixa = { left: l, top: t, width: fig.offsetWidth || 1, height: fig.offsetHeight || 1 };
      medida = geracao;
    };
    fig.addEventListener('pointerenter', () => { medir(); fig.classList.add('is-perto'); });
    fig.addEventListener('pointermove', e => {
      if (!caixa || medida !== geracao) medir();
      x = Math.max(-1, Math.min(1, ((e.clientX - caixa.left) / caixa.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - caixa.top) / caixa.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        fig.style.setProperty('--rx', x.toFixed(3));
        fig.style.setProperty('--ry', y.toFixed(3));
      });
    });
    fig.addEventListener('pointerleave', () => {
      fig.classList.remove('is-perto');
      fig.style.setProperty('--rx', 0); fig.style.setProperty('--ry', 0);
      caixa = null;
    });
  });
}

/* ---------------- cenas de rolagem (rodada 6) ----------------
   A fita: o galão entre as seções se costura do centro para as pontas quando chega, e a manta dele corre com a rolagem
   (uma fita para cada lado), como pano puxado no tear. Fotos: a imagem anda dentro da moldura; o mosaico da casa
   em velocidades diferentes; a polaroide da fachada endireita. Topo: ao sair, o texto sobe mais rápido que a manta (que não desce: a franja dela invadiria os pratos).
   Pratos: chegam à mesa, deitando um depois do outro. Nada muda de tamanho; movimento reduzido não entra aqui. */
function cenas() {
  if (!temGsap || rm) return;
  const rolar = (trigger, extra = {}) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true, ...extra });

  $$('.faixa').forEach((f, i) => {
    gsap.fromTo(f, { '--corre': '0px' }, { '--corre': (i % 2 ? -1 : 1) * 240 + 'px', ease: 'none', scrollTrigger: rolar(f) });
    if (f.classList.contains('is-colada')) return;
    gsap.fromTo(f, { clipPath: 'inset(-30px 50% -30px 50%)' }, {
      clipPath: 'inset(-30px -40px -30px -40px)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath',
      scrollTrigger: { trigger: f, start: 'top 94%', once: true },
    });
  });

  $$('.foto').forEach(fig => {
    if (fig.closest('.hero_palco')) return;
    fig.dataset.paralaxe = '';
    gsap.fromTo(fig, { '--py': '-5%' }, { '--py': '5%', ease: 'none', scrollTrigger: rolar(fig) });
  });

  const casa = $('.casa_fotos');
  if (casa) $$('.casa_foto', casa).forEach((f, i) => {
    const a = [46, -30, -14][i] ?? 0;
    gsap.fromTo(f, { '--cy': a + 'px' }, { '--cy': -a + 'px', ease: 'none', scrollTrigger: rolar(casa) });
  });

  const fachada = $('.chegar_fachada');
  if (fachada) gsap.fromTo(fachada, { '--gira': '11deg' }, { '--gira': '3deg', ease: 'none', scrollTrigger: rolar(fachada, { end: 'center 55%' }) });

  const hero = $('.section_hero');
  if (hero) gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero_texto', { yPercent: -12, ease: 'none' }, 0)
    .to('.hero_manta', { yPercent: -3, ease: 'none' }, 0);

  const grade = $('.pratos_grade');
  if (grade && grade.children.length) gsap.from(grade.children, {
    y: 56, rotateX: 24, transformPerspective: 900, transformOrigin: '50% 100%', opacity: 0,
    duration: 1, ease: 'expo.out', stagger: .08, clearProps: 'transform,opacity',
    scrollTrigger: { trigger: grade, start: 'top 84%', once: true },
  });
}

/* ---------------- títulos com máscara de linhas ---------------- */
function titulos() {
  if (!temGsap || rm) return;
  $$('[data-split]').forEach(el => {
    if (el.classList.contains('hero_titulo')) return;
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: self => gsap.from(self.lines, { yPercent: 115, duration: 1.05, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  });
  gsap.from('.fala', { y: 22, opacity: 0, duration: .8, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.avaliacoes_grade', start: 'top 85%', once: true } });
}
let heroFeito = false;
function heroEntrada() {
  if (heroFeito) return;
  heroFeito = true;
  const h1 = $('.hero_titulo');
  if (temGsap && !rm) {
    SplitText.create(h1, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: self => gsap.from(self.lines, { yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: .1 }),
    });
  }
  d.classList.remove('pre-hero');
  mantaPronta.then(() => manta3d?.ligar());
}

/* ---------------- abertura: a manta dobrada se abre em três tempos e vira a faixa do topo ---------------- */
const carregarImg = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src; });
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const suave = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

function engolirClique() {
  const f = e => { e.preventDefault(); e.stopPropagation(); };
  addEventListener('click', f, true);
  setTimeout(() => removeEventListener('click', f, true), 700);
}
function terminarAbertura() {
  d.classList.remove('abrindo');
  try { sessionStorage.setItem('pp-abertura', '1'); } catch (e) { /* navegação privada */ }
  lenis?.start();
  heroEntrada();
}
async function abertura() {
  const ab = $('.abertura');
  if (!d.classList.contains('abrindo') || !ab) { heroEntrada(); return; }
  window.__introOK = true;
  // quem vê a abertura começa no topo (o navegador às vezes restaura a rolagem do recarregamento)
  const aoTopo = () => { scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true }); };
  aoTopo();
  lenis?.stop();
  const seguranca = setTimeout(terminarAbertura, 5000);
  const manta = $('.abertura_manta', ab), esq = $('.is-esq', ab), dir = $('.is-dir', ab), logo = $('.abertura_meio img', ab);
  const tarefas = [
    document.fonts.ready,
    logo.decode().catch(() => {}),
    carregarImg('fotos/ceviche-milho.webp'),
    carregarImg('fotos/manta-desenho.svg'),
    Promise.race([mantaPronta, espera(2600)]),
  ];
  let feitas = 0, alvo = 0, p = 0, pulou = false;
  tarefas.forEach(t => Promise.resolve(t).catch(() => {}).finally(() => { feitas++; alvo = feitas / tarefas.length; }));
  const pular = () => { if (pulou) return; pulou = true; alvo = 1; engolirClique(); };
  const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  evs.forEach(ev => addEventListener(ev, pular, { passive: true }));
  const t0 = performance.now();
  const teto = setTimeout(() => { alvo = 1; }, 3200);
  // três tempos: dobrada com a logo (pausa curta), aba esquerda, aba direita.
  // O progresso real (carga) segura a abertura; o relógio impede que ela passe correndo quando tudo já está em cache.
  let carga = 0;
  await new Promise(ok => {
    const tick = () => {
      if (pulou) p = Math.min(1, p + .09);
      else {
        carga += (alvo - carga) * .15;
        if (alvo - carga < .002) carga = alvo;
        const relogio = Math.min(1, Math.max(0, (performance.now() - t0 - 180) / 780));
        p = Math.min(carga, relogio);
      }
      const a = suave(Math.min(1, Math.max(0, p * 2))), b = suave(Math.min(1, Math.max(0, p * 2 - 1)));
      esq.style.transform = `translateZ(-1px) rotateY(${-180 * (1 - a)}deg)`;
      dir.style.transform = `translateZ(-1px) rotateY(${180 * (1 - b)}deg)`;
      // a aba escurece quando fica de lado para a luz (perpendicular = mais escura)
      esq.style.setProperty('--sombra', (Math.sin(Math.PI * (1 - a)) * .5).toFixed(3));
      dir.style.setProperty('--sombra', (Math.sin(Math.PI * (1 - b)) * .5).toFixed(3));
      if (p >= 1) { ok(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  clearTimeout(teto);
  evs.forEach(ev => removeEventListener(ev, pular));

  // saída: a logo some, a manta deita e encolhe até virar a faixa do topo
  aoTopo();
  const r1 = manta.getBoundingClientRect(), r2 = $('.topo_franja').getBoundingClientRect();
  if (temGsap) {
    await new Promise(ok => {
      gsap.timeline({ onComplete: ok })
        .to(logo, { opacity: 0, scale: .92, duration: .22, ease: 'power2.in' }, 0)
        .set(manta, { transformOrigin: '0 0' }, 0)
        .to(manta, { x: r2.left - r1.left, y: r2.top - r1.top, scaleX: r2.width / r1.width, scaleY: r2.height / r1.height, duration: pulou ? .45 : .62, ease: 'expo.inOut' }, .1)
        .to(ab, { backgroundColor: 'rgba(246,239,223,0)', duration: .42, ease: 'power1.out' }, .28)
        .add(heroEntrada, .34);
    });
  }
  clearTimeout(seguranca);
  terminarAbertura();
}

/* ---------------- início ---------------- */
(async function main() {
  $$('[data-zap]').forEach(ligarZap);
  status();
  setInterval(status, 60000);
  try { fundo({ rm, fina, mqCel }); } catch (e) { console.warn('fundo indisponível', e); }
  $$('.foto').forEach(f => fotos.adicionar(f));
  abertura().catch(e => { console.warn(e); terminarAbertura(); });
  window.__animOK = true;

  const [pratos, cardapio, aval] = await Promise.all(['conteudo/pratos.json', 'conteudo/cardapio.json', 'conteudo/avaliacoes.json'].map(json));
  if (pratos) montarPratos(pratos.itens);
  if (cardapio) montarCardapio(cardapio.capitulos);
  if (aval) montarAvaliacoes(aval.itens);
  $$('[data-zap]').forEach(ligarZap);
  $$('.foto').forEach(f => fotos.adicionar(f));
  montarRola();
  profundidade();
  await document.fonts.ready;
  titulos();
  cenas();
  if (temGsap) {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  }
})();
