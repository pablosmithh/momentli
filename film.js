/* Momentli · Film-Motor: macht aus Fotos einen Film im Browser (Canvas 2D, 9:16).
   Gleiche Zeit → gleiches Bild (deterministisch), damit Abspielen, Springen und Aufnehmen übereinstimmen. */
(function () {
  const ANLAESSE = {
    geburtstag: {teilchen: "konfetti", farbe: "#ffcf6b", musik: "freude"},
    hochzeit: {teilchen: "herzen", farbe: "#ffb3a7", musik: "gefuehl"},
    jahrestag: {teilchen: "herzen", farbe: "#ff9f8f", musik: "gefuehl"},
    eltern: {teilchen: "licht", farbe: "#f4c27a", musik: "gefuehl"},
    weihnachten: {teilchen: "schnee", farbe: "#ffffff", musik: "gefuehl"},
    baby: {teilchen: "licht", farbe: "#ffd9c7", musik: "gefuehl"}
  };
  const INTRO = 3.2, PRO_FOTO = 3.0, UEBERGANG = .75, OUTRO = 4.2;
  const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ease = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const easeOut = (u) => 1 - Math.pow(1 - u, 3);

  class Film {
    constructor(canvas, opts = {}) {
      this.cv = canvas; this.x = canvas.getContext("2d"); this.W = opts.breite || 720; this.H = opts.hoehe || 1280;
      canvas.width = this.W; canvas.height = this.H; this.wasserzeichen = opts.wasserzeichen !== false;
      this.fotos = []; this.daten = {titel: "", name: "", schluss: "", anlass: "geburtstag"};
      this.korn = this._korn();
    }
    _korn() { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; }
    _vorbereiten(img) {          // weiche Unschärfe ohne ctx.filter: klein rechnen, gross zeichnen
      const k = document.createElement("canvas"), w = 36, hh = Math.round(36 * this.H / this.W); k.width = w; k.height = hh;
      const kx = k.getContext("2d"), s = Math.max(w / img.naturalWidth, hh / img.naturalHeight);
      kx.drawImage(img, (w - img.naturalWidth * s) / 2, (hh - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      return {img, unscharf: k, quer: img.naturalWidth / img.naturalHeight > .9};
    }
    setze(fotos, daten) { this.fotos = fotos.filter((i) => i && i.naturalWidth).map((i) => this._vorbereiten(i)); Object.assign(this.daten, daten || {}); }
    get dauer() { const n = Math.max(1, this.fotos.length); return INTRO + n * PRO_FOTO + OUTRO; }

    _hintergrund(f, alpha) { const x = this.x; x.globalAlpha = alpha; x.imageSmoothingQuality = "high"; x.drawImage(f.unscharf, -20, -20, this.W + 40, this.H + 40); x.globalAlpha = 1; }
    _foto(f, u, i, alpha, extraZoom = 0) {
      const x = this.x, W = this.W, H = this.H, img = f.img;
      const dir = h(i + 1) * Math.PI * 2, z = 1.04 + .12 * u + extraZoom, px = Math.cos(dir) * 26 * (u - .5), py = Math.sin(dir) * 34 * (u - .5);
      x.save(); x.globalAlpha = alpha;
      if (f.quer) {                   // Querformat: unscharfer Grund + Bild über die Breite
        this._hintergrund(f, alpha); x.globalAlpha = alpha * .35; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.globalAlpha = alpha;
        const s = W / img.naturalWidth * z, iw = img.naturalWidth * s, ih = img.naturalHeight * s;
        x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 40; x.drawImage(img, (W - iw) / 2 + px, (H - ih) / 2 + py, iw, ih); x.shadowBlur = 0;
      } else {
        const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * z, iw = img.naturalWidth * s, ih = img.naturalHeight * s;
        x.drawImage(img, (W - iw) / 2 + px, (H - ih) / 2 + py, iw, ih);
      }
      x.restore();
    }
    _lichtleck(staerke, t) {          // warmes Licht, das durchs Bild zieht
      if (staerke <= 0) return; const x = this.x, W = this.W, H = this.H, cx = W * (-.2 + 1.4 * ((t * .35) % 1)), g = x.createRadialGradient(cx, H * .4, 0, cx, H * .4, W * .9);
      g.addColorStop(0, `rgba(255,190,120,${.85 * staerke})`); g.addColorStop(.4, `rgba(255,120,80,${.45 * staerke})`); g.addColorStop(1, "rgba(255,80,60,0)");
      x.save(); x.globalCompositeOperation = "screen"; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    }
    _teilchen(t, art, farbe, staerke = 1) {
      const x = this.x, W = this.W, H = this.H; x.save();
      const N = art === "licht" ? 26 : 44;
      for (let k = 0; k < N; k++) {
        const a = h(k), b = h(k + 50), c = h(k + 99);
        if (art === "schnee") { const y = ((b * H + t * (40 + c * 50)) % (H + 40)) - 20, xx = a * W + Math.sin(t * .8 + k) * 18; x.globalAlpha = (.45 + c * .5) * staerke; x.fillStyle = "#fff"; x.beginPath(); x.arc(xx, y, 2 + c * 4, 0, 6.283); x.fill(); }
        else if (art === "konfetti") { const y = ((b * H + t * (70 + c * 90)) % (H + 40)) - 20, xx = a * W + Math.sin(t * 2 + k) * 22, r = t * (2 + c * 3) + k;
          x.globalAlpha = .9 * staerke; x.fillStyle = ["#ffcf6b", "#ff7a8a", "#7fd1ff", "#9be38c", "#c79bff"][k % 5]; x.save(); x.translate(xx, y); x.rotate(r); x.fillRect(-5, -3, 10, 6); x.restore(); }
        else if (art === "herzen") { const y = H + 30 - ((b * H + t * (30 + c * 40)) % (H + 60)), xx = a * W + Math.sin(t + k) * 24, s = 6 + c * 9;
          x.globalAlpha = (.35 + c * .45) * staerke; x.fillStyle = farbe; x.beginPath(); x.moveTo(xx, y + s * .3); x.bezierCurveTo(xx, y - s * .3, xx - s, y - s * .3, xx - s, y + s * .2); x.bezierCurveTo(xx - s, y + s * .7, xx, y + s, xx, y + s * 1.2); x.bezierCurveTo(xx, y + s, xx + s, y + s * .7, xx + s, y + s * .2); x.bezierCurveTo(xx + s, y - s * .3, xx, y - s * .3, xx, y + s * .3); x.fill(); }
        else { const y = b * H + Math.sin(t * .4 + k) * 30, xx = a * W + Math.cos(t * .3 + k) * 30, r = 10 + c * 40, g = x.createRadialGradient(xx, y, 0, xx, y, r);
          g.addColorStop(0, `rgba(255,220,170,${.35 * staerke})`); g.addColorStop(1, "rgba(255,220,170,0)"); x.fillStyle = g; x.fillRect(xx - r, y - r, r * 2, r * 2); }
      }
      x.restore();
    }
    _text(text, y, groesse, opt = {}) {
      const x = this.x; x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${opt.kursiv ? "italic " : ""}400 ${groesse}px "Instrument Serif", Georgia, serif`;
      if (opt.sans) x.font = `600 ${groesse}px Outfit, system-ui, sans-serif`;
      if (opt.abstand) x.letterSpacing = opt.abstand + "px";
      x.fillStyle = opt.farbe || "#fff"; x.globalAlpha = opt.alpha == null ? 1 : opt.alpha; x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 24;
      const zeilen = this._umbruch(text, this.W * .84, x); const lh = groesse * 1.08, y0 = y - (zeilen.length - 1) * lh / 2;
      zeilen.forEach((z, i) => x.fillText(z, this.W / 2, y0 + i * lh + (opt.dy || 0)));
      x.restore();
    }
    _umbruch(t, max, x) { const w = String(t || "").split(/\s+/), out = []; let z = ""; w.forEach((p) => { const n = z ? z + " " + p : p; if (x.measureText(n).width > max && z) { out.push(z); z = p; } else z = n; }); if (z) out.push(z); return out.length ? out : [""]; }

    zeichne(t) {
      const x = this.x, W = this.W, H = this.H, F = this.fotos, d = this.daten, a = ANLAESSE[d.anlass] || ANLAESSE.geburtstag;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.fillStyle = "#120c0b"; x.fillRect(0, 0, W, H);
      if (!F.length) { this._text("Lade deine Fotos hoch", H / 2, 52, {kursiv: true, alpha: .7}); return; }
      const dauer = this.dauer, ende = dauer - OUTRO;
      if (t < INTRO) {                                          // Titel
        const u = t / INTRO; this._hintergrund(F[0], 1); x.fillStyle = "rgba(18,12,11,.42)"; x.fillRect(0, 0, W, H);
        this._lichtleck(.55 * Math.sin(u * Math.PI), t);
        const k = easeOut(Math.min(1, u * 2.2)), k2 = easeOut(Math.max(0, Math.min(1, u * 2.2 - .35)));
        this._text((d.titel || "").toUpperCase(), H * .4 - 10 * (1 - k), 26, {sans: true, abstand: 6, alpha: k, farbe: a.farbe});
        this._text(d.name || "", H * .5 + 20 * (1 - k2), 112, {kursiv: true, alpha: k2});
        this._teilchen(t, a.teilchen, a.farbe, k);
        if (u > .8) { const f = (u - .8) / .2; this._foto(F[0], 0, 0, ease(f)); }
      } else if (t < ende) {                                    // Fotos
        const tt = t - INTRO, i = Math.min(F.length - 1, Math.floor(tt / PRO_FOTO)), u = (tt - i * PRO_FOTO) / PRO_FOTO;
        this._foto(F[i], u, i, 1);
        const rest = PRO_FOTO - (tt - i * PRO_FOTO);
        if (i < F.length - 1 && rest < UEBERGANG) {               // Übergang zum nächsten Foto
          const v = ease(1 - rest / UEBERGANG), art = i % 3;
          if (art === 0) { this._foto(F[i + 1], 0, i + 1, v); this._lichtleck(Math.sin(v * Math.PI), t); }
          else if (art === 1) { this._foto(F[i], u, i, 1 - v, v * .35); this._foto(F[i + 1], 0, i + 1, v, (1 - v) * .18); }
          else { this._foto(F[i + 1], 0, i + 1, v); x.save(); x.globalCompositeOperation = "screen"; x.fillStyle = `rgba(255,235,210,${Math.sin(v * Math.PI) * .7})`; x.fillRect(0, 0, W, H); x.restore(); }
        }
        this._teilchen(t, a.teilchen, a.farbe, .55);
      } else {                                                  // Schluss
        const u = (t - ende) / OUTRO, letzt = F[F.length - 1];
        this._foto(letzt, 1, F.length - 1, 1 - ease(Math.min(1, u * 1.6)) * .55);
        x.fillStyle = `rgba(18,12,11,${Math.min(.6, u * 1.4)})`; x.fillRect(0, 0, W, H);
        const k = easeOut(Math.max(0, Math.min(1, (u - .15) * 2)));
        this._text(d.schluss || "", H * .47 + 18 * (1 - k), 76, {kursiv: true, alpha: k});
        this._text(d.name ? "♥" : "", H * .62, 34, {alpha: k * .8, farbe: a.farbe});
        this._teilchen(t, a.teilchen, a.farbe, k);
        this._lichtleck(.35 * k, t);
      }
      // Filmkorn + warme Farbe
      x.save(); x.globalCompositeOperation = "soft-light"; x.fillStyle = "rgba(255,170,110,.18)"; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "overlay"; x.globalAlpha = .07; const ox = (h(Math.floor(t * 24)) * 256) | 0, oy = (h(Math.floor(t * 24) + 7) * 256) | 0;
      for (let yy = -oy; yy < H; yy += 256) for (let xx = -ox; xx < W; xx += 256) x.drawImage(this.korn, xx, yy); x.restore();
      if (this.wasserzeichen) { x.save(); x.globalAlpha = .55; x.font = '600 20px Outfit, sans-serif'; x.fillStyle = "#fff"; x.textAlign = "center"; x.letterSpacing = "3px"; x.fillText("VORSCHAU · MOMENTLI", W / 2, H - 46); x.restore(); }
      // Ein- und Ausblenden
      const ein = Math.min(1, t / .6), aus = Math.min(1, (dauer - t) / .9);
      if (ein < 1 || aus < 1) { x.fillStyle = `rgba(0,0,0,${1 - Math.min(ein, aus)})`; x.fillRect(0, 0, W, H); }
    }
  }
  Film.ANLAESSE = ANLAESSE;
  window.Film = Film;
})();
