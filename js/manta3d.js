// manta3d.js · a manta andina das mesas, pendurada numa vara de madeira presa por um cordão a um prego.
// Tecido simulado (Verlet) com a textura real da manta, franja de fios, sombra suave na parede.
// O mouse é vento; a rolagem balança a vara (o resto do balanço vem da física).

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const lerp = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;

export async function iniciar(el, { mobile = false, rm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: mobile ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const cv = renderer.domElement;
  cv.setAttribute('aria-hidden', 'true');

  const cena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture;
  pmrem.dispose();

  // textura real da manta (trama recortada da foto das mesas)
  const tex = await new THREE.TextureLoader().loadAsync(new URL('../fotos/manta-trama.webp', import.meta.url).href);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const relevo = tex.clone();
  relevo.colorSpace = THREE.NoColorSpace;
  relevo.needsUpdate = true;

  // proporção do pano conforme o palco (retrato no desktop, paisagem no celular)
  let cw = el.clientWidth || 600, ch = el.clientHeight || 600;
  const k = clamp((cw / ch - .8) / .8, 0, 1);
  const W = lerp(1.5, 2.25, k), H = lerp(1.95, 1.3, k);
  const NX = mobile ? 24 : 32;
  const NY = Math.max(12, Math.round(NX * H / W));
  const sx = W / (NX - 1), sy = H / (NY - 1);
  const TA = 1024 / 678; // proporção do ladrilho da textura
  const RX = 1.15;
  tex.repeat.set(RX, H * TA * RX / W);
  relevo.repeat.copy(tex.repeat);

  // composição: prego no alto, cordão até as pontas da vara, pano, franja
  const FRANJA = .17, R_VARA = .03, Z_VARA = .1;
  const yVara = (H + FRANJA - .38) / 2;
  const prego = new THREE.Vector3(0, yVara + .38, .012);
  const zPino = Z_VARA + R_VARA * 1.05;
  const yPino = yVara - R_VARA * .35;

  // ---------- luzes ----------
  const sol = new THREE.DirectionalLight(0xfff1df, 2.7);
  sol.position.set(-2.1, 3.1, 3.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 10 });
  sol.shadow.bias = -.0004;
  sol.shadow.normalBias = .02;
  cena.add(sol);
  const preenche = new THREE.DirectionalLight(0xffe2c4, .55);
  preenche.position.set(2.5, .5, 2);
  cena.add(preenche);
  cena.add(new THREE.HemisphereLight(0xfff8ee, 0xb39674, .75));

  // parede: só recebe a sombra (o fundo é o creme da página)
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: 0x3b2414, opacity: .2 }));
  parede.receiveShadow = true;
  cena.add(parede);

  // ---------- vara, cordão e prego ----------
  const madeira = new THREE.MeshStandardMaterial({ color: 0x6e4428, roughness: .48, metalness: 0, envMapIntensity: .7 });
  const ponteira = new THREE.MeshStandardMaterial({ color: 0x48291a, roughness: .4, envMapIntensity: .7 });
  const conjunto = new THREE.Group(); // gira em torno do prego
  conjunto.position.copy(prego);
  cena.add(conjunto);
  const meiaVara = W / 2 + .1;
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(R_VARA, R_VARA, meiaVara * 2, 28), madeira);
  vara.rotation.z = Math.PI / 2;
  vara.position.set(0, yVara - prego.y, Z_VARA - prego.z);
  vara.castShadow = true;
  conjunto.add(vara);
  for (const lado of [-1, 1]) {
    const bola = new THREE.Mesh(new THREE.SphereGeometry(R_VARA * 1.55, 20, 14), ponteira);
    bola.position.set(lado * (meiaVara + R_VARA * .9), vara.position.y, vara.position.z);
    bola.castShadow = true;
    conjunto.add(bola);
    const ponta = new THREE.Vector3(lado * (meiaVara - .05), vara.position.y + R_VARA * .6, vara.position.z);
    const cordao = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), ponta), 1, .0055, 8),
      new THREE.MeshStandardMaterial({ color: 0x2e2018, roughness: .9 })
    );
    cordao.castShadow = true;
    conjunto.add(cordao);
  }
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(.016, 16, 10), new THREE.MeshStandardMaterial({ color: 0x8a8580, metalness: .7, roughness: .35 }));
  cabeca.position.copy(prego);
  cabeca.castShadow = true;
  cena.add(cabeca);

  // ---------- pano ----------
  const N = NX * NY;
  const P = new Float32Array(N * 3), Q = new Float32Array(N * 3);
  const pinoLocal = new Float32Array(NX * 3);
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const n = (j * NX + i) * 3;
      P[n] = -W / 2 + i * sx;
      P[n + 1] = yPino - j * sy;
      P[n + 2] = zPino;
    }
  }
  const FRANZE = .87, ONDA = .032, PASSO_ONDA = 5.2;
  const onda = i => ONDA * Math.sin(i / PASSO_ONDA * Math.PI * 2 + .6);
  for (let i = 0; i < NX; i++) {
    pinoLocal[i * 3] = P[i * 3] * FRANZE - prego.x;
    pinoLocal[i * 3 + 1] = yPino - prego.y;
    pinoLocal[i * 3 + 2] = zPino + onda(i) + ONDA - prego.z;
  }

  // restrições: estrutura, cisalhamento e dobra (rigidez menor)
  const ra = [], rb = [], rl = [], rk = [];
  const liga = (a, b, rig) => {
    const dx = P[b * 3] - P[a * 3], dy = P[b * 3 + 1] - P[a * 3 + 1], dz = P[b * 3 + 2] - P[a * 3 + 2];
    ra.push(a); rb.push(b); rl.push(Math.hypot(dx, dy, dz)); rk.push(rig);
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i;
    if (i < NX - 1) liga(n, n + 1, 1);
    if (j < NY - 1) liga(n, n + NX, 1);
    if (i < NX - 1 && j < NY - 1) { liga(n, n + NX + 1, .9); liga(n + 1, n + NX, .9); }
    if (i < NX - 2) liga(n, n + 2, .35);
    if (j < NY - 2) liga(n, n + 2 * NX, .35);
  }
  const A = Int32Array.from(ra), B = Int32Array.from(rb), L = Float32Array.from(rl), Kr = Float32Array.from(rk);
  const NR = A.length;
  // depois de medir o pano liso, começa já franzido (as pregas descem e se abrem com o peso)
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = (j * NX + i) * 3, f = j / (NY - 1);
    P[n] *= lerp(FRANZE, 1, f * .7);
    P[n + 2] = zPino + ONDA + onda(i) * Math.exp(-f * 1.6);
  }
  Q.set(P);

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(new Float32Array(P), 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  const uv = new Float32Array(N * 2);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i;
    uv[n * 2] = i / (NX - 1);
    uv[n * 2 + 1] = 1 - j / (NY - 1);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const matPano = mobile
    ? new THREE.MeshStandardMaterial({ map: tex, bumpMap: relevo, bumpScale: 1.4, roughness: .93, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .5 })
    : new THREE.MeshPhysicalMaterial({
      map: tex, bumpMap: relevo, bumpScale: 1.8, roughness: .92, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .5,
      sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xffe9d2).multiplyScalar(.4),
    });
  const pano = new THREE.Mesh(geo, matPano);
  pano.castShadow = true;
  pano.receiveShadow = true;
  pano.frustumCulled = false;
  cena.add(pano);

  // ---------- franja: um fio por ponto da barra, na cor da listra ----------
  const SEG = 4, NF = NX, LSEG = FRANJA / SEG;
  const F = new Float32Array(NF * (SEG + 1) * 3), FQ = new Float32Array(F.length);
  const fBase = (NY - 1) * NX;
  for (let s = 0; s < NF; s++) for (let k2 = 0; k2 <= SEG; k2++) {
    const n = (s * (SEG + 1) + k2) * 3, b = (fBase + s) * 3;
    F[n] = P[b]; F[n + 1] = P[b + 1] - k2 * LSEG; F[n + 2] = P[b + 2];
  }
  FQ.set(F);
  const geoF = new THREE.BufferGeometry();
  const fPos = new Float32Array(NF * (SEG + 1) * 2 * 3);
  const fUv = new Float32Array(NF * (SEG + 1) * 2 * 2);
  const fIdx = [];
  for (let s = 0; s < NF; s++) {
    for (let k2 = 0; k2 <= SEG; k2++) {
      const v = (s * (SEG + 1) + k2) * 2;
      fUv[v * 2] = fUv[(v + 1) * 2] = s / (NX - 1);
      fUv[v * 2 + 1] = fUv[(v + 1) * 2 + 1] = .006;
      if (k2 < SEG) { const a = v, b = v + 1, c = v + 2, d = v + 3; fIdx.push(a, c, b, b, c, d); }
    }
  }
  const fPosAttr = new THREE.BufferAttribute(fPos, 3);
  fPosAttr.setUsage(THREE.DynamicDrawUsage);
  geoF.setAttribute('position', fPosAttr);
  geoF.setAttribute('uv', new THREE.BufferAttribute(fUv, 2));
  geoF.setIndex(fIdx);
  const franja = new THREE.Mesh(geoF, new THREE.MeshStandardMaterial({ map: tex, roughness: .96, side: THREE.DoubleSide, envMapIntensity: .4 }));
  franja.castShadow = true;
  franja.frustumCulled = false;
  cena.add(franja);
  const MEIA = sx * .24;

  // ---------- câmera (lente longa, um pouco à direita e acima) ----------
  const camera = new THREE.PerspectiveCamera(24, cw / ch, .1, 50);
  const alvo = new THREE.Vector3(0, 0, .12);
  // O canvas é maior que o palco (folga embaixo e à direita, para onde a sombra cai) e some num degradê,
  // então a sombra nunca termina numa linha reta. A câmera continua enquadrando o palco: setViewOffset
  // só estende o campo de visão para a folga, e a manta fica do mesmo tamanho e no mesmo lugar.
  const FOLGA = { e: .07, d: .12, c: .05, b: mobile ? .16 : .26 };
  Object.assign(cv.style, {
    position: 'absolute', display: 'block', pointerEvents: 'none',
    left: `${-FOLGA.e * 100}%`, top: `${-FOLGA.c * 100}%`,
    width: `${(1 + FOLGA.e + FOLGA.d) * 100}%`, height: `${(1 + FOLGA.c + FOLGA.b) * 100}%`,
  });
  {
    const tx = 1 + FOLGA.e + FOLGA.d, ty = 1 + FOLGA.c + FOLGA.b, f = n => `${(n * 100).toFixed(2)}%`;
    const baixo = (1 + FOLGA.c) / ty; // borda de baixo do palco, onde a franja termina
    const m = `linear-gradient(to bottom,#000 0,#000 ${f(baixo - .01)},transparent 99%),` +
      `linear-gradient(to right,transparent 0,#000 ${f(FOLGA.e / tx)},#000 ${f((1 + FOLGA.e) / tx)},transparent 100%)`;
    Object.assign(cv.style, { webkitMaskImage: m, maskImage: m, webkitMaskComposite: 'source-in', maskComposite: 'intersect' });
  }
  function enquadrar() {
    cw = el.clientWidth || cw; ch = el.clientHeight || ch;
    const tw = cw * (1 + FOLGA.e + FOLGA.d), th = ch * (1 + FOLGA.c + FOLGA.b);
    renderer.setSize(Math.round(tw), Math.round(th), false);
    const alto = (H + FRANJA + .38) * 1.1 + .1, largo = (W + .32) * 1.12 + .12;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(alto / 2 / t, largo / 2 / (t * (cw / ch)));
    camera.position.set(.32, .14, dist + .12);
    camera.lookAt(alvo);
    camera.setViewOffset(cw, ch, -FOLGA.e * cw, -FOLGA.c * ch, tw, th); // também acerta aspect e projeção
  }
  enquadrar();
  el.appendChild(cv);

  // ---------- física ----------
  const DT = 1 / 60, G = -9.8, AMORT = .984, ITER = mobile ? 9 : 13;
  let tempo = Math.random() * 10;
  let theta = 0, omega = 0, velRolagem = 0;
  const rajada = new THREE.Vector2();
  const ventoCalmo = rm;
  const nrm = geo.attributes.normal;

  function pinos() {
    const c = Math.cos(theta), s = Math.sin(theta);
    for (let i = 0; i < NX; i++) {
      const lx = pinoLocal[i * 3], ly = pinoLocal[i * 3 + 1], lz = pinoLocal[i * 3 + 2];
      const n = i * 3;
      P[n] = prego.x + lx * c - ly * s;
      P[n + 1] = prego.y + lx * s + ly * c;
      P[n + 2] = prego.z + lz;
    }
  }

  function passo() {
    tempo += DT;
    // pêndulo da vara: mola + amortecimento + empurrão da rolagem
    const w2 = 6.5;
    omega += (-w2 * theta - 1.6 * omega + clamp(velRolagem, -60, 60) * .006) * DT;
    theta = clamp(theta + omega * DT, -.09, .09);
    velRolagem *= .9;
    rajada.multiplyScalar(.95);

    // vento: brisa constante para fora da parede + rajada do mouse
    const wx = ventoCalmo ? .08 : .22 * Math.sin(tempo * .63) + .12 * Math.sin(tempo * 1.71 + 1) + rajada.x * 2.4;
    const wy = ventoCalmo ? 0 : rajada.y * .8;
    const wz = ventoCalmo ? .45 : .5 + .32 * Math.sin(tempo * .83 + 2) + .18 * Math.sin(tempo * 2.3) + rajada.length() * 2.2;
    const KA = 3.4, KD = .35;
    const dt2 = DT * DT;

    for (let i = NX; i < N; i++) {
      const n = i * 3;
      const nx = nrm.array[n], ny = nrm.array[n + 1], nz = nrm.array[n + 2];
      const dn = nx * wx + ny * wy + nz * wz;
      const ax = nx * dn * KA + wx * KD;
      const ay = ny * dn * KA + wy * KD + G;
      const az = nz * dn * KA + wz * KD;
      const px = P[n], py = P[n + 1], pz = P[n + 2];
      P[n] = px + (px - Q[n]) * AMORT + ax * dt2;
      P[n + 1] = py + (py - Q[n + 1]) * AMORT + ay * dt2;
      P[n + 2] = pz + (pz - Q[n + 2]) * AMORT + az * dt2;
      Q[n] = px; Q[n + 1] = py; Q[n + 2] = pz;
    }
    pinos();
    for (let it = 0; it < ITER; it++) {
      for (let r = 0; r < NR; r++) {
        const a = A[r] * 3, b = B[r] * 3;
        const dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const corr = (len - L[r]) / len * .5 * Kr[r];
        const fa = A[r] < NX ? 0 : 1, fb = B[r] < NX ? 0 : 1;
        const wa = fa && fb ? 1 : 2;
        if (fa) { P[a] += dx * corr * wa; P[a + 1] += dy * corr * wa; P[a + 2] += dz * corr * wa; }
        if (fb) { P[b] -= dx * corr * wa; P[b + 1] -= dy * corr * wa; P[b + 2] -= dz * corr * wa; }
      }
    }
    for (let i = NX; i < N; i++) { const z = i * 3 + 2; if (P[z] < .02) P[z] = .02; }

    // franja: corrente de 4 elos presa à barra
    for (let s = 0; s < NF; s++) {
      const b = (fBase + s) * 3, o = s * (SEG + 1) * 3;
      F[o] = P[b]; F[o + 1] = P[b + 1] - .004; F[o + 2] = P[b + 2];
      for (let k2 = 1; k2 <= SEG; k2++) {
        const n = o + k2 * 3;
        const px = F[n], py = F[n + 1], pz = F[n + 2];
        F[n] = px + (px - FQ[n]) * .97 + wx * .3 * dt2;
        F[n + 1] = py + (py - FQ[n + 1]) * .97 + G * dt2;
        F[n + 2] = pz + (pz - FQ[n + 2]) * .97 + wz * .25 * dt2;
        FQ[n] = px; FQ[n + 1] = py; FQ[n + 2] = pz;
      }
      for (let it = 0; it < 3; it++) {
        for (let k2 = 1; k2 <= SEG; k2++) {
          const a = o + (k2 - 1) * 3, n = o + k2 * 3;
          const dx = F[n] - F[a], dy = F[n + 1] - F[a + 1], dz = F[n + 2] - F[a + 2];
          const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          const c = (len - LSEG) / len;
          if (k2 === 1) { F[n] -= dx * c; F[n + 1] -= dy * c; F[n + 2] -= dz * c; }
          else {
            F[a] += dx * c * .5; F[a + 1] += dy * c * .5; F[a + 2] += dz * c * .5;
            F[n] -= dx * c * .5; F[n + 1] -= dy * c * .5; F[n + 2] -= dz * c * .5;
          }
        }
      }
      for (let k2 = 1; k2 <= SEG; k2++) { const z = o + k2 * 3 + 2; if (F[z] < .02) F[z] = .02; }
    }
  }

  function atualizar() {
    posAttr.array.set(P);
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    for (let s = 0; s < NF; s++) for (let k2 = 0; k2 <= SEG; k2++) {
      const n = (s * (SEG + 1) + k2) * 3, v = (s * (SEG + 1) + k2) * 2 * 3;
      const hw = MEIA * (1 - .4 * k2 / SEG);
      fPos[v] = F[n] - hw; fPos[v + 1] = F[n + 1]; fPos[v + 2] = F[n + 2];
      fPos[v + 3] = F[n] + hw; fPos[v + 4] = F[n + 1]; fPos[v + 5] = F[n + 2];
    }
    fPosAttr.needsUpdate = true;
    geoF.computeVertexNormals();
  }

  // assenta o pano antes do primeiro quadro
  for (let i = 0; i < (rm ? 360 : 200); i++) { passo(); if (i % 4 === 0) { atualizar(); } }
  atualizar();
  renderer.render(cena, camera);

  // ---------- laço ----------
  let ligado = false, visivel = true, raf = 0, ult = 0, acc = 0;
  function laco(now) {
    raf = requestAnimationFrame(laco);
    const dt = Math.min(.05, (now - ult) / 1000 || DT);
    ult = now;
    acc += dt;
    let n = 0;
    while (acc >= DT && n < 3) { passo(); acc -= DT; n++; }
    if (n === 3) acc = 0;
    if (n) { atualizar(); renderer.render(cena, camera); }
  }
  function rodar() {
    if (rm || raf || !ligado || !visivel || document.hidden) return;
    ult = performance.now();
    raf = requestAnimationFrame(laco);
  }
  function parar() { cancelAnimationFrame(raf); raf = 0; }

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; visivel ? rodar() : parar(); }).observe(el);
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : rodar()));
  new ResizeObserver(() => {
    if (!el.clientWidth || !el.clientHeight) return;
    enquadrar();
    if (!raf) renderer.render(cena, camera);
  }).observe(el);

  // mouse = vento (só com mouse de verdade)
  if (!rm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const zona = el.closest('section') || el;
    let mx = null, my = null;
    zona.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (mx !== null) {
        rajada.x = clamp(rajada.x + (x - mx) * 2.2, -1.2, 1.2);
        rajada.y = clamp(rajada.y - (y - my) * 1.6, -1, 1);
      }
      mx = x; my = y;
    });
    zona.addEventListener('pointerleave', () => { mx = my = null; });
  }

  return {
    ligar() { ligado = true; rodar(); },
    desligar() { ligado = false; parar(); },
    setVel(v) { if (!rm) velRolagem = v; },
  };
}
