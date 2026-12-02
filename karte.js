/* Momentli · Karten-Motor: ein animierter Gruss wie eine echte Karte (Canvas 2D, 9:16).
   Umschlag mit Wachssiegel (Initiale der Person) → öffnet sich (3 Arten) → Titel → Fotoseiten mit Text auf Papier → Schluss.
   Gleiche Zeit → gleiches Bild (deterministisch): Abspielen, Springen und Aufnehmen stimmen überein.
   Bilder kommen aus <img data-karte="NAME"> in der Seite (damit der Ein-Datei-Export sie mitnimmt). */
(function () {
  const THEMEN = {
    natal:    {oeffnung: "diagonal", bg: "bg-natal", stoff: ["tex-gruen", "tex-bordeaux"], deko: "zweig-natal", dunkel: true,
               papier: "#f7f0e4", tinte: "#5b2a22", teilchen: "schnee", glanzFarbe: "255,226,160"},
    hochzeit: {oeffnung: "klappe", bg: "bg-hochzeit", stoff: ["tex-elfenbein", "tex-elfenbein"], futter: "#efe6d6", deko: "zweig-blumen", dunkel: false, schleier: .82,
               papier: "#fdfaf4", tinte: "#5e503f", teilchen: "licht", glanzFarbe: "255,236,190"},
    liebe:    {oeffnung: "klappe", bg: "bg-liebe", stoff: ["tex-rosa", "tex-rosa"], futter: "#f3d9d2", deko: "zweig-blumen", dunkel: false, schleier: .45,
               papier: "#fff8f4", tinte: "#6e3b36", teilchen: "herzen", glanzFarbe: "255,220,200"},
    fest:     {oeffnung: "tor", bg: "bg-fest", stoff: ["tex-navy", "tex-navy"], schleife: "schleife-navy", dunkel: false, schleier: .35,
               papier: "#fdf7ec", tinte: "#4a3a26", teilchen: "funken", glanzFarbe: "255,228,160"},
    familie:  {oeffnung: "diagonal", bg: "bg-familie", stoff: ["tex-salbei", "tex-elfenbein"], deko: "zweig-blumen", dunkel: false, schleier: .55,
               papier: "#fdfaf3", tinte: "#4f5a43", teilchen: "licht", glanzFarbe: "255,240,200"}
  };
  const VOM_ANLASS = {geburtstag: "fest", jahrestag: "liebe", hochzeit: "hochzeit", weihnachten: "natal", eltern: "familie", baby: "familie"};
  const ZU = 1.1, AUF = 2.2, TITEL = 3.2, PRO_FOTO = 3.2, UEB = .8, OUTRO = 4.6;
  const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const kl = (v) => Math.max(0, Math.min(1, v));
  const ease = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const easeOut = (u) => 1 - Math.pow(1 - u, 3);
  const SCHRIFT = '"Pinyon Script", "Snell Roundhand", cursive', SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Outfit, system-ui, sans-serif';

  class Karte {
    constructor(canvas, opts = {}) {
      this.cv = canvas; this.x = canvas.getContext("2d"); this.W = opts.breite || 720; this.H = opts.hoehe || 1280;
      canvas.width = this.W; canvas.height = this.H; this.wasserzeichen = opts.wasserzeichen !== false;
      this.fotos = []; this.daten = {titel: "", name: "", schluss: "", von: "", anlass: "geburtstag", thema: ""};
      this.proFoto = PRO_FOTO; this.outro = OUTRO; this.untertitel = []; this.bilder = {}; this.muster = {};
      this.puffer = document.createElement("canvas"); this.puffer.width = this.W; this.puffer.height = this.H;
      this.korn = this._korn(); this.rand = Array.from({length: 141}, (_, k) => (h(k + 3) * 2 - 1) * 1.8 + Math.sin(k * .45) * 1.6 + Math.sin(k * .11 + 1) * 3);
      this.ladeBilder(opts.dokument || document);
    }
    ladeBilder(doc) { doc.querySelectorAll("img[data-karte]").forEach((i) => { this.bilder[i.dataset.karte] = i; }); this.muster = {}; }
    _b(n) { const i = this.bilder[n]; return i && i.complete && i.naturalWidth ? i : null; }
    _muster(n) { if (this.muster[n]) return this.muster[n]; const i = this._b(n); if (!i) return null; return (this.muster[n] = this.x.createPattern(i, "repeat")); }
    _korn() { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = h(i * .37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; }

    get thema() { return THEMEN[this.daten.thema] || THEMEN[VOM_ANLASS[this.daten.anlass]] || THEMEN.fest; }
    get oeffnungEnde() { return ZU + AUF; }
    get intro() { return ZU + AUF + TITEL; }                 // ab hier beginnen die Fotos
    get stimmeAb() { return ZU + AUF + .5; }                  // ab hier darf die Stimme sprechen
    get dauer() { return this.intro + Math.max(1, this.fotos.length) * this.proFoto + this.outro; }
    setze(fotos, daten, takt) {
      this.fotos = fotos.filter((i) => i && i.naturalWidth); Object.assign(this.daten, daten || {});
      this.proFoto = (takt && takt.proFoto) || PRO_FOTO; this.outro = (takt && takt.outro) || OUTRO; this.untertitel = (takt && takt.untertitel) || [];
    }

    /* ---------- Bausteine ---------- */
    _cover(img, alpha = 1, zoom = 1, dx = 0, dy = 0, rx = 0, ry = 0, rw = this.W, rh = this.H) {
      if (!img) return; const x = this.x, s = Math.max(rw / img.naturalWidth, rh / img.naturalHeight) * zoom, w = img.naturalWidth * s, hh = img.naturalHeight * s;
      x.save(); x.globalAlpha *= alpha; x.beginPath(); x.rect(rx, ry, rw, rh); x.clip(); x.drawImage(img, rx + (rw - w) / 2 + dx, ry + (rh - hh) / 2 + dy, w, hh); x.restore();
    }
    _grund(t) { const T = this.thema; this._cover(this._b(T.bg), 1, 1.06 + .02 * Math.sin(t * .2), Math.sin(t * .13) * 10, Math.cos(t * .11) * 12);
      if (!this._b(T.bg)) { this.x.fillStyle = T.dunkel ? "#4a1418" : "#efe4d2"; this.x.fillRect(0, 0, this.W, this.H); } }
    _gold(x0, x1, y, t, dunkel) {   // schimmernder Goldverlauf
      const g = this.x.createLinearGradient(x0, y - 40, x1, y + 40), o = (((t * .18) % 1) + 1) % 1;
      const c = dunkel ? ["#f8e3a3", "#d7ac55", "#fff1c4", "#b8862f"] : ["#8a5c1e", "#b98838", "#6d4614", "#a5772f"];
      for (let k = 0; k < 5; k++) g.addColorStop(Math.min(1, ((k / 4) + o) % 1.0001), c[k % 4]);
      return g;
    }
    _schrift(text, y, groesse, opt = {}) {
      const x = this.x, T = this.thema; x.save(); x.textAlign = "center"; x.textBaseline = "middle";
      x.font = `${opt.familie === "serif" ? (opt.kursiv ? "italic " : "") + "400" : opt.familie === "sans" ? "600" : "400"} ${groesse}px ${opt.familie === "serif" ? SERIF : opt.familie === "sans" ? SANS : SCHRIFT}`;
      if (opt.abstand) x.letterSpacing = opt.abstand + "px";
      const zeilen = this._umbruch(text, opt.breite || this.W * .82, x), lh = groesse * (opt.zeile || 1.12), y0 = y - (zeilen.length - 1) * lh / 2;
      x.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
      const helle = T.dunkel || opt.hell;
      x.fillStyle = opt.farbe || this._gold(this.W * .1, this.W * .9, y, opt.t || 0, helle);
      x.shadowColor = helle ? "rgba(40,8,6,.55)" : "rgba(255,250,240,.75)"; x.shadowBlur = opt.schatten == null ? 14 : opt.schatten;
      zeilen.forEach((z, i) => x.fillText(z, this.W / 2, y0 + i * lh)); x.restore(); return zeilen.length * lh;
    }
    _umbruch(t, max, x) { const w = String(t || "").split(/\s+/), out = []; let z = ""; w.forEach((p) => { const n = z ? z + " " + p : p; if (x.measureText(n).width > max && z) { out.push(z); z = p; } else z = n; }); if (z) out.push(z); return out.length ? out : [""]; }
    _stern(px, py, s, a, farbe) {    // Glanzpunkt mit vier Strahlen
      if (a <= .01) return; const x = this.x; x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = a;
      const g = x.createRadialGradient(px, py, 0, px, py, s * 2.2); g.addColorStop(0, `rgba(${farbe},.9)`); g.addColorStop(1, `rgba(${farbe},0)`); x.fillStyle = g; x.fillRect(px - s * 2.2, py - s * 2.2, s * 4.4, s * 4.4);
      x.fillStyle = `rgba(255,255,245,1)`; x.beginPath(); x.moveTo(px, py - s * 2); x.quadraticCurveTo(px, py, px + s * 2, py); x.quadraticCurveTo(px, py, px, py + s * 2); x.quadraticCurveTo(px, py, px - s * 2, py); x.quadraticCurveTo(px, py, px, py - s * 2); x.fill(); x.restore();
    }
    _ring(cx, cy, r, p, t) {         // Glitzerkreis, der sich zeichnet
      if (p <= 0) return; const x = this.x, T = this.thema, N = 220, a0 = -Math.PI * .55;
      x.save(); x.globalCompositeOperation = T.dunkel ? "lighter" : "source-over";
      for (let k = 0; k < N; k++) { const f = k / N; if (f > p) break; const a = a0 + f * Math.PI * 2, j = (h(k) - .5) * 14, rr = r + j, s = .8 + h(k + 9) * 2.2;
        const tw = .55 + .45 * Math.sin(t * 3 + k); x.globalAlpha = (T.dunkel ? .8 : .7) * tw * (1 - Math.max(0, f - p + .06) / .06 * 0);
        x.fillStyle = T.dunkel ? "#ffe6a8" : "#b98a3c"; x.beginPath(); x.arc(cx + Math.cos(a) * rr * 1.0, cy + Math.sin(a) * rr * .82, s, 0, 6.283); x.fill(); }
      x.restore();
      const a = a0 + p * Math.PI * 2; if (p < 1) this._stern(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .82, 7, .9, T.glanzFarbe);
    }
    _teilchen(t, staerke = 1) {
      const x = this.x, W = this.W, H = this.H, T = this.thema, art = T.teilchen; x.save();
      for (let k = 0; k < 46; k++) {
        const a = h(k), b = h(k + 50), c = h(k + 99);
        if (art === "schnee") { const y = ((b * H + t * (36 + c * 46)) % (H + 40)) - 20, xx = a * W + Math.sin(t * .8 + k) * 16; x.globalAlpha = (.35 + c * .5) * staerke; x.fillStyle = "#fff"; x.beginPath(); x.arc(xx, y, 1.5 + c * 3.5, 0, 6.283); x.fill(); }
        else if (art === "herzen" && k % 3 === 0) { const y = H + 30 - ((b * H + t * (24 + c * 30)) % (H + 60)), xx = a * W + Math.sin(t + k) * 20, s = 5 + c * 7;
          x.globalAlpha = (.25 + c * .35) * staerke; x.fillStyle = "#e79a92"; x.beginPath(); x.moveTo(xx, y + s * .3); x.bezierCurveTo(xx, y - s * .3, xx - s, y - s * .3, xx - s, y + s * .2); x.bezierCurveTo(xx - s, y + s * .7, xx, y + s, xx, y + s * 1.2); x.bezierCurveTo(xx, y + s, xx + s, y + s * .7, xx + s, y + s * .2); x.bezierCurveTo(xx + s, y - s * .3, xx, y - s * .3, xx, y + s * .3); x.fill(); }
        else { const y = ((b * H + t * (art === "funken" ? 22 + c * 30 : 8)) % (H + 20)) - 10, xx = a * W + Math.sin(t * .5 + k) * 12, tw = .5 + .5 * Math.sin(t * (2 + c * 3) + k * 1.7);
          if (k % 4 === 0) this._stern(xx, y, 2 + c * 3, tw * .8 * staerke, T.glanzFarbe);
          else { x.globalAlpha = tw * .7 * staerke; x.fillStyle = T.dunkel ? "#ffe2a0" : "#d6ad5f"; x.beginPath(); x.arc(xx, y, .8 + c * 1.6, 0, 6.283); x.fill(); } }
      }
      x.restore();
    }
    _siegel(cx, cy, r, t, alpha = 1, skala = 1) {   // Wachssiegel mit der Initiale
      const x = this.x; x.save(); x.globalAlpha = alpha; x.translate(cx, cy); x.scale(skala, skala);
      x.shadowColor = "rgba(30,10,0,.5)"; x.shadowBlur = 18; x.shadowOffsetY = 6;
      x.beginPath(); for (let k = 0; k <= 64; k++) { const a = k / 64 * 6.283, rr = r * (1 + .05 * Math.sin(a * 7 + 1) + .035 * Math.sin(a * 13 + 2) + .02 * Math.sin(a * 23)); k ? x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : x.moveTo(rr, 0); }
      const g = x.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, "#f6dc92"); g.addColorStop(.45, "#cfa14b"); g.addColorStop(1, "#7d5620");
      x.fillStyle = g; x.fill(); x.shadowColor = "transparent";
      x.lineWidth = r * .07; x.strokeStyle = "rgba(110,72,22,.55)"; x.beginPath(); x.arc(0, 0, r * .74, 0, 6.283); x.stroke();
      x.strokeStyle = "rgba(255,236,180,.55)"; x.lineWidth = r * .03; x.beginPath(); x.arc(-1, -1.5, r * .78, Math.PI * .9, Math.PI * 1.7); x.stroke();
      const ini = (String(this.daten.name || "M").trim()[0] || "M").toUpperCase();
      x.font = `400 ${r * 1.15}px ${SCHRIFT}`; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillStyle = "rgba(95,60,18,.75)"; x.fillText(ini, 2, r * .1 + 2.5); x.fillStyle = "rgba(255,240,200,.7)"; x.fillText(ini, -1.2, r * .1 - 1.2); x.fillStyle = "#c08f3d"; x.fillText(ini, 0, r * .1);
      const gl = ((t * .5) % 1.6) - .3; if (gl > 0 && gl < 1) { x.globalCompositeOperation = "lighter"; const lg = x.createLinearGradient(-r + gl * 2 * r - r * .3, -r, -r + gl * 2 * r + r * .3, r);
        lg.addColorStop(0, "rgba(255,240,200,0)"); lg.addColorStop(.5, "rgba(255,240,200,.45)"); lg.addColorStop(1, "rgba(255,240,200,0)"); x.fillStyle = lg; x.beginPath(); x.arc(0, 0, r, 0, 6.283); x.fill(); }
      x.restore();
    }
    _bildMitte(name, cx, cy, breite, alpha = 1, dreh = 0) { const i = this._b(name); if (!i) return; const x = this.x, hh = breite * i.naturalHeight / i.naturalWidth;
      x.save(); x.globalAlpha = alpha; x.translate(cx, cy); x.rotate(dreh); x.shadowColor = "rgba(20,8,0,.4)"; x.shadowBlur = 16; x.shadowOffsetY = 6; x.drawImage(i, -breite / 2, -hh / 2, breite, hh); x.restore(); }
    _stoffFlaeche(name, pfad, licht = 0) {
      const x = this.x, m = this._muster(name); x.save(); pfad(); x.clip();
      x.fillStyle = m || "#3d5a40"; x.fillRect(-this.W * 2, -this.H * 2, this.W * 5, this.H * 5);
      const g = x.createLinearGradient(0, 0, this.W, this.H); const dk = this.thema.dunkel || this.thema.oeffnung === "tor" ? .22 : .08; g.addColorStop(0, `rgba(255,255,255,${.12 + licht})`); g.addColorStop(.6, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${dk})`);
      x.fillStyle = g; x.fillRect(-this.W * 2, -this.H * 2, this.W * 5, this.H * 5); x.restore();
    }

    /* ---------- Seiten ---------- */
    _seiteTitel(lt) {     // lt = Zeit innerhalb der Titelseite (darf schon vor dem Öffnen laufen)
      const d = this.daten, W = this.W, H = this.H; this._grund(lt + 3);
      const k = easeOut(kl(lt / 1.1)), k2 = easeOut(kl((lt - .5) / 1.1));
      this._schleier(H * .42, Math.max(k, .3));
      this._ring(W / 2, H * .4, W * .37, ease(kl(lt / 2.2)), lt);
      this._schrift(d.titel, H * .37 - 16 * (1 - k), d.titel.length > 18 ? 88 : 112, {alpha: k, t: lt, breite: W * .74, zeile: .98});
      this._schrift(String(d.name || "").toUpperCase(), H * .54 + 12 * (1 - k2), 40, {familie: "serif", abstand: 8, alpha: k2, t: lt});
      this._teilchen(lt, .8);
    }
    _schleier(cy, a) { const T = this.thema; if (!T.schleier || a <= 0) return; const x = this.x, g = x.createRadialGradient(this.W / 2, cy, 20, this.W / 2, cy, this.W * .62);
      g.addColorStop(0, `rgba(255,251,244,${T.schleier * a})`); g.addColorStop(.6, `rgba(255,251,244,${T.schleier * a * .55})`); g.addColorStop(1, "rgba(255,251,244,0)");
      x.save(); x.fillStyle = g; x.fillRect(0, cy - this.W * .7, this.W, this.W * 1.4); x.restore(); }
    _zettel(cx, cy, w, hh, dreh) {   // Papierzettel mit gerissenen Kanten
      const x = this.x, T = this.thema, r = this.rand; x.save(); x.translate(cx, cy); x.rotate(dreh);
      x.beginPath(); const n = 40; for (let k = 0; k <= n; k++) x.lineTo(-w / 2 + k / n * w, -hh / 2 + r[k] * .8); for (let k = 0; k <= 16; k++) x.lineTo(w / 2 + r[k + 41] * .6, -hh / 2 + k / 16 * hh);
      for (let k = n; k >= 0; k--) x.lineTo(-w / 2 + k / n * w, hh / 2 + r[k + 60] * .8); for (let k = 16; k >= 0; k--) x.lineTo(-w / 2 + r[k + 101] * .6, -hh / 2 + k / 16 * hh); x.closePath();
      x.shadowColor = "rgba(20,8,0,.35)"; x.shadowBlur = 22; x.shadowOffsetY = 8; x.fillStyle = T.papier; x.fill(); x.shadowColor = "transparent";
      x.clip(); x.globalAlpha = .07; x.globalCompositeOperation = "multiply"; x.drawImage(this.korn, -w / 2, -hh / 2, w, hh); x.restore(); }
    _papierRand(y0) { const x = this.x, W = this.W; x.beginPath(); x.moveTo(-10, this.H + 10); x.lineTo(-10, y0);
      for (let k = 0; k <= 120; k++) x.lineTo(k / 120 * (W + 20) - 10, y0 + this.rand[k]); x.lineTo(W + 10, this.H + 10); x.closePath(); }
    _seiteFoto(i, lt, zeile) {
      const x = this.x, W = this.W, H = this.H, T = this.thema, F = this.fotos[i]; if (!F) return; const u = lt / this.proFoto;
      const dir = h(i + 1) * Math.PI * 2, z = 1.03 + .09 * u, px = Math.cos(dir) * 22 * (u - .5), py = Math.sin(dir) * 26 * (u - .5);
      if (i % 2 === 0) {                                 // Foto oben, Papier unten
        const yp = H * .66; this._cover(F, 1, z, px, py, 0, 0, W, yp + 30);
        x.save(); x.shadowColor = "rgba(20,10,0,.35)"; x.shadowBlur = 26; x.shadowOffsetY = -6; this._papierRand(yp); x.fillStyle = T.papier; x.fill(); x.restore();
        x.save(); this._papierRand(yp); x.clip(); x.globalAlpha = .06; x.globalCompositeOperation = "multiply"; for (let yy = yp - 20; yy < H; yy += 256) for (let xx = 0; xx < W; xx += 256) x.drawImage(this.korn, xx, yy); x.restore();
        this._ornament(W / 2, yp + 62, lt);
        const yText = yp + 70 + (H - yp - 150) / 2;
        if (zeile) this._schrift(zeile.text, yText, 40, {familie: "serif", kursiv: true, farbe: T.tinte, schatten: 0, alpha: zeile.k, breite: W * .8, zeile: 1.22});
        else this._schrift(this.daten.name || "", yText, 76, {farbe: T.tinte, schatten: 0, alpha: easeOut(kl(lt / .8))});
      } else {                                           // Foto im Bogenfenster über dem Motiv
        this._grund(lt + i * 4); const bw = W * .74, bh = H * .52, bx = (W - bw) / 2, by = H * .12;
        const bogen = () => { x.beginPath(); x.moveTo(bx, by + bh); x.lineTo(bx, by + bw / 2); x.arc(bx + bw / 2, by + bw / 2, bw / 2, Math.PI, 0); x.lineTo(bx + bw, by + bh); x.closePath(); };
        x.save(); x.shadowColor = "rgba(20,8,0,.45)"; x.shadowBlur = 34; x.shadowOffsetY = 10; bogen(); x.fillStyle = T.papier; x.fill(); x.restore();
        x.save(); bogen(); x.clip(); this._cover(F, 1, z, px, py, bx, by, bw, bh); x.restore();
        x.save(); bogen(); x.lineWidth = 3; x.strokeStyle = this._gold(bx, bx + bw, by, lt, true); x.stroke();
        x.translate(W / 2, by + bh / 2); x.scale(1.05, 1.035); x.translate(-W / 2, -(by + bh / 2)); bogen(); x.lineWidth = 1.2; x.globalAlpha = .8; x.stroke(); x.restore();
        const yT = by + bh + (H - by - bh) * .45, dreh = (h(i + 7) - .5) * .05;
        x.save(); this._zettel(W / 2, yT, W * .82, 190, dreh); x.restore();
        x.save(); x.translate(W / 2, yT); x.rotate(dreh); x.translate(-W / 2, -yT);
        if (zeile) this._schrift(zeile.text, yT, 37, {familie: "serif", kursiv: true, farbe: T.tinte, schatten: 0, alpha: zeile.k, breite: W * .7, zeile: 1.2});
        else this._schrift(this.daten.name || "", yT, 64, {farbe: T.tinte, schatten: 0});
        x.restore();
      }
      this._teilchen(lt + i * 7, .5);
    }
    _ornament(cx, cy, t) { const x = this.x, b = 120; x.save(); x.strokeStyle = this._gold(cx - b, cx + b, cy, t, false); x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(cx - b, cy); x.lineTo(cx - 14, cy); x.moveTo(cx + 14, cy); x.lineTo(cx + b, cy); x.stroke();
      x.fillStyle = x.strokeStyle; x.beginPath(); x.moveTo(cx, cy - 7); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 7); x.lineTo(cx - 7, cy); x.fill(); x.restore(); }
    _seiteSchluss(lt, zeile) {
      const d = this.daten, W = this.W, H = this.H, T = this.thema; this._grund(lt + 20);
      const k = easeOut(kl((lt - .2) / 1.2)), k2 = easeOut(kl((lt - .9) / 1.2));
      this._schleier(H * .42, 1);
      this._ring(W / 2, H * .39, W * .37, ease(kl(lt / 2.4)), lt);
      this._schrift(d.schluss, H * .37 - 14 * (1 - k), d.schluss.length > 26 ? 60 : 72, {familie: "serif", kursiv: true, alpha: k, t: lt, breite: W * .72, zeile: 1.08});
      if (d.von) this._schrift(d.von, H * .54 + 10 * (1 - k2), 40, {familie: "serif", kursiv: true, alpha: k2, t: lt});
      if (zeile && zeile.text !== d.schluss) this._schrift(zeile.text, H * .63, 32, {familie: "serif", kursiv: true, alpha: zeile.k * .9, farbe: T.dunkel ? "#fbecd2" : T.tinte, schatten: T.dunkel ? 10 : 0, breite: W * .76});
      this._teilchen(lt, 1);
    }

    /* ---------- Umschlag und Öffnung ---------- */
    _oeffnung(t) {
      const T = this.thema, p = kl((t - ZU) / AUF), lt = t - ZU - AUF * .55;
      if (T.oeffnung === "klappe") return this._klappe(t, p, lt);
      this._seiteTitel(lt);
      if (T.oeffnung === "tor") return this._tor(t, p);
      return this._diagonal(t, p);
    }
    _diagonal(t, p) {
      const x = this.x, W = this.W, H = this.H, T = this.thema, ang = Math.atan2(-H * .96, W * 1.3), L = Math.hypot(W, H) * 1.6;
      const dB = ease(kl((p - .12) / .7)) * L * .6, dA = ease(kl((p - .32) / .68)) * L * .6;
      x.save(); x.translate(W / 2, H / 2); x.rotate(ang);
      x.save(); x.translate(0, dA); this._stoffFlaeche(T.stoff[0], () => { x.beginPath(); x.rect(-L, 0, L * 2, L); }, 0);
      x.strokeStyle = "rgba(0,0,0,.12)"; x.lineWidth = 2; x.beginPath(); x.moveTo(-L * .25, L * .3); x.lineTo(0, 30); x.lineTo(L * .25, L * .3); x.stroke(); x.restore();
      x.save(); x.translate(0, -dB); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = "#000"; x.fillRect(-L, -L, L * 2, L); x.shadowColor = "transparent";
      this._stoffFlaeche(T.stoff[1], () => { x.beginPath(); x.rect(-L, -L, L * 2, L); }, .05);
      x.strokeStyle = "rgba(255,225,160,.55)"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-L, -1); x.lineTo(L, -1); x.stroke();
      x.rotate(-ang); if (T.deko) this._bildMitte(T.deko, -10, -14, W * .5, 1, -.15);
      this._siegel(0, 0, 62, t, 1, 1 + .04 * Math.sin(kl(p / .12) * Math.PI)); x.restore();
      x.restore();
    }
    _tor(t, p) {
      const x = this.x, W = this.W, H = this.H, T = this.thema, e = ease(kl((p - .28) / .72)), off = e * W * .62, sk = 1 - .3 * e;
      const tuer = (seite) => { x.save(); x.translate(seite < 0 ? -off : W + off, 0);   // Tür am äusseren Rand verankert
        x.save(); x.scale(sk, 1);
        const bx = seite < 0 ? 0 : -W / 2;
        x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 30; x.fillStyle = "#000"; x.fillRect(bx, 0, W / 2, H); x.shadowColor = "transparent";
        this._stoffFlaeche(T.stoff[0], () => { x.beginPath(); x.rect(bx, 0, W / 2, H); }, seite < 0 ? .06 : 0);
        x.strokeStyle = this._gold(0, W / 2, 0, t, true); x.lineWidth = 3; const kx = seite < 0 ? W / 2 - 2 : -W / 2 + 2; x.beginPath(); x.moveTo(kx, 0); x.lineTo(kx, H); x.stroke();
        x.lineWidth = 1.4; x.globalAlpha = .7; x.strokeRect(bx + 26, 26, W / 2 - 52, H - 52); x.restore(); x.restore(); };
      tuer(-1); tuer(1);
      const ab = kl((p - .12) / .3), sa = 1 - ease(ab), ss = 1 + .18 * ease(ab);
      if (sa > 0) { if (T.schleife) this._bildMitte(T.schleife, W / 2, H * .47, W * .66 * ss, sa); this._siegel(W / 2, H * .47, 58, t, sa, ss); }
      if (p > .25 && p < 1) for (let k = 0; k < 18; k++) { const a = h(k) * 6.283, r = ease(kl((p - .25) / .6)) * (120 + h(k + 4) * 260); this._stern(W / 2 + Math.cos(a) * r, H * .47 + Math.sin(a) * r, 2 + h(k + 2) * 4, (1 - p) * 1.4, T.glanzFarbe); }
    }
    _klappe(t, p, lt) {
      const x = this.x, W = this.W, H = this.H, T = this.thema;
      const zoom = 1 - .24 * ease(kl((p - .05) / .3)), dreh = ease(kl((p - .18) / .32)) * Math.PI, auf = ease(kl((p - .45) / .3)), voll = ease(kl((p - .72) / .28));
      // Karte vorbereiten (Titelseite in den Puffer zeichnen)
      const echt = this.x; this.x = this.puffer.getContext("2d"); this.x.setTransform(1, 0, 0, 1, 0, 0); this._seiteTitel(lt); this.x = echt;
      // Tisch
      this._grund(t); x.fillStyle = "rgba(30,20,12,.18)"; x.fillRect(0, 0, W, H);
      const ew = W * zoom, eh = H * .62 * zoom, ex = (W - ew) / 2, ey = H * .3 + voll * H * .55 + (1 - zoom) * H * .05;
      const kw = ew * .9, khh = kw * H / W, kx = ex + (ew - kw) / 2, ky = ey + eh * .55 - auf * eh * .95;
      const karte = (a) => { x.save(); x.globalAlpha = a; x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 24;
        const rx = kx + (0 - kx) * voll, ry = ky + (0 - ky) * voll, rw = kw + (W - kw) * voll, rh = khh + (H - khh) * voll; x.drawImage(this.puffer, rx, ry, rw, rh); x.restore(); };
      const klappe = () => { const c = Math.cos(dreh), oben = c < 0; x.save(); x.translate(0, ey); x.scale(1, c); x.translate(0, -ey);
        x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + ew, ey); x.lineTo(ex + ew / 2 + 22, ey + eh * .56); x.quadraticCurveTo(ex + ew / 2, ey + eh * .6, ex + ew / 2 - 22, ey + eh * .56); x.closePath();
        if (oben) { x.fillStyle = T.futter || "#eee"; x.fill(); } else { x.save(); x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 16; x.shadowOffsetY = 6; x.fillStyle = "#000"; x.fill(); x.restore(); x.save(); x.clip(); this._stoffFlaeche(T.stoff[0], () => { x.rect(ex, ey, ew, eh); }, .06); x.restore(); }
        x.restore(); return oben; };
      const offenOben = Math.cos(dreh) < 0;
      if (voll < 1) {
        if (offenOben) klappe();
        x.save(); x.shadowColor = "rgba(0,0,0,.4)"; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = T.futter || "#ddd"; x.fillRect(ex, ey, ew, eh); x.restore();   // Innenseite
        if (voll <= 0) karte(1);
        this._stoffFlaeche(T.stoff[0], () => { x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + ew / 2, ey + eh * .58); x.lineTo(ex + ew, ey); x.lineTo(ex + ew, ey + eh); x.lineTo(ex, ey + eh); x.closePath(); }, 0);   // Tasche
        x.save(); x.strokeStyle = "rgba(0,0,0,.1)"; x.lineWidth = 2; x.beginPath(); x.moveTo(ex, ey + eh); x.lineTo(ex + ew / 2, ey + eh * .58); x.lineTo(ex + ew, ey + eh); x.stroke(); x.restore();
        if (!offenOben) { klappe(); if (T.deko) this._bildMitte(T.deko, W / 2 - 8, ey + eh * .55, ew * .42, 1 - kl(dreh * 3), -.1); this._siegel(W / 2, ey + eh * .58, 50 * zoom, t, 1 - kl((p - .16) / .06)); }
      }
      if (voll > 0) karte(1);
    }

    /* ---------- Zeichnen ---------- */
    _zeile(t) { const q = [...this.untertitel].reverse().find((z) => t >= z.i); if (!q) return null; const k = Math.min(1, (t - q.i) / .35); return {text: q.text, k}; }
    _seite(n, lt, t) { const N = this.fotos.length; if (n === 0) this._seiteTitel(lt); else if (n <= N) this._seiteFoto(n - 1, lt, this._zeileFuer(n, t)); else this._seiteSchluss(lt, this._zeile(t)); }
    _zeileFuer(n, t) { const z = this._zeile(t); return z; }
    zeichne(t) {
      const x = this.x, W = this.W, H = this.H; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.letterSpacing = "0px";
      x.fillStyle = "#1a1210"; x.fillRect(0, 0, W, H);
      const N = this.fotos.length, ende = this.intro + N * this.proFoto;
      if (t < this.oeffnungEnde) this._oeffnung(t);
      else {
        // Seiten: 0 Titel, 1..N Fotos, N+1 Schluss
        let n, lt, laenge;
        if (t < this.intro) { n = 0; lt = t - ZU - AUF * .55; laenge = this.intro - t + lt; }
        else if (t < ende || !N) { n = 1 + Math.min(N - 1, Math.floor((t - this.intro) / this.proFoto)); lt = t - this.intro - (n - 1) * this.proFoto; laenge = this.proFoto; }
        else { n = N + 1; lt = t - ende; laenge = this.outro; }
        const rest = (n === 0 ? this.intro - t : n <= N ? this.proFoto - lt : 99);
        this._seite(n, lt, t);
        if (rest < UEB && n <= N) {                      // nächste Seite schiebt sich wie ein Blatt hoch
          const v = ease(1 - rest / UEB); x.save(); x.fillStyle = `rgba(0,0,0,${.35 * v})`; x.fillRect(0, 0, W, H);
          x.translate(0, H * (1 - v)); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 40; x.shadowOffsetY = -12; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.shadowColor = "transparent";
          x.beginPath(); x.rect(0, 0, W, H); x.clip(); this._seite(n + 1, 0, t); x.restore();
        }
      }
      // Korn, Wasserzeichen, Ein- und Ausblenden
      x.save(); x.globalCompositeOperation = "overlay"; x.globalAlpha = .05; const ox = (h(Math.floor(t * 24)) * 256) | 0, oy = (h(Math.floor(t * 24) + 7) * 256) | 0;
      for (let yy = -oy; yy < H; yy += 256) for (let xx = -ox; xx < W; xx += 256) x.drawImage(this.korn, xx, yy); x.restore();
      if (this.wasserzeichen) { x.save(); x.globalAlpha = .5; x.font = '600 18px Outfit, sans-serif'; x.fillStyle = this.thema.dunkel ? "#fff" : "#3a2e22"; x.textAlign = "center"; x.letterSpacing = "3px"; x.fillText(this.marke || "PREVIEW · MOMENTLI", W / 2, H - 34); x.restore(); }
      const ein = Math.min(1, t / .5), aus = Math.min(1, (this.dauer - t) / .9);
      if (ein < 1 || aus < 1) { x.fillStyle = `rgba(0,0,0,${1 - Math.min(ein, aus)})`; x.fillRect(0, 0, W, H); }
    }
  }
  Karte.THEMEN = THEMEN; Karte.VOM_ANLASS = VOM_ANLASS;
  window.Karte = Karte;
})();
