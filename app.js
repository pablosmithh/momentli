/* Momentli · Seite: Sprachen, Auswahl, Demo-Film, Studio mit Stimme und Untertiteln. */
KIT.iniciar();
const REDUZ = matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = window.TEXTE, V = window.VORLAGEN;
const WER = ["partner", "mama", "papa", "grosseltern", "freund", "kind"];
const ANL = ["geburtstag", "jahrestag", "hochzeit", "valentin", "weihnachten", "danke"];
const FILM_ANLASS = {geburtstag: "geburtstag", jahrestag: "jahrestag", hochzeit: "hochzeit", valentin: "jahrestag", weihnachten: "weihnachten", danke: "eltern"};
const STANDARD_ANLASS = {partner: "jahrestag", mama: "geburtstag", papa: "geburtstag", grosseltern: "danke", freund: "geburtstag", kind: "geburtstag"};
const MUSIK = {gefuehl: document.getElementById("musikGefuehl"), freude: document.getElementById("musikFreude")};
const DESIGNS = ["liebe", "hochzeit", "fest", "natal", "familie"];
const DESIGN_ANLASS = {geburtstag: "fest", jahrestag: "liebe", hochzeit: "hochzeit", valentin: "liebe", weihnachten: "natal", danke: "familie"};
const st = {thema: "liebe", themaFix: false, sprache: "en", filmSprache: "en", filmSpracheFix: false, wer: "partner", anlass: "jahrestag", stimme: "w", variante: 0, musik: "gefuehl", fotos: [], schritt: 0, textEigen: false};
const lese = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

/* ===== Sprache der Seite ===== */
function setzeSprache(l) {
  st.sprache = T[l] ? l : "en"; const t = T[st.sprache]; document.documentElement.lang = st.sprache; merke("momentli-sprache", st.sprache);
  const wert = (k) => k.split(".").reduce((o, p) => o && o[p], t);
  document.querySelectorAll("[data-t]").forEach((e) => { const v = wert(e.dataset.t); if (v != null) e.textContent = v; });
  document.querySelectorAll("[data-th]").forEach((e) => { const v = t[e.dataset.th]; if (v != null) e.innerHTML = v; });   // nur eigene Texte mit <em>/<b>
  document.querySelectorAll(".sprachen button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === st.sprache ? "true" : "false"));
  film.marke = {en: "PREVIEW · MOMENTLI", pt: "PRÉVIA · MOMENTLI", es: "VISTA PREVIA · MOMENTLI", de: "VORSCHAU · MOMENTLI"}[st.sprache];
  baueChips(); if (!st.filmSpracheFix) setzeFilmSprache(st.sprache, false); zeigeFotoZahl();
}
document.querySelectorAll(".sprachen button").forEach((b) => b.addEventListener("click", () => setzeSprache(b.dataset.l)));

/* ===== Auswahl: für wen + Anlass (im Hero und im Studio, synchron) ===== */
function chip(box, liste, art, aktiv, namen) {
  box.innerHTML = ""; liste.forEach((k) => { const b = document.createElement("button"); b.type = "button"; b.dataset[art] = k; b.textContent = namen[k]; b.setAttribute("aria-pressed", k === aktiv ? "true" : "false"); box.appendChild(b); });
}
function baueChips() {
  const t = T[st.sprache];
  ["heroWer", "studioWer"].forEach((id) => chip(document.getElementById(id), WER, "w", st.wer, t.W));
  ["heroAnlass", "studioAnlass"].forEach((id) => chip(document.getElementById(id), ANL, "a", st.anlass, t.A));
  chip(document.getElementById("studioDesign"), DESIGNS, "d", st.thema, t.D);
}
document.addEventListener("click", (e) => {
  const w = e.target.closest("[data-w]"), a = e.target.closest("[data-a]");
  if (w) { st.wer = w.dataset.w; st.anlass = STANDARD_ANLASS[st.wer]; st.textEigen = false; beispielGeladen = beispielSet().filter((i) => i.naturalWidth); baueChips(); neueVorlage(); }
  if (a) { st.anlass = a.dataset.a; st.textEigen = false; if (!st.themaFix) st.thema = DESIGN_ANLASS[st.anlass]; baueChips(); neueVorlage(); }
  if (w && !st.themaFix) { st.thema = DESIGN_ANLASS[st.anlass]; baueChips(); aktualisiere(); }
  const d = e.target.closest("[data-d]"), g = e.target.closest("[data-design]");
  if (d) { st.thema = d.dataset.d; st.themaFix = true; baueChips(); pos = 0; aktualisiere(); }
  if (g) { st.thema = g.dataset.design; st.themaFix = true; const anl = {natal: "weihnachten", fest: "geburtstag", hochzeit: "hochzeit", familie: "danke", liebe: "jahrestag"}[st.thema]; if (DESIGN_ANLASS[st.anlass] !== st.thema) { st.anlass = anl; st.textEigen = false; neueVorlage(); } baueChips(); pos = 0; aktualisiere(); geh(st.fotos.length >= 3 ? 2 : 0); springe("#studio"); }
});
document.getElementById("los").addEventListener("click", () => { geh(1); springe("#studio"); });
document.getElementById("weihnachtBt").addEventListener("click", () => { st.anlass = "weihnachten"; st.wer = st.wer === "partner" ? "mama" : st.wer; baueChips(); neueVorlage(); });
const springe = (s) => { const el = document.querySelector(s); const y = el.getBoundingClientRect().top + scrollY - 70; window.KIT && KIT.lenis ? KIT.lenis.scrollTo(y, {duration: 1.2}) : scrollTo({top: y, behavior: "smooth"}); };


/* ===== STUDIO ===== */
const cv = document.getElementById("studioFilm"), film = new Karte(cv, {breite: 720, hoehe: 1280}), tel = document.getElementById("studioTelefon");
const eName = document.getElementById("eName"), eVon = document.getElementById("eVon"), eText = document.getElementById("eText");
const geladen = (imgs) => Promise.all(imgs.map((i) => i.complete ? (i.naturalWidth ? i : null) : new Promise((r) => { i.addEventListener("load", () => r(i), {once: true}); i.addEventListener("error", () => r(null), {once: true}); })));
const fontsBereit = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 60px "Instrument Serif"'), document.fonts.load('italic 400 60px "Instrument Serif"'), document.fonts.load('600 30px Outfit'), document.fonts.load('400 60px "Pinyon Script"')]).catch(() => {}) : Promise.resolve();
const beispielSet = () => [...document.querySelectorAll(`#bilder img[data-set="${st.wer === "partner" ? "partner" : "familie"}"]`)];

const platzhalter = () => ({partner: "Luca", freund: "Sam", kind: "Lina"})[st.wer] || T[st.filmSprache].W[st.wer];
function vorlage() { const v = V[st.anlass][st.filmSprache]; return v[st.variante % v.length]; }
function neueVorlage() { if (st.textEigen) { aktualisiere(); return; } const [, , zeilen] = vorlage(); eName.placeholder = platzhalter(); eText.value = zeilen.map((z) => z.replace("{to}", eName.value || eName.placeholder)).join("\n"); aktualisiere(); }
document.getElementById("neuText").addEventListener("click", () => { st.variante++; st.textEigen = false; neueVorlage(); });
eText.addEventListener("input", () => { st.textEigen = true; aktualisiere(); });
eName.addEventListener("input", () => { if (!st.textEigen) neueVorlage(); else aktualisiere(); });
eVon.addEventListener("input", aktualisiere);
function setzeFilmSprache(l, fix) { st.filmSprache = l; if (fix) st.filmSpracheFix = true; document.querySelectorAll("#filmSprache button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fl === l ? "true" : "false")); st.textEigen = false; neueVorlage(); }
document.querySelectorAll("#filmSprache button").forEach((b) => b.addEventListener("click", () => setzeFilmSprache(b.dataset.fl, true)));
document.querySelectorAll("#stimmeWahl button").forEach((b) => b.addEventListener("click", () => { st.stimme = b.dataset.st; document.querySelectorAll("#stimmeWahl button").forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false")); aktualisiere(); }));
document.querySelector('#stimmeWahl [data-st="w"]').setAttribute("aria-pressed", "true");
document.querySelectorAll("#musikwahl button").forEach((b) => b.addEventListener("click", () => { const war = laeuft; if (laeuft) stopp(); st.musik = b.dataset.musik; document.querySelectorAll("#musikwahl button").forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false")); if (war) start(); }));

// Fotos
const raster = document.getElementById("raster"), zahl = document.getElementById("fotoZahl"), zuWorten = document.getElementById("zuWorten");
function zeigeFotoZahl() { const t = T[st.sprache], n = st.fotos.length; zahl.textContent = n ? `${n} ${n === 1 ? t.fotos1 : t.fotosN}${n < 5 ? t.min5 : n > 20 ? t.max20 : ""}` : t.keine; zuWorten.disabled = n < 3; }
function zeigeFotos() {
  raster.innerHTML = ""; st.fotos.forEach((img, i) => { const d = document.createElement("div"); d.className = "bild"; d.dataset.i = i;
    d.innerHTML = `<img src="${img.src}" alt=""><span class="nr">${i + 1}</span><div class="aktionen"><button type="button" data-x="links" aria-label="←">‹</button><button type="button" data-x="weg" aria-label="×">×</button><button type="button" data-x="rechts" aria-label="→">›</button></div>`; raster.appendChild(d); });
  zeigeFotoZahl(); aktualisiere();
}
raster.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const i = +b.closest(".bild").dataset.i, F = st.fotos;
  if (b.dataset.x === "weg") F.splice(i, 1); else if (b.dataset.x === "links" && i > 0) [F[i - 1], F[i]] = [F[i], F[i - 1]]; else if (b.dataset.x === "rechts" && i < F.length - 1) [F[i + 1], F[i]] = [F[i], F[i + 1]]; zeigeFotos(); });
function ladeDateien(list) {
  const neu = [...list].filter((f) => f.type.startsWith("image/")).slice(0, 30 - st.fotos.length);
  Promise.all(neu.map((f) => new Promise((r) => { const img = new Image(); img.onload = () => r(img); img.onerror = () => r(null); img.src = URL.createObjectURL(f); }))).then((imgs) => { st.fotos.push(...imgs.filter(Boolean)); zeigeFotos(); });
}
document.getElementById("dateien").addEventListener("change", (e) => ladeDateien(e.target.files));
const ablage = document.getElementById("ablage");
["dragenter", "dragover"].forEach((ev) => ablage.addEventListener(ev, (e) => { e.preventDefault(); ablage.classList.add("drueber"); }));
["dragleave", "drop"].forEach((ev) => ablage.addEventListener(ev, (e) => { e.preventDefault(); ablage.classList.remove("drueber"); }));
ablage.addEventListener("drop", (e) => ladeDateien(e.dataTransfer.files));

// Schritte
const knoepfe = [...document.querySelectorAll(".schrittliste button")];
function geh(n) { if (n >= 2 && st.fotos.length < 3) n = 1; st.schritt = n; for (let i = 0; i < 4; i++) document.getElementById("schritt" + i).hidden = i !== n;
  knoepfe.forEach((b, i) => { if (i === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.classList.toggle("fertig", i < n); }); }
knoepfe.forEach((b) => b.addEventListener("click", () => geh(+b.dataset.schritt)));
document.querySelectorAll("[data-geh]").forEach((b) => b.addEventListener("click", () => geh(+b.dataset.geh)));

// Takt: die Fotos richten sich nach der Stimme (geschätzte Sprechdauer)
let zeilen = [], ini = [];
function takt(anzahl) {
  zeilen = eText.value.split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 6);
  const n = Math.max(1, anzahl || st.fotos.length), dauer = zeilen.map((z) => Math.max(1.8, z.split(/\s+/).length / 2.5 + .5));
  ini = []; let t = film.stimmeAb; const letzte = zeilen.length - 1;
  for (let i = 0; i < letzte; i++) { ini.push(t); t += dauer[i] + .55; }
  const O = Math.max(t + .1, film.intro + n * 2.6), outro = Math.max(4.2, (dauer[letzte] || 3) + 1.6); if (letzte >= 0) ini.push(O + .35);
  const untertitel = zeilen.map((text, i) => ({text, i: ini[i], f: ini[i] + dauer[i] + .15}));
  return {proFoto: (O - film.intro) / n, outro, untertitel};
}
function daten() { const [titel, schluss] = vorlage(); const t = T[st.sprache]; return {anlass: FILM_ANLASS[st.anlass], thema: st.thema, titel, name: eName.value || eName.placeholder, schluss, von: eVon.value ? (st.filmSprache === "pt" ? "Com amor, " : st.filmSprache === "es" ? "Con cariño, " : st.filmSprache === "de" ? "In Liebe, " : "With love, ") + eVon.value : ""}; }
let beispielGeladen = [];   // solange keine eigenen Fotos da sind, zeigt die Vorschau die Beispielfotos
const filmFotos = () => st.fotos.length ? st.fotos : beispielGeladen;
function aktualisiere() { const F = filmFotos(); film.setze(F, daten(), takt(F.length)); if (!laeuft) { pos = Math.min(pos, film.dauer); film.zeichne(pos > .2 ? pos : 0.6); zeigeZeit(); } }

// Stimme der Vorschau: die Browser-Stimme in der Filmsprache
const LOCALE = {en: "en-US", pt: "pt-BR", es: "es-ES", de: "de-DE"};
const FRAU = /samantha|karen|victoria|moira|tessa|serena|luciana|joana|monica|paulina|anna|helena|marlene|petra|female|zira|aria|jenny|francisca|elvira|katja|google (us|uk) english$/i, MANN = /daniel|alex|fred|tom|oliver|thomas|felipe|diego|jorge|juan|markus|yannick|male|guy|david|google .*(männlich|male)/i;
function waehleStimme() {
  const alle = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(st.filmSprache)); if (!alle.length) return null;
  const pref = alle.filter((v) => (st.stimme === "m" ? MANN : FRAU).test(v.name)); const gut = (l) => l.find((v) => /premium|enhanced|natural|neural/i.test(v.name)) || l[0];
  return gut(pref.length ? pref : alle);
}
let gesprochen = new Set();
function sprich(i) { if (st.stimme === "0" || !window.speechSynthesis || !zeilen[i]) return; const u = new SpeechSynthesisUtterance(zeilen[i]); u.lang = LOCALE[st.filmSprache]; const v = waehleStimme(); if (v) u.voice = v; u.rate = .92; u.pitch = st.stimme === "m" ? .9 : 1.05;
  u.onstart = () => tel.classList.add("spricht"); u.onend = () => tel.classList.remove("spricht"); speechSynthesis.speak(u); }

// Abspielen
const spielen = document.getElementById("spielen"), fill = document.getElementById("spurFill"), zeit = document.getElementById("zeit"), spur = document.getElementById("spur");
let laeuft = false, pos = 0, tLetzt = 0;
const audio = () => MUSIK[st.musik];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function zeigeZeit() { fill.style.width = (pos / film.dauer * 100) + "%"; zeit.textContent = `${fmt(pos)} / ${fmt(film.dauer)}`; }
function start() { laeuft = true; spielen.textContent = "❚❚"; if (pos >= film.dauer - .1) pos = 0;
  gesprochen = new Set(ini.map((x, i) => x < pos - .2 ? i : -1).filter((i) => i >= 0)); const a = audio(); a.volume = .55; a.currentTime = pos % (a.duration || 40); a.play().catch(() => {}); tLetzt = performance.now(); }
function stopp() { laeuft = false; spielen.textContent = "▶"; Object.values(MUSIK).forEach((a) => a.pause()); if (window.speechSynthesis) speechSynthesis.cancel(); tel.classList.remove("spricht"); }
spielen.addEventListener("click", () => laeuft ? stopp() : start());
spur.addEventListener("click", (e) => { const r = spur.getBoundingClientRect(); pos = (e.clientX - r.left) / r.width * film.dauer; if (laeuft) { stopp(); start(); } else { film.zeichne(pos); zeigeZeit(); } });
(function bild(now) { requestAnimationFrame(bild); if (!laeuft) return; pos += (now - tLetzt) / 1000; tLetzt = now;
  ini.forEach((x, i) => { if (pos >= x && !gesprochen.has(i)) { gesprochen.add(i); sprich(i); } });
  if (pos >= film.dauer) { pos = film.dauer; stopp(); } film.zeichne(pos); zeigeZeit(); })(performance.now());

// Vorschau als Video speichern (Musik + Untertitel; die Browser-Stimme lässt sich nicht aufnehmen)
const herunter = document.getElementById("herunterladen"), info = document.getElementById("aufnahmeText");
herunter.addEventListener("click", async () => {
  const t = T[st.sprache]; if (!st.fotos.length) { geh(1); return; } if (!window.MediaRecorder || !cv.captureStream) { info.textContent = t.keinRec; return; }
  stopp(); herunter.disabled = true; const merkeStimme = st.stimme; st.stimme = "0";
  const stream = cv.captureStream(30), a = audio();
  try { window._mlCtx = window._mlCtx || new (window.AudioContext || window.webkitAudioContext)(); const ctx = window._mlCtx; await ctx.resume();
    a._ziel = a._ziel || (() => { const q = ctx.createMediaElementSource(a), z = ctx.createMediaStreamDestination(); q.connect(z); q.connect(ctx.destination); return z; })();
    a._ziel.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
  const typ = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x)) || "";
  const rec = new MediaRecorder(stream, typ ? {mimeType: typ, videoBitsPerSecond: 5e6} : {}), teile = [];
  rec.ondataavailable = (e) => e.data.size && teile.push(e.data);
  rec.onstop = () => { const blob = new Blob(teile, {type: rec.mimeType || "video/webm"}), url = URL.createObjectURL(blob), l = document.createElement("a");
    l.href = url; l.download = "momentli-preview." + ((rec.mimeType || "").includes("mp4") ? "mp4" : "webm"); document.body.appendChild(l); l.click(); l.remove();
    info.textContent = t.gespeichert + " " + t.ohneStimme; herunter.disabled = false; st.stimme = merkeStimme; };
  info.textContent = t.aufnahme; pos = 0; start(); rec.start(250);
  const warte = () => laeuft ? setTimeout(warte, 200) : rec.stop(); setTimeout(warte, 400);
});

// Bestellen (noch ohne Bezahlung)
document.getElementById("bestellen").addEventListener("click", () => {
  const t = T[st.sprache], s = document.getElementById("status"), mail = document.getElementById("eMail").value.trim(), paket = document.querySelector("input[name=paket]:checked").value; s.hidden = false;
  if (paket === "vorschau") { s.textContent = t.st1; return; } if (!/^\S+@\S+\.\S+$/.test(mail)) { s.textContent = t.st2; return; } s.textContent = t.st3;
});

/* ===== Start ===== */
const erste = (lese("momentli-sprache") || (navigator.language || "en").slice(0, 2)).toLowerCase();
Promise.all([geladen(beispielSet()), fontsBereit, geladen([...document.querySelectorAll("#bilder img, #karten img")])]).then(([imgs]) => {
  beispielGeladen = imgs.filter(Boolean); setzeSprache(T[erste] ? erste : "en"); cv.dataset.pronto = "1";
});
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {};
