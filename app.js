/* Momentli · Seite v4: Sprachen, Auswahl, Bestellung in 3 Schritten, Umschlag. Das Studio macht den Film: keine Vorschau im Browser. */
KIT.iniciar();
const T = window.TEXTE, V = window.VORLAGEN;
const WER = ["partner", "ehe", "mama", "papa", "kind", "grosseltern", "freund"];
const ANL = ["geburtstag", "jahrestag", "hochzeit", "valentin", "weihnachten", "danke"];
const STANDARD_ANLASS = {partner: "jahrestag", ehe: "jahrestag", mama: "geburtstag", papa: "geburtstag", kind: "geburtstag", grosseltern: "danke", freund: "geburtstag"};
const SPRACHEN = {en: "English", pt: "Português", es: "Español", de: "Deutsch"};
const FUER = {en: "For", pt: "Para", es: "Para", de: "Für"};
const MAX_FOTOS = 40;
const st = {sprache: "en", filmSprache: "en", filmSpracheFix: false, wer: "partner", anlass: "jahrestag", anlassFix: false, fotos: [], schritt: 0};
const lese = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const $ = (id) => document.getElementById(id);
const eName = $("eName"), eKontakt = $("eKontakt"), status = $("status");

/* ===== Sprache der Seite ===== */
function setzeSprache(l) {
  st.sprache = T[l] ? l : "en"; const t = T[st.sprache]; document.documentElement.lang = st.sprache; merke("momentli-sprache", st.sprache);
  const wert = (k) => k.split(".").reduce((o, p) => o && o[p], t);
  document.querySelectorAll("[data-t]").forEach((e) => { const v = wert(e.dataset.t); if (v != null) e.textContent = v; });
  document.querySelectorAll("[data-th]").forEach((e) => { const v = t[e.dataset.th]; if (v != null) e.innerHTML = v; });   // nur eigene Texte mit <em>/<b>
  document.querySelectorAll(".sprachen button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === st.sprache ? "true" : "false"));
  eKontakt.placeholder = t.kontaktP; if (!st.filmSpracheFix) st.filmSprache = st.sprache;
  zeigeStatus(""); zeigeAlles();
}
document.querySelectorAll(".sprachen button").forEach((b) => b.addEventListener("click", () => setzeSprache(b.dataset.l)));

/* ===== Auswahl: für wen, Anlass, Sprache der Person (im Hero und in der Bestellung, synchron) ===== */
function chip(box, liste, art, aktiv, namen) {
  box.innerHTML = ""; liste.forEach((k) => { const b = document.createElement("button"); b.type = "button"; b.dataset[art] = k; b.textContent = namen[k]; b.setAttribute("aria-pressed", k === aktiv ? "true" : "false"); box.appendChild(b); });
}
function baueChips() {
  const t = T[st.sprache];
  ["heroWer", "studioWer"].forEach((id) => chip($(id), WER, "w", st.wer, t.W));
  ["heroAnlass", "studioAnlass"].forEach((id) => chip($(id), ANL, "a", st.anlass, t.A));
  document.querySelectorAll("#filmSprache button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fl === st.filmSprache ? "true" : "false"));
}
document.addEventListener("click", (e) => {
  const w = e.target.closest("[data-w]"), a = e.target.closest("[data-a]"), fl = e.target.closest("[data-fl]");
  if (w) { st.wer = w.dataset.w; if (!st.anlassFix) st.anlass = STANDARD_ANLASS[st.wer]; }
  if (a) { st.anlass = a.dataset.a; st.anlassFix = true; }
  if (fl) { st.filmSprache = fl.dataset.fl; st.filmSpracheFix = true; }
  if (w || a || fl) zeigeAlles();
});
const springe = (s) => { const el = document.querySelector(s); const y = el.getBoundingClientRect().top + scrollY - 70; window.KIT && KIT.lenis ? KIT.lenis.scrollTo(y, {duration: 1.2}) : scrollTo({top: y, behavior: "smooth"}); };
$("los").addEventListener("click", () => { geh(0); springe("#studio"); });
$("weihnachtBt").addEventListener("click", () => { st.anlass = "weihnachten"; st.anlassFix = true; zeigeAlles(); });
eName.addEventListener("input", () => { zeigeStatus(""); zeigeAlles(); });
eKontakt.addEventListener("input", () => zeigeStatus(""));

/* ===== Fotos: so viele die Person will (kein Minimum) ===== */
const raster = $("raster"), zahl = $("fotoZahl"), zuVersand = $("zuVersand");
const fotoText = (n) => { const t = T[st.sprache]; return `${n} ${n === 1 ? t.fotos1 : t.fotosN}`; };
function zeigeFotoZahl() { const t = T[st.sprache], n = st.fotos.length; zahl.textContent = n ? fotoText(n) + (n >= MAX_FOTOS ? t.max : "") : t.keine; zuVersand.disabled = n < 1; }
function zeigeFotos() {
  raster.innerHTML = ""; st.fotos.forEach((img, i) => { const d = document.createElement("div"); d.className = "bild"; d.dataset.i = i;
    d.innerHTML = `<img src="${img.src}" alt=""><span class="nr">${i + 1}</span><div class="aktionen"><button type="button" data-x="links" aria-label="←">‹</button><button type="button" data-x="weg" aria-label="×">×</button><button type="button" data-x="rechts" aria-label="→">›</button></div>`; raster.appendChild(d); });
  zeigeStatus(""); zeigeAlles();
}
raster.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const i = +b.closest(".bild").dataset.i, F = st.fotos;
  if (b.dataset.x === "weg") F.splice(i, 1); else if (b.dataset.x === "links" && i > 0) [F[i - 1], F[i]] = [F[i], F[i - 1]]; else if (b.dataset.x === "rechts" && i < F.length - 1) [F[i + 1], F[i]] = [F[i], F[i + 1]]; zeigeFotos(); });
function ladeDateien(list) {
  const neu = [...list].filter((f) => f.type.startsWith("image/")).slice(0, MAX_FOTOS - st.fotos.length);
  Promise.all(neu.map((f) => new Promise((r) => { const img = new Image(); img.onload = () => r(img); img.onerror = () => r(null); img.src = URL.createObjectURL(f); }))).then((imgs) => { st.fotos.push(...imgs.filter(Boolean)); zeigeFotos(); });
}
$("dateien").addEventListener("change", (e) => { ladeDateien(e.target.files); e.target.value = ""; });
const ablage = $("ablage");
["dragenter", "dragover"].forEach((ev) => ablage.addEventListener(ev, (e) => { e.preventDefault(); ablage.classList.add("drueber"); }));
["dragleave", "drop"].forEach((ev) => ablage.addEventListener(ev, (e) => { e.preventDefault(); ablage.classList.remove("drueber"); }));
ablage.addEventListener("drop", (e) => ladeDateien(e.dataTransfer.files));

/* ===== Schritte ===== */
const knoepfe = [...document.querySelectorAll(".schrittliste button")];
function geh(n) { if (n >= 2 && !st.fotos.length) n = 1; st.schritt = n; for (let i = 0; i < 3; i++) $("schritt" + i).hidden = i !== n;
  knoepfe.forEach((b, i) => { if (i === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.classList.toggle("fertig", i < n); }); zeigeStatus(""); zeigeAlles(); }
knoepfe.forEach((b) => b.addEventListener("click", () => geh(+b.dataset.schritt)));
document.querySelectorAll("[data-geh]").forEach((b) => b.addEventListener("click", () => geh(+b.dataset.geh)));
function zeigeStatus(text) { status.textContent = text; status.hidden = !text; }

/* ===== Umschlag: Name auf der Karte, Fotos im Umschlag, Siegel mit der Initiale ===== */
const umschlag = $("umschlag"), uName = $("uName"), uFotos = [...document.querySelectorAll(".u-foto")];
const platzhalter = () => ({partner: "Luca", ehe: "Luca", freund: "Sam", kind: "Lina"})[st.wer] || T[st.filmSprache].W[st.wer];
let warZu = false, aufTimer = 0;
function zeigeUmschlag() {
  const t = T[st.sprache], name = eName.value.trim(), n = st.fotos.length, zu = st.schritt === 2;
  umschlag.dataset.anlass = st.anlass; $("uFuer").textContent = FUER[st.filmSprache]; $("uGruss").textContent = V[st.anlass][st.filmSprache][0][0];
  const zeige = name || platzhalter(); uName.textContent = zeige; uName.className = (name ? "" : "leer ") + (zeige.length > 16 ? "laenger" : zeige.length > 9 ? "lang" : "");
  $("uInitiale").textContent = name ? [...name][0].toUpperCase() : "";
  uFotos.forEach((f, i) => { const img = st.fotos[i]; if (img) f.firstChild.src = img.src; f.classList.toggle("da", !!img); });
  if (warZu && !zu) { umschlag.classList.add("aufgehen"); clearTimeout(aufTimer); aufTimer = setTimeout(() => umschlag.classList.remove("aufgehen"), 1500); }
  umschlag.classList.toggle("zu", zu); warZu = zu;
  $("uText").textContent = zu ? t.u3 : n ? `${fotoText(n)} ${t.u2}` : t.u1;
}
const seite = $("umschlagSeite");
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  seite.addEventListener("pointermove", (e) => { const r = seite.getBoundingClientRect(); umschlag.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 12 + "deg"); umschlag.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 9 + "deg"); });
  seite.addEventListener("pointerleave", () => { umschlag.style.setProperty("--ry", "0deg"); umschlag.style.setProperty("--rx", "0deg"); });
}

/* ===== Zusammenfassung und Senden (noch ohne Versand: Momentli ist nicht gestartet) ===== */
function zeigeZusammen() {
  const t = T[st.sprache], dl = $("zusammen"); dl.innerHTML = "";
  [[t.zFuer, `${eName.value.trim() || "…"} · ${t.W[st.wer]}`], [t.zAnlass, t.A[st.anlass]], [t.zSprache, SPRACHEN[st.filmSprache]], [t.zFotos, String(st.fotos.length)]].forEach(([k, v]) => {
    const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = k; dd.textContent = v; d.append(dt, dd); dl.appendChild(d); });
}
const kontaktOk = (k) => /^\S+@\S+\.\S+$/.test(k) || (/^[+\d][\d\s().\/-]+$/.test(k) && k.replace(/\D/g, "").length >= 7);
$("bestellen").addEventListener("click", () => {
  const t = T[st.sprache];
  if (!eName.value.trim()) { geh(0); zeigeStatus(t.stName); eName.focus(); return; }
  if (!st.fotos.length) { geh(1); zeigeStatus(t.stFotos); return; }
  if (!kontaktOk(eKontakt.value.trim())) { zeigeStatus(t.st2); eKontakt.focus(); return; }
  zeigeStatus(t.st3);
});

function zeigeAlles() { baueChips(); eName.placeholder = platzhalter(); zeigeFotoZahl(); zeigeUmschlag(); zeigeZusammen(); }

/* ===== Start ===== */
const erste = (lese("momentli-sprache") || (navigator.language || "en").slice(0, 2)).toLowerCase();
setzeSprache(T[erste] ? erste : "en"); $("studio").dataset.pronto = "1";
