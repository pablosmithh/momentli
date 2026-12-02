/* KIT de site 3D interativo do JARVIS — sem build: <script> local, funciona em file:// e em qualquer hospedagem.
   Cena 3D guiada pela rolagem (câmera, giro, peças que se separam, cor, luz), mouse que mexe na luz, arrastar para girar, texto revelado,
   ímã, inclinação, contador, antes/depois, sequência de imagens, trilho horizontal.
   RECEITAS-ASSINATURA: data-estados (mesma cena em 2 estados), data-voo (voo de câmera pela rolagem), data-viajante (objeto que viaja pela página). Leve no celular, pausa fora da tela e respeita movimento reduzido. */
(function () {
  const R = matchMedia("(prefers-reduced-motion: reduce)").matches, TOQUE = matchMedia("(pointer: coarse)").matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mx = (a, b, t) => a + (b - a) * t, sv = (t) => t * t * (3 - 2 * t);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const js = (t) => JSON.parse(t.replace(/([:\[,]\s*-?)\.(\d)/g, "$10.$2"));   /* aceita .66 além de 0.66 nos data-passo/data-parada */
  const KIT = { reduzido: R, toque: TOQUE, pronto: null };
  /* rolagem macia (só mouse/trackpad) */
  KIT.rolagem = () => {
    gsap.registerPlugin(ScrollTrigger);
    if (R || TOQUE || !window.LenisMod) return;
    const l = new (LenisMod.default || LenisMod.Lenis || LenisMod)({ lerp: .11 }); l.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { const d = document.querySelector(a.getAttribute("href")); if (d) { e.preventDefault(); l.scrollTo(d, { offset: -10 }); d.setAttribute("tabindex", "-1"); d.focus({ preventScroll: true }); } }));
    KIT.lenis = l;
  };
  /* [data-texto]: palavras sobem com máscara; o texto continua legível para leitor de tela e sem JS */
  KIT.texto = () => $$("[data-texto]").forEach((el) => {
    if (R) return; el.querySelectorAll("br").forEach((q) => q.replaceWith(" \u2029 ")); const t = el.textContent.trim().replace(/[ \t\n\r]+/g, " ");
    el.setAttribute("aria-label", t.replace(/ ?\u2029 ?/g, " ")); el.innerHTML = t.split(" ").map((w) => w === "\u2029" ? "<br>" : `<span class="k-m" aria-hidden="true"><span class="k-p">${w}</span></span>`).join(" ");
    const ja = el.getBoundingClientRect().top < innerHeight * .98; /* já na primeira tela (mesmo no rodapé dela): entra na hora, não espera rolar */
    gsap.from(el.querySelectorAll(".k-p"), { yPercent: 115, rotate: 4, duration: .9, ease: "power4.out", stagger: .045, delay: +(el.dataset.atraso || 0) + (ja ? .15 : 0), scrollTrigger: ja ? undefined : { trigger: el, start: "top 88%", once: true } });
  });
  /* [data-entra]: aparece; filhos com data-entra="filhos" entram em sequência */
  KIT.entra = () => { if (R) return; $$("[data-entra]").forEach((el) => { const al = el.dataset.entra === "filhos" ? [...el.children] : [el]; al.forEach((x) => { x.style.transition = "none"; }); const ja = el.getBoundingClientRect().top < innerHeight * .98; gsap.from(al, { clearProps: "transform,opacity,transition", y: 46, opacity: 0, duration: .9, ease: "power3.out", stagger: .09, delay: ja ? .35 : 0, scrollTrigger: ja ? undefined : { trigger: el, start: "top 86%", once: true } }); }); };
  KIT.ima = () => { if (R || TOQUE) return; $$("[data-ima]").forEach((el) => { const f = +(el.dataset.ima || .3), x = gsap.quickTo(el, "x", { duration: .5, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: .5, ease: "power3" }); el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * f); y((e.clientY - r.top - r.height / 2) * f); }); el.addEventListener("pointerleave", () => { x(0); y(0); }); }); };
  KIT.inclina = () => { if (R || TOQUE) return; $$("[data-inclina]").forEach((el) => { el.style.transformStyle = "preserve-3d"; el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; gsap.to(el, { rotateY: px * 9, rotateX: -py * 9, transformPerspective: 900, duration: .4 }); el.style.setProperty("--mx", (px + .5) * 100 + "%"); el.style.setProperty("--my", (py + .5) * 100 + "%"); }); el.addEventListener("pointerleave", () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: .7, ease: "power3" })); }); };
  /* [data-conta="24"]: só números reais do cliente */
  KIT.conta = () => $$("[data-conta]").forEach((el) => { const n = +el.dataset.conta, dec = (el.dataset.conta.split(".")[1] || "").length; if (R) return; const o = { v: 0 }; gsap.to(o, { v: n, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => { el.textContent = o.v.toFixed(dec).replace(".", ","); } }); });
  /* [data-comparar]: duas imagens e uma alça arrastável (mouse, toque e teclado) */
  KIT.comparar = () => $$("[data-comparar]").forEach((el) => { const i = document.createElement("input"); i.type = "range"; i.min = 0; i.max = 100; i.value = 50; i.className = "k-alca"; i.setAttribute("aria-label", el.dataset.comparar || "Comparar antes e depois"); const f = () => el.style.setProperty("--corte", i.value + "%"); i.addEventListener("input", f); el.append(i); f(); });
  /* [data-trilho]: seção presa, conteúdo anda de lado (no celular vira carrossel de toque) */
  KIT.trilho = () => $$("[data-trilho]").forEach((el) => { const t = el.firstElementChild; if (R || TOQUE || innerWidth < 900) { el.classList.add("k-carrossel"); return; } const d = () => Math.max(0, t.scrollWidth - innerWidth); gsap.to(t, { x: () => -d(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + d(), pin: true, pinSpacing: true, scrub: .6, invalidateOnRefresh: true } }); });
  /* [data-some]: no celular o texto some antes de passar por cima do 3D */
  KIT.some = () => { if (R || innerWidth > 800) return; $$("[data-some]").forEach((el) => gsap.to(el, { opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 52%", end: "top 36%", scrub: true } })); };
  /* sequência de imagens (render do Blender) que anda com a rolagem: <canvas data-seq="pasta/q####.jpg" data-n="60"> */
  KIT.sequencia = () => $$("canvas[data-seq]").filter((c) => !c.closest("[data-voo]") && !("giro" in c.dataset)).forEach((c) => { const n = +c.dataset.n, x = c.getContext("2d"), im = []; const nome = (i) => window.KSEQ?.[c.dataset.seq]?.[i] || c.dataset.seq.replace(/#+/, (m) => String(i + 1).padStart(m.length, "0")); let at = -1; const des = (i) => { const k = im[i]; if (!k?.complete || !k.naturalWidth || i === at) return; at = i; const r = Math.min(devicePixelRatio, TOQUE ? 1.5 : 2), w = c.clientWidth * r, h = c.clientHeight * r; if (c.width !== w | 0) { c.width = w; c.height = h; } const z = Math.max(w / k.naturalWidth, h / k.naturalHeight); x.drawImage(k, (w - k.naturalWidth * z) / 2, (h - k.naturalHeight * z) / 2, k.naturalWidth * z, k.naturalHeight * z); };
    new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const passo = TOQUE ? 2 : 1; for (let i = 0; i < n; i += passo) { im[i] = new Image(); im[i].decoding = "async"; im[i].src = nome(i); if (!i) im[i].onload = () => des(0); } }, { rootMargin: "120%" }).observe(c);
    ScrollTrigger.create({ trigger: c.closest("[data-cena]") || c, start: "top top", end: "bottom bottom", onUpdate: (s) => { let i = Math.round(s.progress * (n - 1)); while (i > 0 && !im[i]) i--; des(i); } }); });

  /* CENA 3D — KIT.cena({ canvas, glb | base64, passos:"[data-passo]", pecas:{nome:[x,y,z]}, tinta:"material", poster })
     cada seção: data-passo='{"cam":[x,y,z],"alvo":[x,y,z],"giro":0,"tomba":0,"x":0,"explode":0,"cor":"#f40","luz":1,"cel":{...o que muda no celular, ex. "alvo":[0,-1,0] sobe o produto}}' */
  KIT.cena = async (o) => {
    const cv = typeof o.canvas === "string" ? document.querySelector(o.canvas) : o.canvas; const falha = (m) => { cv.hidden = true; document.documentElement.classList.add("k-sem3d"); if (o.poster) { const i = new Image(); i.src = o.poster; i.alt = o.alt || ""; i.className = "k-poster"; cv.after(i); } console.info("3D desligado:", m); return null; };
    let rd; try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return falha("sem WebGL"); }
    const est = $$(o.passos || "[data-passo]").map((el) => ({ el, p: Object.assign({ cam: [0, 0, 6], alvo: [0, 0, 0], giro: 0, tomba: 0, x: 0, explode: 0, cor: null, luz: 1 }, js(el.dataset.passo)) })); if (!est.length) return falha("sem passos");
    let dpr = Math.min(devicePixelRatio, TOQUE ? 2.4 : 2); const piso = TOQUE ? 1.5 : .9; rd.setPixelRatio(dpr); rd.toneMapping = o.tom === "filme" ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping; rd.toneMappingExposure = o.exposicao || 1;
    const ce = new THREE.Scene(), ca = new THREE.PerspectiveCamera(o.lente || 32, 1, .05, 100), pm = new THREE.PMREMGenerator(rd); ce.environment = pm.fromScene(new THREE.RoomEnvironment(), .03).texture; ce.environmentIntensity = o.ambiente ?? .42;
    const chave = new THREE.DirectionalLight(0xffffff, 1.9), contra = new THREE.DirectionalLight(o.contraluz || 0xfff1dd, 1.5); chave.position.set(3, 4, 5); contra.position.set(-4, 2, -4); ce.add(chave, contra);
    const buf = o.base64 ? Uint8Array.from(atob(o.base64), (c) => c.charCodeAt(0)).buffer : await fetch(o.glb).then((r) => r.arrayBuffer()).catch(() => null); if (!buf) return falha("modelo não carregou");
    const ld = new THREE.GLTFLoader(); ld.setMeshoptDecoder(THREE.MeshoptDecoder); let g; try { g = (await ld.parseAsync(buf, "")).scene; } catch (e) { return falha("modelo inválido"); }
    const cx = new THREE.Box3().setFromObject(g), tam = cx.getSize(new THREE.Vector3()), ctr = cx.getCenter(new THREE.Vector3()), esc = (o.altura || 2.6) / tam.y; const giro = new THREE.Group(); g.position.copy(ctr).multiplyScalar(-1); const nor = new THREE.Group(); nor.add(g); nor.scale.setScalar(esc); giro.add(nor); ce.add(giro);
    const pecas = Object.entries(o.pecas || {}).map(([n, v]) => ({ ob: g.getObjectByName(n), v: new THREE.Vector3(...v).divideScalar(esc) })).filter((p) => p.ob).map((p) => ({ ...p, b: p.ob.position.clone() }));
    const tintas = []; g.traverse((m) => { if (m.isMesh) { for (const k of [m.material].flat()) { k.envMapIntensity = 1; if ((o.tinta || []).includes(k.name) && !tintas.includes(k)) tintas.push(k); } } }); const base = tintas.map((k) => k.color.clone());
    const alvo = { m: [0, 0], arr: 0, vel: 0 }, ag = { giro: 0, mx: 0, my: 0 }; const lin = new THREE.Color();
    if (!TOQUE && !R) addEventListener("pointermove", (e) => { alvo.m = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
    /* arrastar gira o produto; o dedo na vertical continua rolando a página */
    let px = null; cv.style.touchAction = "pan-y"; cv.addEventListener("pointerdown", (e) => { px = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add("k-pega"); }); cv.addEventListener("pointermove", (e) => { if (px === null) return; alvo.vel = (e.clientX - px) * .012; alvo.arr += alvo.vel; px = e.clientX; suja = true; }); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { px = null; cv.classList.remove("k-pega"); });
    let W = 0, H = 0, suja = true, ativo = true; const tam_ = () => { const r = cv.parentElement.getBoundingClientRect(); if (r.width === W && r.height === H) return; W = r.width; H = r.height; rd.setSize(W, H, false); ca.aspect = W / H; ca.updateProjectionMatrix(); suja = true; }; new ResizeObserver(tam_).observe(cv.parentElement); tam_();
    const onde = () => { const meio = innerHeight * .5; let k = 0, f = 0; for (let i = 0; i < est.length - 1; i++) { const a = est[i].el.getBoundingClientRect(), b = est[i + 1].el.getBoundingClientRect(), ya = a.top + Math.min(a.height, innerHeight) * .5, yb = b.top + Math.min(b.height, innerHeight) * .5; if (meio >= yb) { k = i + 1; f = 0; continue; } if (meio > ya) { k = i; f = sv(cl(((meio - ya) / (yb - ya) - .22) / .56)); } break; } return [k, f]; };
    const cor = new THREE.Color(), cam = new THREE.Vector3(), olha = new THREE.Vector3(), cam2 = new THREE.Vector3(), olha2 = new THREE.Vector3(); let pri = true;
    const passo = (dt) => {
      const ver = (p) => W < 700 && p.cel ? { ...p, ...p.cel } : p; const [k, f] = onde(), a = ver(est[k].p), b = ver(est[Math.min(k + 1, est.length - 1)].p), v = (n) => mx(a[n], b[n], f), am = R || pri ? 1 : 1 - Math.exp(-dt * 7); const est_ = W < 700 ? (o.recuoCelular || 1.35) : 1;
      cam2.set(...a.cam).lerp(cam.set(...b.cam).clone(), f).multiplyScalar(est_); olha2.set(...a.alvo).lerp(olha.set(...b.alvo).clone(), f);
      ag.mx += ((R ? 0 : alvo.m[0]) - ag.mx) * Math.min(1, dt * 4); ag.my += ((R ? 0 : alvo.m[1]) - ag.my) * Math.min(1, dt * 4);
      if (px === null) { alvo.vel *= Math.exp(-dt * 2.5); alvo.arr += alvo.vel * dt * 12; alvo.arr *= Math.exp(-dt * (Math.abs(alvo.vel) > .002 ? 0 : .9)); }
      const meta = { cam: cam2.clone().add(new THREE.Vector3(ag.mx * .25, -ag.my * .16, 0)), olha: olha2.clone(), giro: v("giro") * Math.PI / 180 + alvo.arr + ag.mx * .12, tomba: v("tomba") * Math.PI / 180, x: v("x") * (W < 700 && !a.cel && !b.cel ? (o.ladoCelular ?? 0) : W < 700 ? 0 : 1), ex: v("explode"), luz: v("luz") };
      if (pri) Object.assign(ag, { cam: meta.cam.clone(), olha: meta.olha.clone(), giro: meta.giro, tomba: meta.tomba, x: meta.x, ex: meta.ex, luz: meta.luz });
      const dif = ag.cam.distanceTo(meta.cam) + Math.abs(ag.giro - meta.giro) + Math.abs(ag.ex - meta.ex) + Math.abs(ag.x - meta.x) + Math.abs(ag.luz - meta.luz);
      ag.cam.lerp(meta.cam, am); ag.olha.lerp(meta.olha, am); for (const n of ["giro", "tomba", "x", "ex", "luz"]) ag[n] += (meta[n] - ag[n]) * am;
      ca.position.copy(ag.cam); ca.lookAt(ag.olha); giro.rotation.set(0, ag.giro, ag.tomba); giro.position.x = ag.x; pecas.forEach((p) => p.ob.position.copy(p.b).addScaledVector(p.v, ag.ex)); chave.intensity = 1.9 * ag.luz; contra.intensity = 1.5 * ag.luz; chave.position.set(3 + ag.mx * 3, 4 - ag.my * 2, 5);
      if (tintas.length) { const c1 = a.cor ? cor.set(a.cor).clone() : base[0], c2 = b.cor ? lin.set(b.cor).clone() : base[0]; const c = c1.clone().lerp(c2, f); tintas.forEach((t) => t.color.lerp(c, am)); }
      const mudou = pri || dif > .0006 || suja; pri = false; suja = false; return mudou;
    };
    let ant = 0, n = 0, soma = 0; const quadro = (t) => { if (!ativo) return; requestAnimationFrame(quadro); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (passo(dt)) { rd.render(ce, ca); soma += dt; if (++n === 50) { if (soma / n > .026 && dpr > piso) { dpr = Math.max(piso, dpr * .86); rd.setPixelRatio(dpr); rd.setSize(W, H, false); } n = soma = 0; } } };
    const liga = (v) => { if (v === ativo && ant) return; ativo = v; if (v) requestAnimationFrame((t) => { ant = t; quadro(t); }); }; new IntersectionObserver((e) => liga(e[0].isIntersecting && !document.hidden)).observe(cv); document.addEventListener("visibilitychange", () => liga(!document.hidden)); addEventListener("scroll", () => { suja = true; }, { passive: true });
    passo(1); rd.render(ce, ca); ant = performance.now(); requestAnimationFrame(quadro); document.documentElement.classList.add("k-3d"); cv.dataset.pronto = "1";
    return { definirCor: (c) => { est.forEach((e) => { e.p.cor = c; }); suja = true; }, passos: est, info: () => ({ triangulos: rd.info.render.triangles, dpr, passo: onde() }) };
  };

  /* ============ RECEITAS-ASSINATURA (27/11/2026): uma ideia forte por página, arte própria, código nosso ============ */

  /* 1. MESMA CENA EM DOIS (OU MAIS) ESTADOS — verão/inverno, sujo/limpo, dia/noite, luz apagada/acesa.
     <div data-estados="neblina|limpar|cortina|luz" data-auto="7" data-rotulo="Jahreszeit wählen">
       <img data-estado="Sommer" src="verao.webp" alt="…"> <img data-estado="Winter" src="inverno.webp" alt="…"> </div>
     Faz os botões (role=group, aria-pressed). data-auto troca sozinho até a pessoa tocar. data-cor="r,g,b" pinta a neblina.
     Arte: gere o estado A com `jarvis-imagem` e o B com `--referencia A.png` (mesma cena, só muda o estado). */
  const neblina = (cv, box, meio, fim) => {
    const x = cv.getContext("2d"), dpr = Math.min(devicePixelRatio, 1.5), W = box.clientWidth, H = box.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cor = box.dataset.cor || "238,241,244", M = Math.max(W, H), bl = Array.from({ length: 24 }, (_, i) => ({ x: Math.random() * W, y: H * (.35 + Math.random() * .85), r: (.22 + Math.random() * .4) * M, vx: (Math.random() * .5 + .25) * (i % 2 ? 1 : -1), vy: -(.4 + Math.random() * .6) }));
    const t0 = performance.now(), T1 = 800, T2 = 1100; let trocou = false; cv.style.opacity = 1;
    const q = (t) => { const e = t - t0; let a; if (e < T1) a = sv(e / T1); else { if (!trocou) { trocou = true; meio(); } a = 1 - sv(cl((e - T1) / T2)); }
      x.clearRect(0, 0, W, H); const vu = x.createLinearGradient(0, H, 0, 0); vu.addColorStop(0, `rgba(${cor},${a * .9})`); vu.addColorStop(1, `rgba(${cor},${a * .5})`); x.fillStyle = vu; x.fillRect(0, 0, W, H);
      for (const b of bl) { b.x += b.vx; b.y += b.vy; const g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, `rgba(${cor},${a * .55})`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); }
      if (e < T1 + T2) requestAnimationFrame(q); else { x.clearRect(0, 0, W, H); cv.style.opacity = 0; fim(); } };
    requestAnimationFrame(q);
  };
  KIT.estados = () => $$("[data-estados]").forEach((box) => {
    const tipo = box.dataset.estados || "cortina", ims = $$(":scope > [data-estado]", box); if (ims.length < 2 || box.kEstados) return;
    box.classList.add("k-estados"); ims.forEach((im, i) => { im.classList.add("k-estado"); im.classList.toggle("k-oculto", i > 0); });
    let at = 0, ocupado = false, relogio = null, visivel = true;
    const nav = document.createElement("div"); nav.className = "k-estados-botoes"; nav.setAttribute("role", "group"); nav.setAttribute("aria-label", box.dataset.rotulo || "Cena");
    const parar = () => { if (relogio) { clearInterval(relogio); relogio = null; } };
    const bts = ims.map((im, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = im.dataset.estado; b.setAttribute("aria-pressed", String(i === 0)); b.addEventListener("click", () => { parar(); ir(i); }); nav.append(b); return b; });
    (box.dataset.botoes ? document.querySelector(box.dataset.botoes) : box).append(nav);
    const fog = tipo === "neblina" ? document.createElement("canvas") : null; if (fog) { fog.className = "k-neblina"; fog.dataset.decorativo = "1"; fog.setAttribute("aria-hidden", "true"); box.append(fog); }
    const rodo = tipo === "limpar" ? document.createElement("div") : null; if (rodo) { rodo.className = "k-rodo"; rodo.setAttribute("aria-hidden", "true"); box.append(rodo); }
    const mostrar = (i) => { ims.forEach((im, k) => { im.classList.toggle("k-oculto", k !== i); im.style.zIndex = ""; im.style.webkitMaskImage = im.style.maskImage = ""; im.style.opacity = ""; im.style.filter = ""; }); bts.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); at = i; box.dataset.agora = ims[i].dataset.estado; box.dispatchEvent(new CustomEvent("k-estado", { detail: { i, nome: ims[i].dataset.estado } })); };
    const ir = (i) => {
      if (i === at || ocupado) return; const de = ims[at], para = ims[i]; bts.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      if (R) { mostrar(i); return; } ocupado = true; const fim = () => { mostrar(i); ocupado = false; };
      if (tipo === "neblina") { neblina(fog, box, () => { para.classList.remove("k-oculto"); de.classList.add("k-oculto"); }, fim); return; }
      para.style.zIndex = 2; para.classList.remove("k-oculto");
      if (tipo === "luz") { gsap.fromTo(para, { opacity: 0, filter: "brightness(1.7) saturate(1.2) blur(5px)" }, { opacity: 1, filter: "brightness(1) saturate(1) blur(0px)", duration: 1.15, ease: "power2.out", onComplete: fim }); return; }
      const o = { p: 0 }, ang = tipo === "limpar" ? 98 : 90, W = box.clientWidth;
      const pinta = () => { const m = `linear-gradient(${ang}deg,#000 ${o.p * 118 - 18}%,transparent ${o.p * 118}%)`; para.style.webkitMaskImage = para.style.maskImage = m; if (rodo) rodo.style.transform = `translateX(${(o.p * 1.18 - .09) * W}px) rotate(${ang - 90}deg)`; };
      if (rodo) rodo.style.opacity = 1; pinta();
      gsap.to(o, { p: 1, duration: tipo === "limpar" ? 1.4 : 1.05, ease: "power2.inOut", onUpdate: pinta, onComplete: () => { if (rodo) rodo.style.opacity = 0; fim(); } });
    };
    new IntersectionObserver((e) => { visivel = e[0].isIntersecting; }).observe(box);
    const auto = +(box.dataset.auto || 0); if (auto && !R) relogio = setInterval(() => { if (!document.hidden && visivel) ir((at + 1) % ims.length); }, auto * 1000);
    box.kEstados = { ir, parar, agora: () => at, nomes: ims.map((im) => im.dataset.estado) };
  });

  /* desenha uma sequência de quadros num canvas (cobre a área, como object-fit:cover); quadros podem vir embutidos em window.KSEQ (jarvis-web3d montar) */
  const quadros = (c) => {
    const cel = innerWidth < 700 && c.dataset.seqCel, pad = cel ? c.dataset.seqCel : c.dataset.seq, n = +(cel ? c.dataset.nCel : c.dataset.n), x = c.getContext("2d"), im = [], lista = window.KSEQ?.[pad];
    const nome = (i) => lista ? lista[i] : pad.replace(/#+/, (m) => String(i + 1).padStart(m.length, "0")); let at = -1, quer = 0;
    const des = (i) => { const k = im[i]; if (!k?.complete || !k.naturalWidth) return false; const r = Math.min(devicePixelRatio, TOQUE ? 1.5 : 2), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (i === at && c.width === w) return true; at = i; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else x.clearRect(0, 0, w, h); const z = (c.dataset.ajuste === "contem" ? Math.min : Math.max)(w / k.naturalWidth, h / k.naturalHeight), fx = +(c.dataset.foco ?? .5), fy = +(c.dataset.focoY ?? .5); x.drawImage(k, (w - k.naturalWidth * z) * fx, (h - k.naturalHeight * z) * fy, k.naturalWidth * z, k.naturalHeight * z); return true; };
    const passo = TOQUE && !lista ? 2 : 1; for (let i = 0; i < n; i += passo) { im[i] = new Image(); im[i].decoding = "async"; im[i].onload = () => { if (i === quer || at < 0) ir(quer / Math.max(1, n - 1)); }; im[i].src = nome(i); }
    const ir = (p) => { let i = Math.round(cl(p) * (n - 1)); quer = i; while (i > 0 && !(im[i]?.complete && im[i].naturalWidth)) i--; des(i); };
    new ResizeObserver(() => { at = -1; ir(quer / Math.max(1, n - 1)); }).observe(c); return ir;
  };

  /* 2. VOO DE CÂMERA guiado pela rolagem — a seção fica presa por data-tela telas; o vídeo (cortado em quadros) anda com a rolagem.
     <section data-voo data-tela="4"> <canvas data-seq="voo/q###.webp" data-n="48" [data-foco=".72" = onde cortar na largura, 0 esquerda · 1 direita] [data-seq-cel="voo-cel/q###.webp" data-n-cel="48"] role="img" aria-label="…"></canvas>
       <h1 data-em="0,.32">…</h1> <p data-em=".4,.75" data-efeito="zoom">…</p> <a data-em=".8,1">…</a> </section>
     Arte: quadro com `jarvis-imagem` → movimento com `jarvis-video-ia` (prompt de câmera: "slow drone push-in", "camera rises over…") → `jarvis-web3d quadros VIDEO PASTA`. */
  KIT.voo = () => $$("[data-voo]").forEach((sec) => {
    const c = sec.querySelector("canvas[data-seq]"); if (!c || sec.kVoo) return; sec.kVoo = 1; sec.classList.add("k-voo"); c.dataset.semArrastar = "1"; const ir = quadros(c);
    const cam = $$("[data-em]", sec).map((el) => { const [a, b] = el.dataset.em.split(",").map(Number); return { el, a, b: b ?? 1, ef: el.dataset.efeito || "sobe" }; });
    const camadas = (p) => cam.forEach((k) => { const L = Math.max(.04, (k.b - k.a) * .18), ent = k.a <= 0 ? 1 : cl((p - k.a) / L), sai = k.b >= 1 ? 1 : cl((k.b - p) / L), v = sv(Math.min(ent, sai)); k.el.style.opacity = v; k.el.style.visibility = v < .01 ? "hidden" : "visible"; k.el.style.transform = k.ef === "zoom" ? `scale(${mx(.88, 1, v)})` : k.ef === "fixo" ? "" : `translateY(${(1 - v) * (p < k.a + L ? 40 : -30)}px)`; });
    if (R) { sec.classList.add("k-voo-parado"); ir(1); cam.forEach((k) => { k.el.style.opacity = 1; }); c.dataset.pronto = "1"; return; }
    const telas = +(sec.dataset.tela || 4);
    ScrollTrigger.create({ trigger: sec, start: "top top", end: () => "+=" + innerHeight * (telas - 1), pin: true, pinSpacing: true, scrub: true, invalidateOnRefresh: true, onUpdate: (s) => { ir(s.progress); camadas(s.progress); sec.dataset.progresso = s.progress.toFixed(2); } });
    ir(0); camadas(0); c.dataset.pronto = "1";
  });

  /* 3. OBJETO QUE VIAJA pela página — o mesmo objeto (recortado) atravessa as seções, muda de tamanho, gira, troca de estado e se abre em partes.
     <div data-viajante data-imgs="nata.webp|nata-aberta.webp" data-tamanho="46vmin"> <img data-parte="ovo.webp" data-para="-1.2,-.5,-20" alt=""> … </div>
     cada seção visitada: data-parada='{"x":.68,"y":.52,"s":1,"r":-6,"img":0,"explode":0,"op":1,"cel":{"x":.5,"y":.3,"s":.72}}'
     x,y = centro em fração da tela · s = escala · r = graus · img = imagem de data-imgs · explode 0..1 espalha as partes (data-para = dx,dy em tamanhos do objeto, giro) · op = opacidade.
     Arte: objeto com `jarvis-imagem` em fundo liso → `jarvis-recorte ENTRADA SAIDA.png auto` → webp; estados com `--referencia`. */
  KIT.viajante = () => $$("[data-viajante]").forEach((v) => {
    const fontes = (v.dataset.imgs || "").split("|").filter(Boolean), ps = $$("[data-parada]").map((el) => ({ el, p: Object.assign({ x: .5, y: .5, s: 1, r: 0, img: 0, explode: 0, op: 1 }, js(el.dataset.parada)) })); if (!fontes.length || !ps.length || v.kViaja) return; v.kViaja = 1;
    v.classList.add("k-viajante"); v.setAttribute("aria-hidden", "true"); if (v.dataset.tamanho) v.style.setProperty("--k-tam", v.dataset.tamanho);
    const corpo = document.createElement("div"); corpo.className = "k-v-corpo"; const ims = fontes.map((s, i) => { const im = new Image(); im.src = s; im.alt = ""; im.decoding = "async"; im.className = "k-v-img"; im.style.opacity = i ? 0 : 1; corpo.append(im); return im; });
    const partes = $$(":scope > [data-parte]", v).map((el) => { if (el.tagName === "IMG" && !el.getAttribute("src")) el.src = el.dataset.parte; el.classList.add("k-v-parte"); const [dx, dy, g] = (el.dataset.para || "0,0").split(",").map(Number); return { el, dx, dy, g: g || 0 }; });
    v.prepend(corpo);
    const ver = (p) => innerWidth < 700 && p.cel ? { ...p, ...p.cel } : p;
    const onde = () => { const meio = innerHeight * .5; let k = 0, f = 0; for (let i = 0; i < ps.length - 1; i++) { const a = ps[i].el.getBoundingClientRect(), b = ps[i + 1].el.getBoundingClientRect(), ya = a.top + Math.min(a.height, innerHeight) * .5, yb = b.top + Math.min(b.height, innerHeight) * .5; if (meio >= yb) { k = i + 1; f = 0; continue; } if (meio > ya) { k = i; f = sv(cl((meio - ya) / (yb - ya))); } break; } return [k, f]; };
    const ag = {}; let pri = true, ant = 0;
    const quadro = (t) => { requestAnimationFrame(quadro); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; const [k, f] = onde(), a = ver(ps[k].p), b = ver(ps[Math.min(k + 1, ps.length - 1)].p), am = R || pri ? 1 : 1 - Math.exp(-dt * 9);
      const meta = { x: mx(a.x, b.x, f), y: mx(a.y, b.y, f), s: mx(a.s, b.s, f), r: mx(a.r, b.r, f), e: mx(a.explode, b.explode, f), op: mx(a.op, b.op, f) };
      for (const n in meta) ag[n] = pri ? meta[n] : ag[n] + (meta[n] - ag[n]) * am; pri = false;
      const w = v.offsetWidth; v.style.transform = `translate3d(${ag.x * innerWidth - w / 2}px,${ag.y * innerHeight - w / 2}px,0) rotate(${ag.r}deg) scale(${ag.s})`; v.style.opacity = ag.op; v.dataset.onde = `${k}:${f.toFixed(2)}`;
      ims.forEach((im, i) => { im.style.opacity = a.img === b.img ? +(i === a.img) : i === a.img ? 1 - f : i === b.img ? f : 0; });
      partes.forEach((q) => { q.el.style.transform = `translate(-50%,-50%) translate(${q.dx * w * ag.e}px,${q.dy * w * ag.e}px) rotate(${q.g * ag.e}deg) scale(${.6 + .4 * ag.e})`; q.el.style.opacity = cl(ag.e * 2.5); }); };
    requestAnimationFrame(quadro);
  });

  /* ============ NÍVEL VITRINE (27/11/2026): profundidade em camadas, giro pelo mouse, sabores, galeria 3D, partículas ============ */
  const visto = (el, f) => new IntersectionObserver((e) => f(e[0].isIntersecting && !document.hidden), { rootMargin: "15%" }).observe(el);
  const rato = { x: 0, y: 0, mexeu: false }; if (!TOQUE) addEventListener("pointermove", (e) => { rato.x = e.clientX / innerWidth * 2 - 1; rato.y = e.clientY / innerHeight * 2 - 1; rato.mexeu = true; }, { passive: true });
  const laco = (el, f) => { let on = false, ant = 0; const q = (t) => { if (!on) return; requestAnimationFrame(q); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; f(dt, t / 1000); }; visto(el, (v) => { if (v === on) return; on = v; if (v) requestAnimationFrame((t) => { ant = t; q(t); }); }); };

  /* .k-gigante[data-ajusta=".9"]: UMA palavra que ocupa essa fração da largura do pai, numa linha (Summit, Embers, NATA) */
  KIT.gigante = () => { const els = $$("[data-ajusta]"); if (!els.length) return; const rg = document.createRange();
    const f = () => els.forEach((el) => { el.style.whiteSpace = "nowrap"; el.style.fontSize = "100px"; rg.selectNodeContents(el); const w = rg.getBoundingClientRect().width, pai = el.parentElement.clientWidth; if (w && pai) el.style.fontSize = Math.max(28, 100 * pai * +(el.dataset.ajusta || .92) / w).toFixed(1) + "px"; });
    f(); document.fonts?.ready.then(() => { f(); ScrollTrigger.refresh(); }); let tm; addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(f, 120); }); };

  /* 4. PROFUNDIDADE EM CAMADAS: fundo → palavra gigante → objeto recortado → coisas desfocadas coladas na câmera; mouse e rolagem mexem cada camada numa velocidade.
     <section data-camadas data-forca="28"> <img data-prof="-1" src="fundo.webp" alt="…"> <h1 class="k-gigante" data-ajusta=".9" data-prof="-.4">GLANZ</h1>
       <img data-prof=".25" src="objeto-recortado.webp" alt="…"> (ou <canvas data-giro …>) <img data-prof="1" data-desfoque="10" src="gota.webp" alt=""> <canvas data-poeira="bolhas"></canvas> </section>
     prof: -1 longe · 0 plano do objeto · 1 colado na câmera. Usa a propriedade CSS translate (não briga com transform/GSAP). */
  KIT.camadas = () => $$("[data-camadas]").forEach((sec) => {
    if (sec.kCam) return; sec.kCam = 1; sec.classList.add("k-camadas"); const forca = +(sec.dataset.forca || 28);
    const cs = $$("[data-prof]", sec).map((el) => { if (el.dataset.desfoque) el.style.filter = `blur(${el.dataset.desfoque}px)`; el.classList.add("k-camada"); return { el, z: +el.dataset.prof || 0, x: 0, y: 0 }; }); if (R) return;
    let pri = true; laco(sec, (dt) => { const r = sec.getBoundingClientRect(), p = cl(-r.top / Math.max(1, r.height)), am = pri ? 1 : 1 - Math.exp(-dt * 5); pri = false;
      cs.forEach((k) => { const mx_ = rato.x * forca * k.z, my_ = rato.y * forca * .55 * k.z - p * r.height * .32 * k.z; k.x += (mx_ - k.x) * am; k.y += (my_ - k.y) * am; k.el.style.translate = `${k.x.toFixed(1)}px ${k.y.toFixed(1)}px`; }); sec.dataset.onde = p.toFixed(2); });
  });

  /* poeira viva, decorativa: <canvas data-poeira="brasas|bolhas|poeira|neve" data-quantas="60" data-cor="255,190,120"> (fica por cima, sem pegar o mouse) */
  KIT.poeira = () => $$("canvas[data-poeira]").forEach((c) => {
    if (c.kPo) return; c.kPo = 1; c.dataset.decorativo = "1"; c.setAttribute("aria-hidden", "true"); c.classList.add("k-poeira"); if (R) return;
    const tipo = c.dataset.poeira || "poeira", x = c.getContext("2d"), cor = c.dataset.cor || { brasas: "255,168,86", bolhas: "236,246,255", neve: "255,255,255" }[tipo] || "255,242,224", N = +(c.dataset.quantas || (TOQUE ? 30 : 64)), dpr = Math.min(devicePixelRatio, 1.5);
    let W = 1, H = 1, ps = []; const novo = (ini) => { const z = Math.random(); return { x: Math.random() * W, y: ini ? Math.random() * H : tipo === "neve" ? -20 : H + 20, z, r: tipo === "bolhas" ? 3 + z * z * 22 : 1 + z * 2.4, vx: (Math.random() - .5) * 14, vy: (tipo === "neve" ? 1 : -1) * (10 + z * (tipo === "brasas" ? 60 : 26)), f: Math.random() * 6.3 }; };
    const tam = () => { const r = c.getBoundingClientRect(); if (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2) return; W = r.width || 1; H = r.height || 1; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); ps = Array.from({ length: N }, () => novo(true)); }; tam(); addEventListener("resize", tam);
    laco(c, (dt) => { x.clearRect(0, 0, W, H); for (const k of ps) { k.f += dt * (1 + k.z); k.x += (k.vx + Math.sin(k.f) * 9 - rato.x * 16 * k.z) * dt; k.y += k.vy * dt; if (k.y < -40 || k.y > H + 40 || k.x < -40 || k.x > W + 40) Object.assign(k, novo(false));
      const a = tipo === "brasas" ? .3 + .6 * Math.abs(Math.sin(k.f * 2.3)) : .22 + .5 * k.z;
      if (tipo === "bolhas") { x.beginPath(); x.arc(k.x, k.y, k.r, 0, 6.283); x.strokeStyle = `rgba(${cor},${a * .75})`; x.lineWidth = 1 + k.z; x.stroke(); x.beginPath(); x.arc(k.x - k.r * .38, k.y - k.r * .38, k.r * .2, 0, 6.283); x.fillStyle = `rgba(${cor},${a})`; x.fill(); }
      else { const g = x.createRadialGradient(k.x, k.y, 0, k.x, k.y, k.r * 3); g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(k.x - k.r * 3, k.y - k.r * 3, k.r * 6, k.r * 6); } } });
  });

  /* 5. GIRO: objeto, prato, carro ou personagem que vira seguindo o mouse (no celular, a rolagem e o dedo). Quadros de um vídeo de órbita (jarvis-video-ia), recortados com jarvis-recorte.
     <canvas data-seq="giro/q###.webp" data-n="40" data-giro="mouse|rolagem" data-ajuste="contem" role="img" aria-label="…"></canvas>   (jarvis-web3d giro VIDEO PASTA faz os quadros recortados) */
  KIT.giro = () => $$("canvas[data-giro]").forEach((c) => {
    if (c.kGiro) return; c.kGiro = 1; c.dataset.semArrastar = "1"; const ir = quadros(c), modo = c.dataset.giro || "mouse", sec = c.closest("[data-camadas],section") || c.parentElement;
    if (R) { ir(+(c.dataset.parado ?? .5)); c.dataset.pronto = "1"; return; }
    let alvo = .5, ag = .5, dedo = null, base = 0, extra = 0; c.style.touchAction = "pan-y";
    c.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { dedo = e.clientX; base = extra; } }); addEventListener("pointermove", (e) => { if (dedo !== null) extra = base + (e.clientX - dedo) / innerWidth * 1.3; }, { passive: true }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { dedo = null; });
    laco(c, (dt) => { if (modo === "rolagem" || TOQUE || !rato.mexeu) { const r = sec.getBoundingClientRect(); alvo = .5 + (innerHeight * .5 - (r.top + r.height * .5)) / (r.height + innerHeight) * 1.7; } else alvo = (rato.x + 1) / 2; alvo = cl(alvo + extra);
      ag += (alvo - ag) * (1 - Math.exp(-dt * 6)); ir(ag); c.dataset.quadro = ag.toFixed(2); });
    ir(.5); c.dataset.pronto = "1";
  });

  /* 6. SABORES: o mesmo produto em variações (sabor, cor, modelo); cada uma pinta a página, troca a palavra gigante e solta os ingredientes em volta.
     <section data-sabores data-auto="7" data-rotulo="Sorte" data-anterior="Vorherige Sorte" data-proximo="Nächste Sorte">
       <article data-sabor="Holunder" data-cor="#ece3b0" data-tinta="#35300f"> <h2 class="k-gigante" data-ajusta=".88">Holunder</h2> <img class="k-s-produto" src="garrafa.webp" alt="…">
         <img data-ing src="flor.webp" data-pos="-.3,-.24,.9,-18" alt=""> … <div class="k-s-texto">…</div> </article> … </section>
     data-pos = x,y a partir do centro (fração da largura/altura), escala, giro; escala > 1.1 = perto da câmera (fica desfocado). Arte: garrafa 1 com jarvis-imagem, as outras com --referencia. */
  KIT.sabores = () => $$("[data-sabores]").forEach((sec) => {
    const its = $$(":scope > [data-sabor]", sec); if (its.length < 2 || sec.kSab) return; sec.kSab = 1; sec.classList.add("k-sabores");
    const fundo = document.createElement("div"); fundo.className = "k-s-fundo"; fundo.setAttribute("aria-hidden", "true"); sec.prepend(fundo);
    const ings = its.map((it) => $$("[data-ing]", it).map((el) => { const [x, y, s, g] = (el.dataset.pos || "0,0,1,0").split(",").map(Number); el.classList.add("k-s-ing"); el.setAttribute("aria-hidden", "true"); if (s > 1.1) el.style.filter = `blur(${Math.min(12, (s - 1) * 9).toFixed(1)}px)`; return { el, x: x || 0, y: y || 0, s: s || 1, g: g || 0, k: 1, px: 0, py: 0 }; }));
    const nav = document.createElement("div"); nav.className = "k-s-nav"; nav.setAttribute("role", "group"); nav.setAttribute("aria-label", sec.dataset.rotulo || "Variação");
    let at = 0, ocupado = false, relogio = null, visivel = false; const parar = () => { clearInterval(relogio); relogio = null; };
    const bts = its.map((it, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = it.dataset.sabor; b.addEventListener("click", () => { parar(); ir(i, i > at ? 1 : -1); }); nav.append(b); return b; });
    nav.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); parar(); ir((at + d + its.length) % its.length, d); bts[(at + its.length) % its.length]?.focus(); });
    const seta = (d, txt) => { const b = document.createElement("button"); b.type = "button"; b.className = "k-s-seta " + (d < 0 ? "k-s-ant" : "k-s-prox"); b.setAttribute("aria-label", txt); b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`; b.addEventListener("click", () => { parar(); ir((at + d + its.length) % its.length, d); }); return b; };
    const conta = document.createElement("div"); conta.className = "k-s-conta"; conta.setAttribute("aria-hidden", "true"); sec.append(nav, seta(-1, sec.dataset.anterior || "Anterior"), seta(1, sec.dataset.proximo || "Próximo"), conta);
    const viva = document.createElement("p"); viva.className = "k-so-leitor"; viva.setAttribute("aria-live", "polite"); sec.append(viva);
    const pinta = (i) => { const it = its[i]; sec.style.setProperty("--k-cor", it.dataset.cor || "#eee"); sec.style.setProperty("--k-tinta", it.dataset.tinta || "#111"); if ("pintaPagina" in sec.dataset) { document.documentElement.style.setProperty("--k-cor", it.dataset.cor || "#eee"); document.documentElement.style.setProperty("--k-tinta", it.dataset.tinta || "#111"); } conta.textContent = String(i + 1).padStart(2, "0") + " / " + String(its.length).padStart(2, "0"); bts.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); sec.dataset.agora = it.dataset.sabor; };
    const ativa = (i) => its.forEach((x, k) => { x.classList.toggle("k-ativo", k === i); x.classList.remove("k-saindo"); if (k === i) x.removeAttribute("inert"); else x.setAttribute("inert", ""); x.setAttribute("aria-hidden", String(k !== i)); });
    const poe = (q) => { q.el.style.transform = `translate(-50%,-50%) translate(${(q.x * q.k * sec.clientWidth).toFixed(1)}px,${(q.y * q.k * sec.clientHeight).toFixed(1)}px) rotate(${(q.g * q.k).toFixed(1)}deg) scale(${(q.s * Math.min(1, .35 + .65 * q.k)).toFixed(3)})`; };
    /* data-vizinhos (estudo 9, 27/11/2026): carrossel de embalagens; o anterior e o próximo ficam MENORES nas laterais (clicáveis) e, na troca, cada embalagem anda até o novo lugar (lateral → centro cresce, centro → lateral encolhe) enquanto a cor nova abre em círculo do lado de onde ela vem. */
    const vz = "vizinhos" in sec.dataset ? its.map((it, k) => { const p = it.querySelector(".k-s-produto"); if (!p) return null; const c = p.cloneNode(true); c.removeAttribute("id"); c.classList.remove("k-s-produto"); c.classList.add("k-s-viz"); c.removeAttribute("role"); c.setAttribute("aria-hidden", "true"); if (c.tagName === "IMG") c.alt = ""; c.addEventListener("click", () => { if (k === at) return; parar(); const o = (k - at + its.length) % its.length; ir(k, o <= its.length / 2 ? 1 : -1); }); sec.append(c); return c; }) : null;
    if (vz) sec.classList.add("k-s-vizinhos");
    /* data-vizinhos="arco" (estudo 20, 27/11/2026): TODAS as variações num leque em arco (roda-gigante vista de frente); a do centro sobe e cresce, as outras inclinam seguindo a curva; na troca o leque inteiro gira pela curva (não em linha reta). Clicar em qualquer uma gira até ela. */
    const arco = vz && sec.dataset.vizinhos === "arco"; if (arco) sec.classList.add("k-s-arco");
    const noArco = (c, o) => { const w = sec.clientWidth, h = sec.clientHeight, cel = w < 700, lim = cel ? 2 : 3, a = o * (cel ? 14 : +(sec.dataset.passo || 9)) * Math.PI / 180, Rr = cel ? Math.min(h * .9, w * 2.2) : Math.max(h * 1.25, w * .5), ab = Math.abs(o);
      gsap.set(c, { x: Math.sin(a) * Rr, y: (1 - Math.cos(a)) * Rr - h * .04 * Math.max(0, 1 - ab), rotate: a * 180 / Math.PI, scale: Math.max(.3, 1 - (cel ? .4 : .3) * Math.min(1, ab) - .05 * Math.max(0, ab - 1)), opacity: ab > lim + .5 ? 0 : ab > lim ? (lim + .5 - ab) * 2 : 1, zIndex: 10 - Math.round(ab) }); c._o = o; };
    const lugarArco = (k, dur) => { const n = its.length; vz.forEach((c, j) => { if (!c) return; let o = (j - k + n) % n; if (o > n / 2) o -= n; const de = c._o ?? o; c.style.pointerEvents = o === 0 ? "none" : "auto"; c.style.cursor = o === 0 ? "" : "pointer";
      if (!dur || R || Math.abs(o - de) > n / 2) { gsap.killTweensOf(c._t || {}); noArco(c, o); return; } const t = (c._t = { o: de }); gsap.to(t, { o, duration: dur, ease: "power3.inOut", overwrite: true, onUpdate: () => noArco(c, t.o) }); }); };
    const lugar = (k, dur) => { if (!vz) return; if (arco) return lugarArco(k, dur); const n = its.length, w = sec.clientWidth, h = sec.clientHeight, cel = w < 700; vz.forEach((c, j) => { if (!c) return; let o = (j - k + n) % n; if (o > n / 2) o -= n; const lado = Math.abs(o) === 1, p = { x: o === 0 ? 0 : Math.sign(o) * (lado ? (cel ? .4 : .33) : .7) * w, y: o === 0 ? 0 : -h * .04, scale: o === 0 ? 1 : lado ? (cel ? .4 : .56) : .3, rotate: o * 6, opacity: Math.abs(o) <= 1 ? 1 : 0, zIndex: o === 0 ? 3 : 2 }; c.style.pointerEvents = lado ? "auto" : "none"; c.style.cursor = lado ? "pointer" : ""; if (dur && !R) gsap.to(c, { ...p, duration: dur, ease: "power3.inOut", overwrite: true }); else gsap.set(c, p); }); };
    const ir = (i, d = 1) => {
      if (i === at || ocupado) return; const de = its[at], para = its[i], ia = ings[at], ib = ings[i]; at = i; pinta(i); lugar(i, 1.15); viva.textContent = para.dataset.sabor;
      if (R) { ativa(i); ib.forEach((q) => { q.k = 1; poe(q); }); fundo.style.background = "none"; return; } ocupado = true;
      para.classList.add("k-ativo"); para.removeAttribute("inert"); de.classList.add("k-saindo"); de.classList.remove("k-ativo");
      const outros = (a) => [...a.children].filter((e) => !e.matches(".k-gigante,.k-s-produto,.k-s-texto,[data-ing]")); /* listas, selos e textos extras do sabor também saem e entram, sem sobrepor */
      const tl = gsap.timeline({ onComplete: () => { ativa(i); gsap.set([...$$(".k-gigante,.k-s-produto,.k-s-texto", de), ...outros(de), ...outros(para)], { clearProps: "opacity,transform" }); fundo.style.clipPath = ""; fundo.style.background = "none"; ocupado = false; } });
      if (outros(de).length) tl.to(outros(de), { opacity: 0, y: -12, duration: .35, ease: "power2.in" }, 0);
      if (outros(para).length) tl.fromTo(outros(para), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, ease: "power3.out" }, .85);
      fundo.style.background = para.dataset.cor || "#eee"; sec.style.setProperty("--k-cor", de.dataset.cor || "#eee");
      tl.fromTo(fundo, { clipPath: `circle(0% at ${d > 0 ? 78 : 22}% 56%)` }, { clipPath: `circle(150% at ${d > 0 ? 78 : 22}% 56%)`, duration: 1.1, ease: "power3.inOut", onComplete: () => sec.style.setProperty("--k-cor", para.dataset.cor || "#eee") }, 0);
      tl.to($$(".k-s-produto", de), { xPercent: -d * 70, rotate: -d * 14, opacity: 0, duration: .7, ease: "power3.in" }, 0).to($$(".k-gigante", de), { xPercent: -d * 25, opacity: 0, duration: .6, ease: "power2.in" }, 0).to($$(".k-s-texto", de), { y: -20, opacity: 0, duration: .4 }, 0);
      ia.forEach((q, n) => tl.to(q, { k: 2.4, duration: .75, ease: "power2.in", onUpdate: () => poe(q) }, n * .03).to(q.el, { opacity: 0, duration: .5 }, .2 + n * .03));
      tl.fromTo($$(".k-s-produto", para), { xPercent: d * 70, rotate: d * 14, opacity: 0 }, { xPercent: 0, rotate: 0, opacity: 1, duration: 1, ease: "power3.out" }, .55).fromTo($$(".k-gigante", para), { xPercent: d * 25, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .95, ease: "power3.out" }, .5).fromTo($$(".k-s-texto", para), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: "power3.out" }, .8);
      ib.forEach((q, n) => { q.k = .15; poe(q); tl.fromTo(q.el, { opacity: 0 }, { opacity: 1, duration: .5 }, .6 + n * .05).to(q, { k: 1, duration: 1.1, ease: "power3.out", onUpdate: () => poe(q) }, .6 + n * .05); });
    };
    pinta(0); ativa(0); lugar(0, 0); ings.forEach((l) => l.forEach(poe)); addEventListener("resize", () => { ings[at].forEach(poe); lugar(at, 0); });
    let sx = null; sec.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; }); sec.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) { parar(); ir((at + (dx < 0 ? 1 : -1) + its.length) % its.length, dx < 0 ? 1 : -1); } });
    if (!R) laco(sec, (dt) => { visivel = true; const am = 1 - Math.exp(-dt * 4); ings[at].forEach((q) => { const z = q.s > 1.1 ? 2.2 : q.s; q.px += (rato.x * 22 * z - q.px) * am; q.py += (rato.y * 14 * z - q.py) * am; q.el.style.translate = `${q.px.toFixed(1)}px ${q.py.toFixed(1)}px`; }); [...$$(".k-s-produto", its[at]), ...(vz && vz[at] ? [vz[at]] : [])].forEach((p) => { p.style.translate = `${(rato.x * -8).toFixed(1)}px ${(rato.y * -6).toFixed(1)}px`; }); });
    visto(sec, (v) => { visivel = v; }); const auto = +(sec.dataset.auto || 0); if (auto && !R) relogio = setInterval(() => { if (visivel && !document.hidden) ir((at + 1) % its.length, 1); }, auto * 1000);
    sec.kSabores = { ir, parar, agora: () => at };
  });

  /* 7. GALERIA 3D: fotos numa ESFERA que gira (arrastar, rolagem) ou num TÚNEL que a câmera atravessa com a rolagem; clicar abre a foto com a legenda.
     <section data-galeria="esfera|tunel" data-tela="3" aria-label="Projekte"> <figure><img src="…" alt="…"><figcaption>Titel · Ort</figcaption></figure> … </section>
     Sem WebGL, sem JS ou com movimento reduzido fica uma grade de fotos. Cliente real: fotos REAIS (trabalhos, imóveis, pratos). */
  KIT.galeria = () => $$("[data-galeria]").forEach((sec) => { try {
    if (sec.kGal) return; sec.kGal = 1; const tipo = sec.dataset.galeria === "tunel" ? "tunel" : "esfera", figs = $$(":scope > figure", sec); sec.classList.add("k-galeria");
    if (R || !window.THREE || figs.length < 4) return; const cv = document.createElement("canvas"); cv.className = "k-g-tela"; cv.dataset.kExtra = "1"; cv.dataset.semArrastar = "1"; cv.setAttribute("aria-hidden", "true");
    let rd; try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return; }
    sec.prepend(cv); sec.classList.add("k-g-3d"); rd.setPixelRatio(Math.min(devicePixelRatio, TOQUE ? 1.5 : 2)); rd.outputColorSpace = THREE.SRGBColorSpace;
    const ce = new THREE.Scene(), ca = new THREE.PerspectiveCamera(tipo === "tunel" ? 64 : 34, 1, .05, 300), grupo = new THREE.Group(); ce.add(grupo);
    const fsh = `uniform sampler2D map; uniform vec2 asp; uniform float luz, op, raio; varying vec2 vUv; float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main(){ vec2 p = (vUv - .5) * asp; float a = 1. - smoothstep(-.006, .006, rr(p, asp * .5, raio)); vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * luz, a * op); if (gl_FragColor.a < .01) discard;
      #include <colorspace_fragment>
      }`, vsh = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
    const ld = new THREE.TextureLoader(), geo = new THREE.PlaneGeometry(1, 1), M = tipo === "esfera" ? Math.max(figs.length, 84) : Math.max(figs.length, 42), RAD = 3.2, GAP = .95, cards = [];
    const tex = figs.map((f, k) => { const im = f.querySelector("img"), t = ld.load(im.currentSrc || im.src, (tx_) => { const a = tx_.image.width / tx_.image.height; cards.forEach((m) => { if (m.userData.k === k) { m.material.uniforms.asp.value.set(a, 1); m.scale.x = m.scale.y * a; } }); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
    for (let i = 0; i < M; i++) { const k = i % figs.length, im = figs[k].querySelector("img"), a = (im.naturalWidth && im.naturalHeight) ? im.naturalWidth / im.naturalHeight : .8, al = tipo === "esfera" ? .98 : 1.05;
      const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex[k] }, asp: { value: new THREE.Vector2(a, 1) }, luz: { value: 1 }, op: { value: 1 }, raio: { value: .06 } }, vertexShader: vsh, fragmentShader: fsh, transparent: true, depthWrite: false });
      const m = new THREE.Mesh(geo, mat); m.scale.set(al * a, al, 1); m.userData = { k, quer: 1, luz: 1 };
      if (tipo === "esfera") { const y = 1 - (i + .5) / M * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; m.position.set(Math.cos(th) * r * RAD, y * RAD, Math.sin(th) * r * RAD); m.lookAt(m.position.clone().multiplyScalar(2)); }
      else { const ang = i * 1.0472 + (i % 2) * .5, z = -i * GAP; m.position.set(Math.cos(ang) * 2.3, Math.sin(ang) * 1.5, z); m.lookAt(0, 0, z + .6); }
      grupo.add(m); cards.push(m); }
    let W = 0, H = 0, suja = true; const tam = () => { const r = sec.getBoundingClientRect(); if (r.width === W && r.height === H) return; W = r.width; H = r.height; rd.setSize(W, H, false); ca.aspect = W / H; ca.updateProjectionMatrix(); suja = true; }; new ResizeObserver(tam).observe(sec); tam();
    const st = { p: 0, arr: 0, arrY: 0, vel: 0, velY: 0, mx: 0, my: 0, hov: -1 }; let px = null, py = 0, andou = 0;
    cv.addEventListener("pointerdown", (e) => { px = e.clientX; py = e.clientY; andou = 0; if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId); cv.classList.add("k-pega"); });
    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); st.ponto = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); if (px === null) return; const dx = e.clientX - px, dy = e.clientY - py; andou += Math.abs(dx) + Math.abs(dy); px = e.clientX; py = e.clientY; if (tipo === "esfera") { st.vel = dx * .006; st.velY = dy * .004; st.arr += st.vel; st.arrY = cl(st.arrY + st.velY, -.6, .6); } else { st.vel = dx * .003; st.arr += st.vel; } suja = true; });
    const ray = new THREE.Raycaster(), foco = document.createElement("div"); foco.className = "k-g-foco"; foco.setAttribute("role", "dialog"); foco.setAttribute("aria-modal", "true"); foco.innerHTML = '<button type="button" class="k-g-fechar" aria-label="Schliessen">&times;</button><figure></figure>'; document.body.append(foco);
    const fechar = () => { foco.classList.remove("k-aberto"); foco.querySelector("figure").innerHTML = ""; }; foco.querySelector("button").addEventListener("click", fechar); foco.addEventListener("click", (e) => { if (e.target === foco) fechar(); }); addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
    foco.querySelector("button").setAttribute("aria-label", sec.dataset.fechar || "Fechar");
    const abrir = (k) => { const f = figs[k].cloneNode(true); f.querySelector("img").loading = "eager"; foco.querySelector("figure").replaceWith(f); foco.classList.add("k-aberto"); foco.querySelector("button").focus(); };
    cv.addEventListener("pointerup", (e) => { cv.classList.remove("k-pega"); const clique = andou < 6; px = null; if (!clique) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), ca); const h = ray.intersectObjects(cards)[0]; if (h && h.object.material.uniforms.op.value > .5) abrir(h.object.userData.k); });
    cv.addEventListener("pointerleave", () => { st.ponto = null; }); cv.style.touchAction = "pan-y";
    const telas = +(sec.dataset.tela || (tipo === "tunel" ? 4 : 2)); if (telas > 1) ScrollTrigger.create({ trigger: sec, start: "top top", end: () => "+=" + innerHeight * (telas - 1), pin: true, pinSpacing: true, scrub: true, invalidateOnRefresh: true, onUpdate: (s) => { st.p = s.progress; suja = true; } });
    else ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "bottom top", onUpdate: (s) => { st.p = s.progress; suja = true; } });
    const vv = new THREE.Vector3(), cam = new THREE.Vector3(); let ag = null, ant = 0, on = false;
    const passo = (dt, t) => { if (px === null) { st.vel *= Math.exp(-dt * 2.2); st.arr += st.vel * dt * 10; } st.mx += (rato.x - st.mx) * Math.min(1, dt * 3); st.my += (rato.y - st.my) * Math.min(1, dt * 3);
      const meta = tipo === "esfera" ? { ry: st.arr + t * .06 + st.p * 2.4, rx: st.arrY + st.my * .12, z: mx(11.6, 8.4, sv(cl(st.p * 1.6))) } : { ry: 0, rx: 0, z: mx(2, -(M - 4) * GAP, st.p) + st.arr };
      if (!ag) ag = { ...meta }; const am = 1 - Math.exp(-dt * 6); for (const n in meta) ag[n] += (meta[n] - ag[n]) * am;
      if (tipo === "esfera") { grupo.rotation.set(ag.rx, ag.ry, 0); grupo.position.x = W > 1000 ? +(sec.dataset.lado ?? .8) : 0; ca.position.set(st.mx * .6, -st.my * .4, ag.z * Math.max(1, .8 / ca.aspect)); ca.lookAt(0, 0, 0); }
      else { ca.position.set(st.mx * .35, -st.my * .25, ag.z); ca.lookAt(st.mx * .5, -st.my * .3, ag.z - 4); }
      ce.updateMatrixWorld(); let hov = -1; if (st.ponto && px === null) { ray.setFromCamera(st.ponto, ca); const h = ray.intersectObjects(cards)[0]; if (h) hov = cards.indexOf(h.object); } cv.style.cursor = hov >= 0 ? "pointer" : "grab";
      cards.forEach((m, i) => { m.getWorldPosition(vv); let o; if (tipo === "esfera") { cam.copy(ca.position).sub(vv).normalize(); o = sv(cl((vv.clone().normalize().dot(cam) + .05) / .5)); } else { const d = ag.z - vv.z; o = sv(cl((d - .2) / 1.2)) * sv(cl(1 - (d - 4) / 16)); } const u = m.material.uniforms; u.op.value += (o - u.op.value) * am; u.luz.value += ((i === hov ? 1.12 : 1) - u.luz.value) * am; m.renderOrder = Math.round(-vv.distanceTo(ca.position) * 100); });
      rd.render(ce, ca); };
    const q = (t) => { if (!on) return; requestAnimationFrame(q); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; passo(dt, t / 1000); };
    visto(sec, (v) => { if (v === on) return; on = v; if (v) requestAnimationFrame((t) => { ant = t; q(t); }); }); passo(.016, 0); cv.dataset.pronto = "1"; sec.kGaleria = { abrir, fechar, estado: () => ({ ...ag }) };
  } catch (e) { console.info("galeria 3D desligada:", e.message); sec.classList.remove("k-g-3d"); } });

  /* 8. PARTÍCULAS: milhares de pontos formam o objeto (ou o logo) quando a seção aparece, fogem do mouse e se desfazem ao rolar.
     <figure data-particulas data-passo="3" data-brilho> <img src="objeto-recortado.webp" alt="…"> </figure>   (o img fica como plano B; fundo transparente ou objeto claro sobre preto) */
  KIT.particulas = () => $$("[data-particulas]").forEach(async (box) => { try {
    if (box.kPar) return; box.kPar = 1; const img = box.querySelector("img"); if (R || !window.THREE || !img) return; box.classList.add("k-particulas");
    if (!img.complete || !img.naturalWidth) await new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }); if (!img.naturalWidth) return;
    const L = 380, k = L / Math.max(img.naturalWidth, img.naturalHeight), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k), sp = +(box.dataset.passo || (TOQUE ? 4 : 3));
    const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h; const tx = tmp.getContext("2d", { willReadFrequently: true }); tx.drawImage(img, 0, 0, w, h); let px; try { px = tx.getImageData(0, 0, w, h).data; } catch (e) { return; }
    /* Opcionais (estudo 18, 27/11): data-volume=".5" (nuvem com profundidade: cúpula + casca de trás; gira com o mouse) · data-cores="#d9a441|#8b6cf0|#fff" (degradê por luz em vez da cor da foto)
       · data-acende (o cursor acende os pontos em branco, como um pincel de luz) · data-espalha (rola numa seção alta com o objeto sticky: vira de 3/4 para frente, a câmera aproxima e a nuvem
       se desfaz em fragmentos pela tela inteira; a seção recebe --esp 0→1 para trocar o texto) · data-lado=".45,0" / data-lado-celular="0,.35" (tira a nuvem do centro, em meias-telas; volta ao centro ao espalhar). */
    const al = [], ini = [], co = [], rn = [], cp = [], asp = w / h, fixa = box.dataset.cor ? new THREE.Color(box.dataset.cor) : null, vol = +(box.dataset.volume || 0), cores = box.dataset.cores ? box.dataset.cores.split("|").map((c) => new THREE.Color(c.trim())) : null;
    for (let y = 0; y < h; y += sp) for (let x = 0; x < w; x += sp) { const i = (y * w + x) * 4, a = px[i + 3], lu = (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11) / 255; if (a < 110 || (a > 250 && lu < .07)) continue;
      const nx = (x / w - .5) * asp, ny = -(y / h - .5), r2 = Math.min(1, (nx / (asp * .5)) ** 2 + (ny / .5) ** 2), z = vol ? (Math.sqrt(1 - r2) * .5 + (lu - .5) * .2 + (Math.random() - .5) * .06) * vol * (Math.random() < .35 ? -1 : 1) : 0;
      al.push(nx, ny, z); const th = Math.random() * 6.283, ph = Math.acos(Math.random() * 2 - 1), rr = 1.2 + Math.random() * 1.6; ini.push(Math.sin(ph) * Math.cos(th) * rr * asp, Math.sin(ph) * Math.sin(th) * rr, Math.cos(ph) * rr * .6);
      cp.push(Math.random() - .5, Math.random() - .5, Math.random() * 2 - 1);
      if (cores) { const t = cl(lu * .9 + (Math.random() - .5) * .35) * (cores.length - 1), k0 = Math.min(cores.length - 2, Math.floor(t)), c = cores[k0].clone().lerp(cores[k0 + 1], t - k0); co.push(c.r, c.g, c.b); }
      else if (fixa) co.push(fixa.r, fixa.g, fixa.b); else co.push(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255); rn.push(Math.random()); }
    if (al.length < 50) return; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(al, 3)); g.setAttribute("ini", new THREE.Float32BufferAttribute(ini, 3)); g.setAttribute("cor", new THREE.Float32BufferAttribute(co, 3)); g.setAttribute("rnd", new THREE.Float32BufferAttribute(rn, 1)); g.setAttribute("campo", new THREE.Float32BufferAttribute(cp, 3));
    const cv = document.createElement("canvas"); cv.className = "k-p-tela"; cv.dataset.kExtra = "1"; cv.dataset.semArrastar = "1"; cv.setAttribute("aria-hidden", "true"); let rd; try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true }); } catch (e) { return; } box.append(cv);
    const dpr = Math.min(devicePixelRatio, TOQUE ? 1.5 : 2); rd.setPixelRatio(dpr); const ce = new THREE.Scene(), ca = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    const u = { prog: { value: 0 }, tempo: { value: 0 }, tam: { value: sp / h * 1.45 }, escala: { value: 400 }, rato: { value: new THREE.Vector2(9, 9) }, forca: { value: 0 }, acende: { value: "acende" in box.dataset ? 1 : 0 }, esp: { value: 0 }, vista: { value: new THREE.Vector2(2, 2) } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: "brilho" in box.dataset ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec3 ini; attribute vec3 cor; attribute float rnd; attribute vec3 campo; uniform float prog, tempo, tam, escala, forca, esp; uniform vec2 rato, vista; varying vec3 vC; varying float vA, vF;
        void main(){ float t = clamp(prog * 1.35 - rnd * .35, 0., 1.); t = t * t * (3. - 2. * t); vec3 p = mix(ini, position, t); p.xy += vec2(sin(tempo * 1.3 + rnd * 40.), cos(tempo * 1.1 + rnd * 31.)) * .0035;
          vec4 w = modelMatrix * vec4(p, 1.); float e = clamp(esp * 1.4 - rnd * .4, 0., 1.); e = e * e * (3. - 2. * e);
          w.xyz = mix(w.xyz, vec3(campo.xy * vista * 1.1 + vec2(sin(tempo * .3 + rnd * 20.), cos(tempo * .25 + rnd * 17.)) * .04, campo.z), e);
          vec2 d = w.xy - rato; float l = length(d); float f = smoothstep(.15, 0., l) * forca; w.xy += normalize(d + 1e-5) * f * .085; w.z += f * .1; vC = cor; vA = t; vF = f;
          gl_Position = projectionMatrix * viewMatrix * w; gl_PointSize = max(1., tam * escala * (.55 + rnd * .9) * (1. + f * .6) * (1. - e * .4)); }`,
      fragmentShader: "uniform float acende; varying vec3 vC; varying float vA, vF; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; float k = vF * acende; gl_FragColor = vec4(mix(vC, vec3(1.), k * .9), smoothstep(.5, .08, d) * min(1., (.25 + .75 * vA) * (1. + k))); }" });
    const pts = new THREE.Points(g, mat); ce.add(pts); let W = 0, H = 0, VW = 1, VH = 1, base = 400; const tam = () => { const r = cv.getBoundingClientRect(), bx = box.getBoundingClientRect(); if (r.width === W && r.height === H) return; W = r.width; H = r.height; rd.setSize(W, H, false); VH = Math.max(1.12, asp * 1.12 / (bx.width / bx.height)) * H / bx.height; VW = VH * W / H; Object.assign(ca, { left: -VW / 2, right: VW / 2, top: VH / 2, bottom: -VH / 2 }); ca.updateProjectionMatrix(); base = H * dpr / VH; u.escala.value = base; }; new ResizeObserver(tam).observe(box); tam();
    let dentro = false; const mz = { x: 0, y: 0 }; box.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mz.x = (e.clientX - r.left) / r.width - .5; mz.y = (e.clientY - r.top) / r.height - .5; u.rato.value.set(mz.x * VW / ca.zoom, -mz.y * VH / ca.zoom); dentro = true; }); box.addEventListener("pointerleave", () => { dentro = false; mz.x = mz.y = 0; });
    const ent = { v: 0 }; ScrollTrigger.create({ trigger: box, start: "top 75%", once: true, onEnter: () => gsap.to(ent, { v: 1, duration: 2.6, ease: "power2.inOut" }) });
    const sec = "espalha" in box.dataset ? (box.closest("[data-tela]") || box.parentElement) : null;
    laco(box, (dt, t) => { const am = Math.min(1, dt * 4); let giro = 0;
      if (sec) { const s = sec.getBoundingClientRect(), pg = cl(-s.top / Math.max(1, s.height - innerHeight)), es = sv(cl((pg - .45) / .45)); giro = mx(-.55, 0, sv(cl(pg / .4)));
        ca.zoom += (1 + .45 * sv(cl((pg - .15) / .5)) - ca.zoom) * am; ca.updateProjectionMatrix(); u.esp.value = es; u.vista.value.set(VW / ca.zoom, VH / ca.zoom); u.prog.value = ent.v; sec.style.setProperty("--esp", es.toFixed(3)); box.dataset.esp = es.toFixed(2); }
      else { const r = box.getBoundingClientRect(), sai = cl((innerHeight * .35 - r.top - r.height * .5) / (r.height * .7)); u.prog.value = ent.v * (1 - sai * .95); }
      const ld = ((innerWidth < 760 && box.dataset.ladoCelular) || box.dataset.lado || "0,0").split(",").map(Number), fica = 1 - (sec ? +u.esp.value : 0); pts.position.set((ld[0] || 0) * VW * .5 / ca.zoom * fica, (ld[1] || 0) * VH * .5 / ca.zoom * fica, 0);
      if (vol) { pts.rotation.y += (giro + mz.x * .7 + Math.sin(t * .25) * .12 - pts.rotation.y) * am; pts.rotation.x += (mz.y * .35 - pts.rotation.x) * am; }
      u.escala.value = base * ca.zoom; u.tempo.value = t; u.forca.value += ((dentro ? 1 : 0) - u.forca.value) * Math.min(1, dt * 5); rd.render(ce, ca); box.dataset.prog = u.prog.value.toFixed(2); });
    box.classList.add("k-p-ativo"); cv.dataset.pronto = "1";
  } catch (e) { console.info("partículas desligadas:", e.message); } });

  KIT.iniciar = () => { KIT.rolagem(); for (const f of ["gigante", "texto", "entra", "ima", "inclina", "conta", "comparar", "trilho", "some", "sequencia", "estados", "voo", "viajante", "camadas", "poeira", "giro", "sabores", "galeria", "particulas"]) KIT[f](); document.documentElement.classList.add("k-pronto"); addEventListener("load", () => ScrollTrigger.refresh()); };
  window.KIT = KIT;
})();
