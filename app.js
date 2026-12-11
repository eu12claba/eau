(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const BUT = 2000;
  const CLE = 'eau';
  const ENCRE = '#1d2440';
  const BLEU = '#2b7fe3';
  const BLEU_FONCE = '#1450ad';
  const ROSE = '#f07fae';
  const BLEU_GOMME = '#4b8ee8';

  const JOURS = ['DIMANCHE', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];
  const MOIS = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'];

  const $ = (id) => document.getElementById(id);
  const feuille = $('feuille');
  const dessin = $('dessin');
  const sonde = $('sonde');
  const gourde = $('gourde');
  const choix = $('choix');
  const saisie = $('saisie');
  const quantite = $('quantite');
  const unite = $('unite');
  const ok = $('ok');
  const gomme = $('gomme');
  const photos = Array.from(document.querySelectorAll('.photo'));

  // Hasard reproductible : un même jour donne toujours le même dessin.
  function graine(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hasard(s) {
    let a = graine(String(s));
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(nom, attrs, parent) {
    const e = document.createElementNS(NS, nom);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function vider(n) {
    while (n.firstChild) n.removeChild(n.firstChild);
  }

  // Majuscules d'enfant, sur une grille de 10 de haut (0 en haut, 10 sur la ligne).
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(6, Math.round(Math.abs(a1 - a0) / 10));
    const p = [];
    for (let i = 0; i <= n; i += 1) {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return p;
  }

  function trait(...morceaux) {
    const out = [];
    for (const m of morceaux) {
      if (typeof m[0] === 'number') out.push(m);
      else for (const p of m) out.push(p);
    }
    return out;
  }

  const E_ = [[[4.8, 0], [0, 0], [0, 10], [4.8, 10]], [[0, 5], [3.9, 5]]];
  const U_ = [trait([0, 0], [0, 6.6], arc(2.6, 6.6, 2.6, 3.4, 180, 0), [5.2, 0])];
  const P_ = [trait([0, 10], [0, 0], [2.4, 0], arc(2.4, 2.6, 2.6, 2.6, -90, 90), [0, 5.2])];

  const G = {
    'A': [6, [[[0, 10], [3, 0], [6, 10]], [[1.2, 6.3], [4.8, 6.3]]]],
    'B': [5.5, [[[0, 0], [0, 10]], trait([0, 0], [2.6, 0], arc(2.6, 2.4, 2.4, 2.4, -90, 90), [0, 4.8]), trait([0, 4.8], [2.9, 4.8], arc(2.9, 7.4, 2.6, 2.6, -90, 90), [0, 10])]],
    'C': [5.6, [arc(3.2, 5, 3.2, 5, -40, -320)]],
    'D': [5.4, [[[0, 0], [0, 10]], trait([0, 0], [1.6, 0], arc(1.6, 5, 3.8, 5, -90, 90), [0, 10])]],
    'E': [4.8, E_],
    'É': [4.8, E_.concat([[[1.8, -1.6], [3.4, -3.4]]])],
    'F': [4.8, [[[4.8, 0], [0, 0], [0, 10]], [[0, 5], [3.9, 5]]]],
    'H': [5, [[[0, 0], [0, 10]], [[5, 0], [5, 10]], [[0, 5], [5, 5]]]],
    'I': [0, [[[0, 0], [0, 10]]]],
    'J': [4, [trait([4, 0], [4, 7.2], arc(2, 7.2, 2, 2.8, 0, 180))]],
    'K': [4.8, [[[0, 0], [0, 10]], [[4.6, 0], [0.2, 5.4], [4.8, 10]]]],
    'L': [4.4, [[[0, 0], [0, 10], [4.4, 10]]]],
    'M': [6.4, [[[0, 10], [0, 0], [3.2, 6.2], [6.4, 0], [6.4, 10]]]],
    'N': [5.2, [[[0, 10], [0, 0], [5.2, 10], [5.2, 0]]]],
    'O': [6, [arc(3, 5, 3, 5, -100, 265)]],
    'P': [5, P_],
    'R': [5.2, P_.concat([[[1.6, 5.2], [5.2, 10]]])],
    'S': [5, [[[4.7, 1.4], [3.8, 0.3], [2.4, 0], [1, 0.5], [0.3, 1.8], [0.6, 3.4], [2.2, 4.6], [3.8, 5.6], [4.9, 7], [4.8, 8.7], [3.6, 9.8], [2, 10], [0.6, 9.4], [0, 8.4]]]],
    'T': [6, [[[0, 0], [6, 0]], [[3, 0], [3, 10]]]],
    'U': [5.2, U_],
    'Û': [5.2, U_.concat([[[1.3, -1.2], [2.6, -3], [3.9, -1.2]]])],
    'V': [6, [[[0, 0], [3, 10], [6, 0]]]],
    '0': [5, [arc(2.5, 5, 2.5, 5, -95, 268)]],
    '1': [2.6, [[[0, 2.6], [2.6, 0], [2.6, 10]]]],
    '2': [5.2, [trait(arc(2.5, 2.7, 2.4, 2.7, -175, 15), [0, 10], [5.2, 10])]],
    '3': [4.8, [trait(arc(2.3, 2.5, 2.3, 2.5, -160, 90), arc(2.2, 7.5, 2.6, 2.5, -90, 160))]],
    '4': [5.2, [[[3.8, 10], [3.8, 0], [0, 6.8], [5.2, 6.8]]]],
    '5': [4.8, [trait([4.6, 0], [0.6, 0], [0.3, 4.4], arc(2.3, 7, 2.5, 3, -120, 150))]],
    '6': [5.2, [trait(arc(2.8, 5, 2.8, 5, -55, -270), arc(2.6, 7.4, 2.4, 2.6, 90, -175))]],
    '7': [5, [[[0, 0], [5, 0], [1.6, 10]]]],
    '8': [5, [trait(arc(2.5, 2.4, 2.1, 2.4, 90, -270), arc(2.5, 7.4, 2.5, 2.6, -90, 270))]],
    '9': [4.9, [trait(arc(2.4, 2.7, 2.4, 2.7, -10, 350), [4.4, 10])]],
    ',': [0.8, [[[0.8, 8.6], [0.6, 10.4], [0, 11.8]]]],
    '+': [5, [[[0, 5], [5, 5]], [[2.5, 2.4], [2.5, 7.6]]]],
    '-': [4, [[[0, 5.4], [4, 5.1]]]],
    ' ': [2.4, []]
  };

  // Recoupe un trait en petits pas et le fait trembler comme une main.
  function trembler(pts, r, amp, onde, pas) {
    const fin = [];
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i];
      if (i === 0) { fin.push([p[0], p[1]]); continue; }
      const q = pts[i - 1];
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / pas));
      for (let k = 1; k <= n; k += 1) fin.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]);
    }
    const a = amp * (0.7 + r() * 0.6);
    const l1 = onde * (0.6 + r() * 0.8), l2 = onde * (0.6 + r() * 0.8);
    const f1 = r() * 6.28, f2 = r() * 6.28;
    const ox = (r() - 0.5) * amp * 2, oy = (r() - 0.5) * amp * 2;
    let s = 0;
    return fin.map((p, i) => {
      if (i) s += Math.hypot(p[0] - fin[i - 1][0], p[1] - fin[i - 1][1]);
      return [p[0] + ox + a * Math.sin(s / l1 * 6.28 + f1), p[1] + oy + a * Math.sin(s / l2 * 6.28 + f2)];
    });
  }

  function chemin(pts) {
    let d = '';
    for (let i = 0; i < pts.length; i += 1) d += (i ? 'L' : 'M') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    return d;
  }

  function ecrire(texte, o) {
    const r = hasard(o.graine || 'x');
    const u = o.taille / 10;
    let x = 0;
    let derive = 0;
    let d = '';
    for (const c0 of texte) {
      const c = c0.toUpperCase();
      const gl = G[c];
      if (!gl) continue;
      const w = gl[0];
      const traits = gl[1];
      if (!traits.length) { x += w + r() * 1.2; continue; }
      const sc = 0.82 + r() * 0.32;
      const a = (r() - 0.5) * 0.3;
      derive = Math.max(-1.6, Math.min(1.6, derive + (r() - 0.5) * 1.5));
      const miroir = o.miroir && 'NSJ'.indexOf(c) >= 0 && r() < 0.25;
      const cos = Math.cos(a), sin = Math.sin(a), cx = w / 2;
      for (const t of traits) {
        const pts = trembler(t, r, 0.22, 8, 0.9).map((p) => {
          const px = (miroir ? w - p[0] : p[0]) - cx;
          const py = p[1] - 5;
          return [(x + cx * sc + (px * cos - py * sin) * sc) * u, (5 + derive + (px * sin + py * cos) * sc) * u];
        });
        d += chemin(pts);
      }
      x += w * sc + 1.3 + r() * 1.9;
    }
    const g = el('path', {
      d,
      fill: 'none',
      stroke: o.couleur || ENCRE,
      'stroke-width': (o.epaisseur || Math.max(2, o.taille * 0.11)).toFixed(2),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });
    return { g, w: Math.max(0, x - 1.6) * u };
  }

  function svgTexte(texte, o) {
    const t = ecrire(texte, o);
    const p = o.taille * 0.45;
    const w = t.w + 2 * p, h = o.taille + 2 * p;
    const s = el('svg', { width: w.toFixed(1), height: h.toFixed(1), viewBox: [-p, -p, w, h].map((n) => n.toFixed(1)).join(' '), 'aria-hidden': 'true' });
    s.appendChild(t.g);
    return s;
  }

  // Mémoire : tout reste dans le téléphone.
  function cleJour(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  let memoire = { jours: {} };
  let aujourdhui = cleJour(new Date());

  function lire() {
    try {
      const t = localStorage.getItem(CLE);
      const m = t ? JSON.parse(t) : null;
      if (m && m.jours) memoire = m;
    } catch (e) { /* rien à lire */ }
  }

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch (e) { /* tant pis */ }
  }

  function prises() { return memoire.jours[aujourdhui] || []; }
  function total() { return prises().reduce((s, p) => s + p[1], 0); }

  function ajouter(ml) {
    if (!memoire.jours[aujourdhui]) memoire.jours[aujourdhui] = [];
    memoire.jours[aujourdhui].push([Date.now(), ml]);
    sauver();
  }

  function retirer() {
    const p = memoire.jours[aujourdhui];
    if (!p || !p.length) return 0;
    const x = p.pop();
    if (!p.length) delete memoire.jours[aujourdhui];
    sauver();
    return x[1];
  }

  function enLitres(ml) {
    const s = (Math.round(ml / 10) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',') + ' L';
  }

  // Le ventre, de profil, qui sort du bord droit de l'écran.
  let M = null;
  let V = null;
  let forme = null;
  let surface = null;
  let totalG = null;
  let niveau = null;
  let anim = 0;
  let phase = 0;

  function bord(y) {
    if (y <= V.haut || y >= V.bas) return V.x0;
    const t = (y - V.haut) / (V.bas - V.haut);
    return V.x0 - V.rx * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.15)), 0.8);
  }

  function contourVentre(r) {
    const f1 = r() * 6.28, f2 = r() * 6.28;
    const pts = [];
    for (let y = -12; y <= M.H + 12; y += 3) {
      let x = bord(y);
      if (y > V.bas) x += (y - V.bas) * 0.07;
      if (y < V.haut) x += (V.haut - y) * 0.02;
      x += 1.3 * Math.sin(y / 31 + f1) + 0.9 * Math.sin(y / 83 + f2);
      pts.push([x, y]);
    }
    return el('path', { d: chemin(pts), fill: 'none', stroke: ENCRE, 'stroke-width': V.trait, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }

  function nombril(r) {
    const cx = V.apexX + Math.max(11, V.rx * 0.09), cy = V.apexY + 4, ray = Math.max(3, M.W * 0.009);
    const pts = trembler(arc(cx, cy, ray, ray * 1.1, -80, 290), r, 0.4, 10, 1.5);
    return el('path', { d: chemin(pts), fill: 'none', stroke: ENCRE, 'stroke-width': (V.trait * 0.8).toFixed(2), 'stroke-linecap': 'round' });
  }

  // L'eau : des allers-retours de feutre bleu en diagonale, qui débordent un peu du trait.
  function preparerEau(r) {
    const pas = Math.max(5, M.W * 0.016);
    const pente = (V.bas - V.haut) * 0.15;
    const g = el('g', { fill: 'none', stroke: BLEU, 'stroke-width': (pas * 1.45).toFixed(1), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': '0.5', 'clip-path': 'url(#niveau)' });
    const droite = M.W + 24;
    const seg = (x1, y1, x2, y2) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (r() - 0.5) * pas * 1.4;
      el('path', { d: 'M' + [x1, y1].map((n) => n.toFixed(1)).join(' ') + 'Q' + [mx, my, x2, y2].map((n) => n.toFixed(1)).join(' ') }, g);
    };
    let y = V.bas + pente;
    let xg = bord(y) + r() * 8 - 3;
    while (y > V.haut - pas) {
      seg(xg, y, droite, y - pente);
      const y2 = y - pas * (0.75 + r() * 0.5);
      const xg2 = bord(y2) + r() * 18 - 3;
      seg(droite, y - pente, xg2, y2);
      y = y2;
      xg = xg2;
    }
    return g;
  }

  function cible() {
    return V.bas - (V.bas - V.haut) * Math.min(1, total() / BUT);
  }

  function vague(x, x1) {
    return niveau + 2.2 * Math.sin((x - x1) / 8.5 + phase);
  }

  function peindre() {
    const x1 = bord(niveau) - 1;
    const bas = (V.bas + 2).toFixed(1);
    let d = 'M-30 ' + bas;
    for (let x = -30; x <= M.W + 34; x += 4) d += 'L' + x + ' ' + vague(x, x1).toFixed(1);
    d += 'L' + (M.W + 34) + ' ' + bas + 'Z';
    forme.setAttribute('d', niveau >= V.bas - 1 ? '' : d);
    if (niveau >= V.bas - 2 || niveau <= V.haut + 3) {
      surface.setAttribute('d', '');
      return;
    }
    const pts = [];
    for (let x = x1; x <= M.W + 14; x += 4) pts.push([x, vague(x, x1)]);
    surface.setAttribute('d', chemin(pts));
  }

  function viser(anime) {
    const but = cible();
    cancelAnimationFrame(anim);
    if (!anime || niveau === null) {
      niveau = but;
      peindre();
      return;
    }
    const depart = niveau, t0 = performance.now();
    const duree = 300 + Math.min(1100, Math.abs(but - depart) * 9);
    const pas = (t) => {
      const k = Math.min(1, (t - t0) / duree);
      niveau = depart + (but - depart) * (1 - Math.pow(1 - k, 3));
      phase = k * 2.5;
      peindre();
      if (k < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }

  function majTotal() {
    vider(totalG);
    const t = total();
    if (!t) return;
    const taille = Math.max(24, Math.min(40, M.W * 0.085));
    const e = ecrire(enLitres(t), { taille, graine: 'total', couleur: ENCRE });
    const yc = V.haut + (V.bas - V.haut) * 0.3;
    const xc = (bord(yc) + M.W) / 2 + M.W * 0.01;
    e.g.setAttribute('transform', 'translate(' + (xc - e.w / 2).toFixed(1) + ' ' + (yc - taille / 2).toFixed(1) + ')');
    totalG.appendChild(e.g);
  }

  function majTout(anime) {
    viser(anime);
    majTotal();
    gomme.hidden = !prises().length;
  }

  // Mise en page.
  function pose(n, x, y, w, h, rot) {
    n.style.left = x.toFixed(1) + 'px';
    n.style.top = y.toFixed(1) + 'px';
    if (w !== null) n.style.width = w.toFixed(1) + 'px';
    if (h !== null) n.style.height = h.toFixed(1) + 'px';
    if (rot !== undefined) n.style.transform = 'rotate(' + rot + 'deg)';
    return { x, y, w, h };
  }

  // Bord droit libre entre deux hauteurs, pour ne pas coller une photo sur le ventre.
  function libre(y1, y2) {
    let x = M.W;
    for (let y = y1; y <= y2; y += 4) x = Math.min(x, bord(y));
    return x - M.W * 0.03;
  }

  function photo(n, x, y, w, ratio, rot) {
    let h = w * ratio;
    const lim = libre(y, y + h);
    if (x + w > lim) {
      w = Math.max(w * 0.7, lim - x);
      h = w * ratio;
    }
    return pose(n, x, y, w, h, rot);
  }

  function dessinerDate() {
    const d = new Date();
    const n = d.getDate();
    const taille = Math.max(22, Math.min(34, M.W * 0.074));
    const x = M.gauche + M.marge;
    const y = M.haut + M.marge + taille * 0.35;
    const a = ecrire(JOURS[d.getDay()] + ' ' + (n === 1 ? '1ER' : String(n)), { taille, graine: aujourdhui, couleur: ENCRE, miroir: true });
    const b = ecrire(MOIS[d.getMonth()], { taille, graine: aujourdhui + 'm', couleur: ENCRE, miroir: true });
    a.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
    b.g.setAttribute('transform', 'translate(' + (x + taille * 0.2).toFixed(1) + ' ' + (y + taille * 1.6).toFixed(1) + ')');
    dessin.appendChild(a.g);
    dessin.appendChild(b.g);
    return y + taille * 2.7;
  }

  function cadre(w, h, r) {
    const s = el('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true' });
    const pts = trembler([[3, 4], [w - 2, 2], [w - 3, h - 2], [2, h - 3], [3.5, 2]], r, 1.1, 40, 4);
    el('path', { d: chemin(pts), fill: 'none', stroke: ENCRE, 'stroke-width': V.trait * 0.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
    s.appendChild(el('g', { class: 'chiffres' }));
    return s;
  }

  function hachurer(g, x, y, w, h, couleur, r) {
    const pts = [];
    for (let xx = x + 1; xx < x + w + 1; xx += 3.4) {
      pts.push([xx, y - 1 + r() * 2]);
      pts.push([xx + 1.7, y + h + 1 - r() * 2]);
    }
    el('path', { d: chemin(pts), fill: 'none', stroke: couleur, 'stroke-width': 3.6, 'stroke-opacity': 0.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  }

  function dessinGomme(r) {
    const w = 56, h = 28;
    const s = el('svg', { width: w + 16, height: h + 24, viewBox: '-8 -12 ' + (w + 16) + ' ' + (h + 24), 'aria-hidden': 'true' });
    const g = el('g', { transform: 'rotate(-9 ' + w / 2 + ' ' + h / 2 + ')' }, s);
    const coupe = w * 0.58;
    hachurer(g, 0, 0, coupe, h, ROSE, r);
    hachurer(g, coupe, 0, w - coupe, h, BLEU_GOMME, r);
    const bordG = trembler([[1, 1], [w, 0], [w + 1, h], [0, h + 1], [1, 1]], r, 0.8, 30, 3);
    el('path', { d: chemin(bordG), fill: 'none', stroke: ENCRE, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const sep = trembler([[coupe, 0], [coupe + 1, h]], r, 0.6, 20, 3);
    el('path', { d: chemin(sep), fill: 'none', stroke: ENCRE, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    return s;
  }

  let rectGourde = null;

  function preparerChoix() {
    vider(choix);
    const g = rectGourde;
    const bw = 66, bh = Math.min(60, g.h * 0.22);
    [80, 60, 40, 20].forEach((cl, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', cl + ' cl');
      b.appendChild(svgTexte(String(cl), { taille: 28, graine: 'choix' + cl, couleur: BLEU_FONCE }));
      pose(b, g.x + g.w + 2, g.y + g.h * 0.06 + i * (g.h * 0.88 - bh) / 3, bw, bh);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        fermerChoix();
        boire(cl * 10, gourde);
      });
      choix.appendChild(b);
    });
  }

  function ouvrirChoix() {
    choix.hidden = false;
    document.body.classList.add('choisir');
  }

  function fermerChoix() {
    choix.hidden = true;
    document.body.classList.remove('choisir');
  }

  function rendreChiffres(v) {
    const g = saisie.querySelector('.chiffres');
    if (!g) return;
    vider(g);
    if (!v) return;
    const w = parseFloat(saisie.style.width), h = parseFloat(saisie.style.height);
    const taille = Math.min(26, h * 0.5);
    const e = ecrire(v, { taille, graine: 'saisie', couleur: BLEU_FONCE });
    e.g.setAttribute('transform', 'translate(' + ((w - e.w) / 2).toFixed(1) + ' ' + ((h - taille) / 2).toFixed(1) + ')');
    g.appendChild(e.g);
  }

  function placer() {
    const W = M.W, U = M.utile, m = M.marge;
    const g0 = M.gauche + m * 0.6;
    const y0 = M.basDate;

    const gh = U * 0.38;
    const yp = y0 + U * 0.025;
    rectGourde = pose(gourde, g0, yp + U * 0.035, gh * 191 / 560, gh, -3);
    const v25 = photo($('verre25'), g0 + rectGourde.w + W * 0.02, yp, W * 0.29, 560 / 501, 4);
    photo($('tasse20'), v25.x + v25.w + W * 0.025, yp + U * 0.012, W * 0.22, 560 / 477, -5);
    photo($('verre20'), g0 + m * 0.2, rectGourde.y + gh + U * 0.03, W * 0.31, 560 / 433, 3);
    preparerChoix();

    const bh = 50, bw = Math.round(Math.min(100, W * 0.24));
    const yb = M.haut + U - m * 0.6 - bh;
    pose(saisie, g0 + m * 0.3, yb, bw, bh);
    saisie.querySelectorAll('svg').forEach((s) => s.remove());
    saisie.insertBefore(cadre(bw, bh, hasard('cadre')), quantite);
    rendreChiffres(quantite.value);

    vider(unite);
    const cl = svgTexte('CL', { taille: 20, graine: 'cl', couleur: ENCRE });
    unite.appendChild(cl);
    const xu = g0 + m * 0.3 + bw + 2;
    pose(unite, xu, yb + (bh - parseFloat(cl.getAttribute('height'))) / 2 + 2, null, null);

    vider(ok);
    const okS = svgTexte('OK', { taille: 22, graine: 'ok', couleur: BLEU_FONCE });
    ok.appendChild(okS);
    pose(ok, xu + parseFloat(cl.getAttribute('width')) + 4, yb, 60, bh);

    vider(gomme);
    gomme.appendChild(dessinGomme(hasard('gomme')));
    pose(gomme, Math.min(V.x0 - 86, W * 0.62), yb - 2, 76, 54);
  }

  function dessiner() {
    const rf = feuille.getBoundingClientRect();
    const cs = getComputedStyle(sonde);
    M = {
      W: rf.width,
      H: rf.height,
      haut: parseFloat(cs.paddingTop) || 0,
      bas: parseFloat(cs.paddingBottom) || 0,
      gauche: parseFloat(cs.paddingLeft) || 0
    };
    M.utile = M.H - M.haut - M.bas;
    M.marge = Math.round(Math.max(12, Math.min(22, M.W * 0.04)));

    V = {
      x0: M.W * 0.9,
      rx: Math.min(M.W * 0.47, M.utile * 0.26),
      haut: M.haut + M.utile * 0.27,
      bas: M.haut + M.utile * 0.85,
      trait: Math.max(3.2, M.W * 0.011)
    };
    V.apexY = V.haut + (V.bas - V.haut) * Math.pow(0.5, 1 / 1.15);
    V.apexX = bord(V.apexY);

    vider(dessin);
    dessin.setAttribute('width', M.W);
    dessin.setAttribute('height', M.H);
    dessin.setAttribute('viewBox', '0 0 ' + M.W + ' ' + M.H);

    const r = hasard('ventre' + aujourdhui);
    const defs = el('defs', {}, dessin);
    forme = el('path', {}, el('clipPath', { id: 'niveau' }, defs));
    dessin.appendChild(preparerEau(r));
    surface = el('path', { fill: 'none', stroke: BLEU_FONCE, 'stroke-width': (V.trait * 0.85).toFixed(2), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, dessin);
    dessin.appendChild(contourVentre(r));
    dessin.appendChild(nombril(r));
    totalG = el('g', {}, dessin);

    M.basDate = dessinerDate();
    placer();
    niveau = null;
    majTout(false);
  }

  // Gestes.
  function bulle(texte, n) {
    const rc = n.getBoundingClientRect(), rf = feuille.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'bulle';
    d.appendChild(svgTexte(texte, { taille: 26, graine: 'bulle', couleur: BLEU_FONCE }));
    d.style.left = (rc.left - rf.left + rc.width / 2).toFixed(1) + 'px';
    d.style.top = (rc.top - rf.top - 34).toFixed(1) + 'px';
    feuille.appendChild(d);
    setTimeout(() => d.remove(), 1300);
  }

  function secouer(n) {
    n.classList.remove('secoue');
    void n.offsetWidth;
    n.classList.add('secoue');
  }

  function boire(ml, source) {
    ajouter(ml);
    secouer(source);
    bulle('+' + Math.round(ml / 10), source);
    majTout(true);
  }

  for (const p of photos) {
    p.addEventListener('animationend', () => p.classList.remove('secoue'));
    p.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!choix.hidden) { fermerChoix(); return; }
      if (p.dataset.cl === 'choix') { ouvrirChoix(); return; }
      boire(Number(p.dataset.cl) * 10, p);
    });
  }

  feuille.addEventListener('click', () => { if (!choix.hidden) fermerChoix(); });

  quantite.addEventListener('input', () => {
    const v = quantite.value.replace(/\D/g, '').slice(0, 3);
    if (v !== quantite.value) quantite.value = v;
    rendreChiffres(v);
    ok.hidden = !(Number(v) > 0);
  });

  function valider() {
    const cl = Number(quantite.value);
    if (cl > 0 && cl <= 300) boire(cl * 10, ok);
    quantite.value = '';
    rendreChiffres('');
    ok.hidden = true;
    quantite.blur();
  }

  ok.addEventListener('click', (e) => { e.stopPropagation(); valider(); });
  quantite.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
  quantite.addEventListener('blur', () => setTimeout(() => window.scrollTo(0, 0), 50));

  gomme.addEventListener('click', (e) => {
    e.stopPropagation();
    const ml = retirer();
    if (!ml) return;
    bulle('-' + Math.round(ml / 10), gomme);
    majTout(true);
  });

  // Un nouveau jour, une page blanche.
  function verifierJour() {
    const j = cleJour(new Date());
    if (j === aujourdhui) return;
    aujourdhui = j;
    fermerChoix();
    dessiner();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    lire();
    verifierJour();
    majTout(false);
  });
  setInterval(verifierJour, 30000);

  let attente = 0;
  window.addEventListener('resize', () => {
    clearTimeout(attente);
    attente = setTimeout(() => { if (document.activeElement !== quantite) dessiner(); }, 150);
  });

  lire();
  dessiner();

  try {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) { /* page ouverte dans un cadre qui interdit le hors-ligne */ }
})();
