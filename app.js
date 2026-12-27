(() => {
'use strict';
const D = window.DATOS, P = D.personas, $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const doc = id => D.docs.find(d => d.id === id);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const CERT = { doc: 'Documentado', ded: 'Deducido', fam: 'Según la familia', pista: 'Pista sin conectar' };
const enlace = (t, u, tit = '') => `<a class="ln fuera" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(tit)}">${esc(t)}</a>`;
const afuera = h => [...(h.links || []).map(([t, u]) => enlace(t, u)), ...(h.actas || []).map(id => { const a = D.actas[id]; return enlace(a.donde.replace(/ \(.*/, ''), a.url, `${a.tipo}. ${a.donde}. ${a.sitio}`); })].join(' ');
const filaActa = a => `<a class="pers" href="${esc(a.url)}" target="_blank" rel="noopener">${ico('doc')}<span><b>${esc(a.tipo)} · ${a.anio}</b><span>${esc(a.donde)} · ${esc(a.sitio)} ↗</span></span></a>`;
const bandera = id => { const b = P[id]?.bandera; return b && D.banderas[b.id]; };
const ban = id => { const b = bandera(id); return b ? `<svg class="ban" role="img" aria-label="Bandera: ${esc(b.estado)}"><title>${esc(b.estado)}</title><use href="#b-${b.dib}"/></svg>` : ''; };
const banEn = (id, x, y, w) => { const b = bandera(id); return b ? `<use class="ban" href="#b-${b.dib}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${(w / 1.5).toFixed(2)}"/>` : ''; };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------- lo que agrega la persona (queda en este navegador) ---------- */
const CLAVE = 'arbol-la-spada';
let mio = { gente: [], notas: {}, fotos: {} };
try { mio = Object.assign(mio, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(mio)); return true; } catch (e) { return false; } };
const GEN = [null, ['Papá', 'Mamá'], ['Abuelo', 'Abuela'], ['Bisabuelo', 'Bisabuela'], ['Tatarabuelo', 'Tatarabuela'], ['Trastatarabuelo', 'Trastatarabuela']];
const camino = id => { // de la raíz a la persona: [raiz, ..., id]
  const cola = [[D.raiz]];
  while (cola.length) { const c = cola.shift(), p = P[c.at(-1)]; if (c.at(-1) === id) return c; for (const r of ['padre', 'madre']) if (p[r] && P[p[r]]) cola.push([...c, p[r]]); }
  return null;
};
function sumar(g) {
  if (!P[g.hijo] || P[g.hijo][g.rol]) return;
  P[g.hijo][g.rol] = g.id;
  const pal = g.nombre.trim().split(/\s+/), n = camino(g.hijo)?.length;
  P[g.id] = { nombre: g.nombre, corto: pal[0], ini: (pal[0][0] + (pal.length > 1 ? pal.at(-1)[0] : '')).toUpperCase(), propio: true, cert: 'fam', docs: [], fechas: g.nac || '',
    par: (!n ? ['Familiar', 'Familiar'] : GEN[n] || ['Antepasado', 'Antepasada'])[g.rol === 'padre' ? 0 : 1],
    historia: [[g.nac && `Nacimiento: ${g.nac}.`, g.lugar && `Lugar: ${g.lugar}.`].filter(Boolean).join(' '), g.fuente && `De dónde sale el dato: ${g.fuente}`].filter(Boolean) };
}
mio.gente.forEach(sumar);
const hijosDe = id => Object.keys(P).filter(k => P[k].padre === id || P[k].madre === id);
const otro = (k, id) => P[k].padre === id ? P[k].madre : P[k].padre;
const parejasDe = id => [...new Set([...(P[id].parejas || []), ...Object.keys(P).filter(k => P[k].parejas?.includes(id)), ...hijosDe(id).map(k => otro(k, id))])].filter(x => x && P[x]);
const uniones = id => { const hs = hijosDe(id), sin = hs.filter(k => !otro(k, id)); return [...(sin.length ? [{ con: null, hijos: sin }] : []), ...parejasDe(id).map(con => ({ con, hijos: hs.filter(k => otro(k, id) === con) }))]; };
const cabeza = (id, vistos = new Set()) => { // antepasado directo del que cuelga la rama de esta persona
  if (!id || !P[id] || vistos.has(id)) return null; vistos.add(id); if (camino(id)) return id;
  for (const x of [P[id].padre, P[id].madre, P[id].lazo?.con, ...parejasDe(id)]) { const c = cabeza(x, vistos); if (c) return c; } return null;
};

const ava = (id, cls = 'med') => { const f = mio.fotos[id]; return `<span class="ava ${cls}"${f ? ` style="background-image:url(${f})"` : ''}>${f ? '' : esc(P[id].ini)}</span>`; };
const filaPersona = (id, extra) => `<button class="pers" data-p="${id}">${ava(id)}<span><b>${esc(P[id].nombre)}</b><span>${esc(extra ?? [P[id].par, P[id].fechas].filter(Boolean).join(' · '))}</span></span>${bandera(id) ? `<span style="margin-left:auto">${ban(id)}</span>` : ''}</button>`;
const enlaceDoc = id => `<button class="lk" data-doc="${id}">${ico('doc')}${esc(doc(id).titulo)}</button>`;

/* ---------- vistas ---------- */
let vista = 'arbol';
const pintores = {};
function ir(v) {
  vista = v; cerrarPanel();
  $$('.vista').forEach(s => s.hidden = s.id !== 'v-' + v);
  $$('#tabs button').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#tabs [aria-current]').scrollIntoView({ inline: 'center', block: 'nearest' });
  $('#segCentro').innerHTML = ''; $('#ctrl').innerHTML = ''; $('#globo').hidden = true;
  pintores[v]();
  if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
}
const seg = (ops, act, fn) => { $('#segCentro').innerHTML = ops.map(o => `<button aria-pressed="${o === act}">${o}</button>`).join(''); $$('#segCentro button').forEach((b, i) => b.onclick = () => fn(ops[i])); };
const pantalla = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
const zoomHTML = `<div class="grupo"><button data-z="-1" aria-label="Alejar">${ico('menos')}</button><output id="pct">100%</output><button data-z="1" aria-label="Acercar">${ico('mas')}</button></div><button class="pill red full" data-full aria-label="Pantalla completa" title="Pantalla completa">${ico('full')}</button>`;

/* ---------- árbol ---------- */
const cam = { x: 0, y: 0, k: 1, base: 1 };
let gens = innerWidth < 820 ? 3 : 5, tipo = 'abanico', elegido = null, nodos = [], foco = 'cayetano';
const R = [80, 186, 304, 424, 530, 645, 765, 885, 1005, 1125], LETRA = [0, 0, 0, 0, 0, 11.5, 10.5, 8.3, 7.5, 6.2], // desde la 5.ª los nombres van a lo largo del radio
   COL = [['#D9CEBD', '#B9CFDF'], ['#D3C6B2', '#BBDDB9', '#ADC7DA', '#E0C3C3']];
const GR = Math.PI / 180, ABRE = 105;
const pto = (r, a) => [r * Math.sin(a * GR), -r * Math.cos(a * GR)].map(n => n.toFixed(2)).join(' ');
const gajo = (r0, r1, a, b) => `M${pto(r0, a)}A${r0} ${r0} 0 0 1 ${pto(r0, b)}L${pto(r1, b)}A${r1} ${r1} 0 0 0 ${pto(r1, a)}Z`;
const arco = (r, a, b) => `M${pto(r, a)}A${r} ${r} 0 0 1 ${pto(r, b)}`;
function casilla(g, i) { // persona en la casilla i de la generación g, y de quién sería hija la casilla
  let id = D.raiz, hijo = null, rol = null;
  for (let n = g - 1; n >= 0; n--) { hijo = id; rol = (i >> n) & 1 ? 'madre' : 'padre'; id = id && P[id][rol]; }
  return { id, hijo, rol };
}
const color = (g, i) => g === 1 ? COL[0][i] : COL[1][i >> (g - 2)];
const op = g => [1, 1, .92, .68, .55, .48, .42, .37, .33, .3][g];

function dibujar() {
  let s = '', saltos = '';
  if (tipo === 'abanico') {
    for (let g = 1; g <= gens; g++) {
      const n = 2 ** g, paso = 2 * ABRE / n;
      for (let i = 0; i < n; i++) {
        const a = -ABRE + i * paso, b = a + paso, c = casilla(g, i), r0 = R[g - 1], r1 = R[g];
        if (c.id && P[c.id].salto && g < gens) saltos += `<path class="salto" d="${arco(r1, a + .5, b - .5)}"/>`;
        if (g > 4) { if (c.hijo) s += gajoRadial(c, g, i, a, b); continue; }
        if (c.id) {
          const p = P[c.id], m = (r0 + r1) / 2, largo = paso * GR * m, ap = p.nombre.split(' '), corte = /^(la|de|di|del|della|lo)$/i.test(ap.at(-2)) ? -2 : -1, dos = ap.length > 1 && p.nombre.length * (g <= 3 ? 8.4 : 5.6) > largo - (g <= 3 ? 20 : 8);
          const lin = dos ? [ap.slice(0, corte).join(' '), ap.slice(corte).join(' ')] : [p.nombre], f = Math.min(g === 1 ? 19 : g === 2 ? 17.5 : g === 3 ? 15 : 10.5, Math.max(4.5, (largo - 8) / (Math.max(...lin.map(x => x.length)) * .5))), F = p.fechas && g < 5 ? [p.fechas] : [], tot = [...lin, ...F], bw = bandera(c.id) ? [0, 27, 24, 20, 15][g] : 0, baja = bw ? (bw / 1.5 + 4) / 2 : 0, rb = m + (tot.length - 1) / 2 * (f + 5) + f * .5 + 4 + bw / 3 - baja, med = (a + b) / 2;
          s += `<path class="gajo${elegido === c.id ? ' sel' : ''}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${esc(p.par)}" data-p="${c.id}" fill="${color(g, i)}" fill-opacity="${op(g)}" d="${gajo(r0, r1, a, b)}"/>`;
          tot.forEach((t, j) => { const r = m + ((tot.length - 1) / 2 - j) * (f + 5) - f * .32 - baja, id = `a${g}_${i}_${j}`; s += `<path id="${id}" d="${arco(r, a, b)}" fill="none"/><text${j >= lin.length ? ' class="fe"' : ''} font-size="${j >= lin.length ? Math.max(8, f * .68) : f}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(t)}</textPath></text>`; });
          if (bw) s += `<g transform="translate(${pto(rb, med)}) rotate(${med.toFixed(3)})">${banEn(c.id, -bw / 2, -bw / 3, bw)}</g>`;
        } else s += `<path class="vacio" tabindex="${c.hijo ? 0 : -1}" role="button" aria-label="${c.hijo ? 'Por descubrir: ' + c.rol + ' de ' + esc(P[c.hijo].nombre) : 'Por descubrir'}" data-h="${c.hijo || ''}" data-r="${c.rol}" fill-opacity="${g > 3 ? .55 : 1}" d="${gajo(r0, r1, a, b)}"/>`;
      }
    }
    const yo = P[D.raiz], f = mio.fotos[D.raiz];
    s += `<g class="nodo" tabindex="0" role="button" aria-label="${esc(yo.nombre)}" data-p="${D.raiz}"><circle r="70"/>${f ? `<clipPath id="cp"><circle cy="-14" r="28"/></clipPath><image href="${f}" x="-28" y="-42" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp)"/>` : `<text y="-6" font-size="29" font-style="italic" text-anchor="middle">${yo.ini}</text>`}<text y="30" font-size="15" text-anchor="middle">${esc(yo.nombre)}</text><text class="fe" y="46" font-size="10.5" text-anchor="middle">Vos</text>${banEn(D.raiz, -9, 51, 18)}</g>
      <g class="nodo" tabindex="0" role="button" aria-label="Franco La Spada, hermano" data-p="franco" transform="translate(0 112)"><rect x="-70" y="-17" width="140" height="34" rx="17"/>${banEn('franco', -60, -5, 15)}<text x="9" y="5" font-size="14" text-anchor="middle">Franco<tspan class="fe" font-size="10.5" dx="7">hermano</tspan></text></g>` + saltos;
  } else if (tipo === 'familia') {
    // hacia abajo: cada persona, debajo sus parejas, y a la derecha de cada pareja sus hijos
    const W = 262, H = 62; let cols = 0; nodos = [];
    const tarjeta = (id, x, y, par) => { const p = P[id], todo = [p.par, p.fechas].filter(Boolean).join(' · '), fe = todo.length > 24 && p.fechas ? p.fechas : todo, f = p.nombre.length > 21 ? 12 : 14; nodos.push({ id, x, y }); return `<g class="nodo${elegido === id ? ' sel' : ''}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${esc(p.par)}" data-p="${id}" transform="translate(${x} ${y})"><rect y="-25" width="206" height="50" rx="13"/><circle cx="25" r="15" style="fill:${par ? '#EFEEE6' : camino(id) ? '#D9CEBD' : '#D5E0D3'};filter:none"/><text x="25" y="4" font-size="11.5" font-style="italic" text-anchor="middle">${esc(p.ini)}</text><text x="50" y="-2" font-size="${f}">${esc(p.nombre)}</text><text class="fe" x="50" y="14" font-size="10.5">${esc(fe)}</text>${banEn(id, 183, 5, 16)}</g>`; };
    const poner = (id, g, y, vistos) => {
      const x = g * W; let fin = y + H, lin = '', tar = tarjeta(id, x, y); cols = Math.max(cols, g);
      if (vistos.has(id)) { s += tar; return fin; }
      for (const u of uniones(id)) {
        const yu = fin, xp = x + 20; let yk = yu;
        lin += `<path class="union" d="M${x + 8} ${y + 20}V${yu - 10}Q${x + 8} ${yu} ${xp} ${yu}"/>`;
        tar += u.con ? tarjeta(u.con, xp, yu, true) : `<g class="nodo nv" transform="translate(${xp} ${yu})"><rect y="-21" width="206" height="42" rx="12"/><text class="fe" x="103" y="4" font-size="11" text-anchor="middle">pareja por descubrir</text></g>`;
        for (const h of u.hijos) { lin += `<path class="union" d="M${xp + 206} ${yu}C${xp + 226} ${yu} ${x + W - 14} ${yk} ${x + W} ${yk}"/>`; yk = poner(h, g + 1, yk, new Set([...vistos, id])); }
        fin = Math.max(yk, yu + H) + 6;
      }
      s = lin + s + tar; return fin;
    };
    nodos.alto = poner(foco, 0, 0, new Set()) - H; nodos.ancho = cols * W + 226;
  } else {
    // cada rama ocupa solo el alto que necesita; lo que falta se dibuja hasta donde hay alguien
    const W = 262, H = 66; let filas = 0; nodos = [];
    const poner = (id, hijo, rol, g, i) => {
      const n = { id, hijo, rol, g, i, x: g * W - gens * W / 2 }, sigue = id && g < gens && (g < 4 || P[id].padre || P[id].madre);
      n.sube = sigue ? ['padre', 'madre'].map((r, j) => poner(P[id][r], id, r, g + 1, 2 * i + j)) : [];
      n.y = sigue ? (n.sube[0].y + n.sube[1].y) / 2 : filas++ * H; nodos.push(n); return n;
    };
    const y0 = poner(D.raiz, null, null, 0, 0).y; nodos.forEach(n => n.y -= y0); nodos.alto = filas * H;
    for (const c of nodos) {
      const { g, i, x, y } = c;
      for (const u of c.sube) s += `<path class="union${P[c.id].salto ? ' salto' : ''}" d="M${x + 206} ${y}C${x + 236} ${y} ${x + 232} ${u.y} ${x + W} ${u.y}"/>`;
      if (c.id) { const p = P[c.id]; s += `<g class="nodo" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${esc(p.par)}" data-p="${c.id}" transform="translate(${x} ${y})"><rect y="-25" width="206" height="50" rx="13"/><circle cx="25" r="15" style="fill:${g ? color(g, i) : '#E2E6DC'};filter:none"/><text x="25" y="4" font-size="11.5" font-style="italic" text-anchor="middle">${esc(p.ini)}</text><text x="50" y="${p.fechas ? -2 : 5}" font-size="${p.nombre.length > 21 ? 12.5 : 14}">${esc(p.nombre)}</text><text class="fe" x="50" y="14" font-size="10.5">${esc(p.fechas)}</text>${banEn(c.id, 183, 5, 16)}</g>`; }
      else s += `<g class="nodo nv" ${c.hijo ? 'tabindex="0" role="button"' : ''} aria-label="Por descubrir" data-h="${c.hijo || ''}" data-r="${c.rol}" transform="translate(${x} ${y})"><rect y="-21" width="206" height="42" rx="12"/><text class="fe" x="103" y="4" font-size="11" text-anchor="middle">por descubrir</text></g>`;
    }
  }
  $('#mundo').innerHTML = s;
}
function gajoRadial(c, g, i, a, b) {
  const r0 = R[g - 1], r1 = R[g], d = gajo(r0, r1, a, b);
  if (!c.id) return `<path class="vacio" tabindex="0" role="button" aria-label="Por descubrir: ${c.rol} de ${esc(P[c.hijo].nombre)}" data-h="${c.hijo}" data-r="${c.rol}" fill-opacity=".45" d="${d}"/>`;
  const p = P[c.id], med = (a + b) / 2, ancho = (b - a) * GR * r0, corte = p.nombre.match(/^(.+?) ((?:(?:La|Di|di|della) )?\S+)$/), lin = g === 5 && p.nombre.length > 17 && corte ? [corte[1], corte[2]] : [p.nombre];
  const hay = bandera(c.id) ? 1 : 0, f = Math.min(LETRA[g], (r1 - r0 - 14 - hay * 3) / (Math.max(...lin.map(x => x.length)) * .5 + hay * 1.35)), alto = f + 2.4, F = p.fechas && ancho > (lin.length + 1) * alto ? [p.fechas] : [], tot = [...lin, ...F], fe = Math.min(f * .72, (r1 - r0 - 12 - hay * (f * 1.35 + 3)) / ((p.fechas || ' ').length * .52)), bw = hay * f * 1.35, lt = Math.max(...lin.map(x => x.length * f * .5), ...F.map(x => x.length * fe * .52)), cx = hay * (bw + 3) / 2;
  return `<path class="gajo${elegido === c.id ? ' sel' : ''}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${esc(p.par)}" data-p="${c.id}" fill="${color(g, i)}" fill-opacity="${op(g)}" d="${d}"/><g transform="translate(${pto((r0 + r1) / 2, med)}) rotate(${(med < 0 ? med + 90 : med - 90).toFixed(3)})">${hay ? banEn(c.id, -(lt + bw + 3) / 2, -bw / 3, bw) : ''}${tot.map((t, j) => `<text${j >= lin.length ? ' class="fe"' : ''} x="${cx.toFixed(2)}" y="${((j - (tot.length - 1) / 2) * alto + f * .33).toFixed(2)}" font-size="${(j >= lin.length ? fe : f).toFixed(2)}" text-anchor="middle">${esc(t)}</text>`).join('')}</g>`;
}
function camara() { $('#mundo').setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.k})`); const o = $('#pct'); if (o && vista === 'arbol') o.textContent = Math.round(cam.k / cam.base * 100) + '%'; }
function encuadrar() {
  const w = innerWidth, h = innerHeight, mv = w < 820, t = mv ? 70 : 78, b = mv ? 124 : 88;
  let bw, bh, cy;
  if (tipo === 'familia') { // si no entra entera a un tamaño legible, arranca arriba a la izquierda y se arrastra
    const kw = (w - (mv ? 24 : 80)) / nodos.ancho, kh = (h - t - b) / (nodos.alto + 56); cam.k = cam.base = lim(Math.min(kw, kh), mv ? .72 : .7, 1.15);
    cam.x = Math.max(mv ? 12 : 40, (w - nodos.ancho * cam.k) / 2); cam.y = Math.max(t + 28 * cam.k, t + (h - t - b - nodos.alto * cam.k) / 2); return camara();
  }
  if (tipo === 'abanico') { bw = 2 * R[gens]; const abajo = Math.max(140, R[gens] * .262); bh = R[gens] + abajo; cy = (abajo - R[gens]) / 2; } else { bw = gens * 262 + 206; bh = nodos.alto; cy = 0; }
  const kw = (w - (mv ? 20 : 80)) / bw, kh = (h - t - b) / bh;
  cam.k = cam.base = tipo === 'abanico' ? Math.min(kw, kh) : Math.min(kw, Math.max(kh, .8)); // en ramas entra el ancho; el alto se recorre
  cam.x = w / 2 - (tipo === 'abanico' ? 0 : 103 * cam.k); cam.y = t + (h - t - b) / 2 - cy * cam.k; camara();
}
function acercar(f, cx = innerWidth / 2, cy = innerHeight / 2) { const k = lim(cam.k * f, cam.base * .3, cam.base * 10), r = k / cam.k; cam.x = cx - (cx - cam.x) * r; cam.y = cy - (cy - cam.y) * r; cam.k = k; camara(); }
pintores.arbol = () => {
  const jefes = Object.keys(P).filter(k => { const n = camino(k)?.length; return k === foco || n > 1 && n < 5 && hijosDe(k).length; });
  $('#ctrl').innerHTML = `${tipo === 'familia' ? `<label class="pill">${ico('arbol')}<select id="selF" aria-label="De quién es la familia">${jefes.map(k => `<option value="${k}"${k === foco ? ' selected' : ''}>${esc(P[k].nombre)}</option>`).join('')}</select></label>` : `<label class="pill">${ico('arbol')}<select id="selG" aria-label="Generaciones">${[2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${n === gens ? ' selected' : ''}>${n + 1} generaciones</option>`).join('')}</select></label>`}<label class="pill"><select id="selT" aria-label="Forma del árbol"><option value="abanico">Abanico</option><option value="ramas"${tipo === 'ramas' ? ' selected' : ''}>Ramas</option><option value="familia"${tipo === 'familia' ? ' selected' : ''}>Familia</option></select></label>${zoomHTML}`;
  if ($('#selG')) $('#selG').onchange = e => { gens = +e.target.value; dibujar(); encuadrar(); }; if ($('#selF')) $('#selF').onchange = e => verFamilia(e.target.value);
  $('#selT').onchange = e => { tipo = e.target.value; pintores.arbol(); };
  dibujar(); encuadrar();
};
const lz = $('#lienzo'), globo = $('#globo');
arrastrable(lz, (dx, dy) => { cam.x += dx; cam.y += dy; camara(); }, (f, x, y) => acercar(f, x, y), e => tocar(e.target.closest('[data-p],[data-h]')));
function tocar(el) { if (!el) return; if (el.dataset.p) abrirPersona(el.dataset.p); else if (el.dataset.h) agregar(el.dataset.h, el.dataset.r); }
lz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e.target.closest('[data-p],[data-h]')); } });
lz.addEventListener('pointermove', e => {
  const el = e.target.closest('[data-p],[data-h],.vacio'); if (!el || e.buttons) return void (globo.hidden = true);
  globo.textContent = el.dataset.p ? `${P[el.dataset.p].nombre} · ${P[el.dataset.p].par}${bandera(el.dataset.p) ? ' · ' + bandera(el.dataset.p).estado : ''}` : el.dataset.h ? `Por descubrir: ${el.dataset.r === 'padre' ? 'papá' : 'mamá'} de ${P[el.dataset.h].nombre}` : 'Por descubrir';
  globo.hidden = false; globo.style.left = e.clientX + 'px'; globo.style.top = e.clientY + 'px';
});
lz.addEventListener('pointerleave', () => globo.hidden = true);

/* arrastre, rueda y pellizco, compartido por árbol, mapa y visor */
function arrastrable(el, mover, zoom, clic) {
  const ps = new Map(); let mov = 0, dist = 0, ini = null;
  el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.flecha,.marca')) return; ps.set(e.pointerId, [e.clientX, e.clientY]); if (ps.size === 1) { mov = 0; ini = e; } dist = 0; });
  addEventListener('pointermove', e => {
    if (!ps.has(e.pointerId)) return; const a = ps.get(e.pointerId), b = [e.clientX, e.clientY]; ps.set(e.pointerId, b);
    if (ps.size === 2) { const [p, q] = [...ps.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) zoom(d / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); dist = d; mov = 99; return; }
    mov += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (mov > 4) { el.classList.add('arr'); mover(b[0] - a[0], b[1] - a[1]); }
  });
  const fin = e => { if (!ps.delete(e.pointerId)) return; el.classList.remove('arr'); if (!ps.size && mov <= 4 && e.type === 'pointerup') clic?.(ini); };
  addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, { passive: false });
}

/* ---------- panel ---------- */
const panel = $('#panel');
let volver = null;
function abrirPanel(html) { volver = volver || document.activeElement; panel.innerHTML = `<button class="cerrar" data-cierra aria-label="Cerrar">${ico('x')}</button>` + html; panel.hidden = false; panel.scrollTop = 0; document.body.classList.add('conpanel'); panel.querySelector('.cerrar').focus({ preventScroll: true }); }
function cerrarPanel() { if (panel.hidden) return; panel.hidden = true; document.body.classList.remove('conpanel'); if (elegido) { elegido = null; if (vista === 'arbol') dibujar(); } if (lugarSel) { lugarSel = null; if (vista === 'lugares') pintarMapa(); } volver?.focus?.({ preventScroll: true }); volver = null; }
const evento = (h, conLugar = true) => `<div class="ev"><small>${esc(h.fecha)}${conLugar && h.lugar ? ' · ' + esc(D.lugares[h.lugar].nombre) : ''}</small><b>${esc(h.titulo)}</b><p>${esc(h.texto)}</p><span class="tag ${h.cert}">${CERT[h.cert]}</span> ${h.docs.map(enlaceDoc).join(' ')} ${afuera(h)}</div>`;

function abrirPersona(id, tab = 'historia') {
  const p = P[id]; elegido = id; if (vista === 'arbol') { dibujar(); globo.hidden = true; }
  const T = { historia: 'Historia', familia: 'Familia', fuentes: 'Fuentes', notas: 'Notas' };
  abrirPanel(`<div class="cab"><span class="ava"${mio.fotos[id] ? ` style="background-image:url(${mio.fotos[id]})"` : ''}>${mio.fotos[id] ? '' : esc(p.ini)}<label class="cam" title="Poner una foto">${ico('cam')}<input type="file" accept="image/*" aria-label="Poner una foto de ${esc(p.nombre)}"></label></span>
    <div><h2>${esc(p.nombre)} ${ban(id)}</h2><p class="sub">${esc([p.par, p.fechas].filter(Boolean).join(' · '))}</p>${p.alias ? `<p class="sub">También: ${esc(p.alias)}</p>` : ''}</div></div>
    <div class="dosb"><button class="b1" data-ver="${id}">${ico('arbol')}Ver en el árbol</button><button class="b2" data-tab="notas">${ico('nota')}Escribir una nota</button></div>
    <div class="pes" role="tablist">${Object.entries(T).map(([k, t]) => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join('')}</div><div id="cuerpo"></div>`);
  const pinta = t => {
    $$('.pes button', panel).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
    const c = $('#cuerpo'), hs = D.hechos.filter(h => h.gente.includes(id)), ds = p.docs.map(doc);
    if (t === 'historia') {
      const cm = camino(id), sal = [...new Set((cm || []).map(x => P[x].salto).filter(Boolean))];
      c.innerHTML = (cm && cm.length > 2 ? `<div class="ruta">${ico('ruta')}<span>${cm.reverse().map(x => esc(P[x].corto)).join(' → ')}</span></div>` : '') + (p.historia.map(x => `<p>${esc(x)}</p>`).join('') || '<p class="chico">Todavía no hay más datos.</p>') +
        (bandera(id) ? (({ estado, epoca, texto, fuentes }, b) => `<section class="origen">${ban(id)}<div><h3>${esc(estado)}</h3><p class="chico">${esc(b.lugar)} · bandera de ${esc(epoca)}${b.dudosa ? ' <span class="tag ded">Probable</span>' : ''}</p><p>${esc(b.por)} ${esc(texto)}</p><span class="chico">${fuentes.map(([n, u]) => enlace(n, u)).join(' · ')}</span></div></section>`)(bandera(id), p.bandera) : '') +
        (p.epoca ? `<section class="epoca"><h3>Cómo era entonces <span class="tag ctx">Contexto</span></h3>${p.epoca.map(k => { const [t, x, fu] = D.contexto[k]; return `<p><b>${esc(t)}.</b> ${esc(x)}<br><span class="chico">${fu.map(([n, u]) => u ? enlace(n, u) : esc(n)).join(' · ')}</span></p>`; }).join('')}</section>` : '') +
        (p.cert === 'fam' ? '<p><span class="tag fam">Según la familia</span></p>' : '') +
        (sal.length ? `<details class="aviso"><summary>Esta rama depende de ${plural(sal.length, 'vínculo sin prueba directa', 'vínculos sin prueba directa')}</summary>${sal.map(x => `<p>${esc(x)}</p>`).join('')}</details>` : '') +
        (ds.length ? `<h3>Documentos</h3><div class="fila">${ds.map(d => `<button data-doc="${d.id}" title="${esc(d.titulo)}"><img src="img/${d.img[0]}" alt="${esc(d.tipo + ', ' + d.fecha)}"${d.suave ? ' class="suave"' : ''}></button>`).join('')}</div>` : '') +
        (hs.length ? `<h3>Hechos de su vida</h3>${hs.map(h => evento(h)).join('')}` : '') + (p.pistas ? `<h3>Pistas para seguir</h3>${p.pistas.map(k => evento(D.hechos.find(h => h.id === k))).join('')}` : '') + (p.propio ? `<p style="margin-top:24px"><button class="b2" data-quitar="${id}">Quitar del árbol</button></p>` : '');
    } else if (t === 'familia') {
      const hijos = hijosDe(id), par = parejasDe(id), sinHijos = hijos.filter(k => !otro(k, id)), sinPar = sinHijos.length ? 1 : 0, her = [], medios = [], lazos = Object.keys(P).filter(k => P[k].lazo?.con === id);
      for (const k of Object.keys(P)) if (k !== id && ['padre', 'madre'].some(r => p[r] && P[k][r] === p[r])) (P[k].padre === p.padre && P[k].madre === p.madre ? her : medios).push(k);
      const falta = r => `<button class="pers" data-h="${id}" data-r="${r}"><span class="ava med" style="background:none;border:1px dashed #BDBFB2">?</span><span><b>${r === 'padre' ? 'Papá' : 'Mamá'} por descubrir</b><span>Agregar si sabés el nombre</span></span></button>`;
      c.innerHTML = `<h3 style="margin-top:8px">Padres</h3>${['padre', 'madre'].map(r => p[r] ? filaPersona(p[r]) : falta(r)).join('')}` + (par.length || sinPar ? `<h3>${par.length + sinPar > 1 ? 'Parejas' : 'Pareja'}</h3>${par.map(x => filaPersona(x)).join('')}${sinPar ? `<p class="chico">Falta saber con quién tuvo a ${sinHijos.map(x => esc(P[x].corto)).join(', ').replace(/, ([^,]*)$/, ' y $1')}.</p>` : ''}` : '') + (hijos.length ? `<h3>Hijos</h3>${hijos.map(x => filaPersona(x)).join('')}` : '') + (her.length ? `<h3>Hermanos</h3>${her.map(x => filaPersona(x)).join('')}` : '') + (medios.length ? `<h3>Medios hermanos</h3>${medios.map(x => filaPersona(x)).join('')}` : '') + (lazos.length || p.lazo ? `<h3>Otros parientes</h3>${lazos.map(x => filaPersona(x, P[x].lazo.como)).join('')}${p.lazo ? filaPersona(p.lazo.con, p.lazo.como) : ''}` : '') + (hijos.length || par.length ? `<p style="margin-top:20px"><button class="b2" data-fam="${id}">${ico('arbol')}Abrir su familia</button></p>` : '');
    } else if (t === 'fuentes') {
      const as = Object.values(D.actas).filter(a => a.gente.includes(id));
      c.innerHTML = (ds.length ? '<h3 style="margin-top:8px">Papeles de la familia</h3>' + ds.map(d => `<button class="pers" data-doc="${d.id}">${ico('doc')}<span><b>${esc(d.tipo)} · ${esc(d.fecha)}</b><span>${esc(d.fuente)}</span></span></button>`).join('') : '') + (as.length ? `<h3${ds.length ? '' : ' style="margin-top:8px"'}>Archivos públicos</h3>${as.map(filaActa).join('')}` : '') || '<p class="chico">Todavía no hay documentos de esta persona.</p>';
    } else { c.innerHTML = `<label class="chico" for="nt">Lo que recuerdes: anécdotas, apodos, trabajos, comidas. Se guarda solo en este navegador.</label><textarea id="nt" style="margin-top:8px">${esc(mio.notas[id] || '')}</textarea><p class="chico" id="ok" aria-live="polite"></p>`; const n = $('#nt'); n.oninput = () => { if (n.value.trim()) mio.notas[id] = n.value; else delete mio.notas[id]; $('#ok').textContent = guardar() ? 'Guardado' : 'No se pudo guardar en este navegador'; }; if (tab !== 'notas') n.focus(); }
  };
  panel.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) pinta(b.dataset.tab); };
  panel.querySelector('.cam input').onchange = e => ponerFoto(id, e.target.files[0]);
  pinta(tab);
}
function ponerFoto(id, f) {
  if (!f) return; const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const c = document.createElement('canvas'), l = Math.min(im.width, im.height); c.width = c.height = 240; c.getContext('2d').drawImage(im, (im.width - l) / 2, (im.height - l) / 3, l, l, 0, 0, 240, 240); mio.fotos[id] = c.toDataURL('image/jpeg', .85); URL.revokeObjectURL(u); guardar(); abrirPersona(id); };
  im.src = u;
}
function verFamilia(id, sel = null) {
  foco = id; tipo = 'familia'; ir('arbol'); elegido = sel; if (sel) dibujar();
  const n = sel && nodos.find(x => x.id === sel); if (n && (innerWidth < 820 || nodos.alto * cam.k > innerHeight - 170)) { cam.x = innerWidth / 2 - (n.x + 103) * cam.k; cam.y = innerHeight / 2 - n.y * cam.k; camara(); }
}
function verEnArbol(id) {
  if (!camino(id)) { const c = cabeza(id); return verFamilia(c || id, id); }
  if (tipo === 'familia') tipo = 'abanico';
  const c = camino(id); ir('arbol'); let g = c ? c.length - 1 : 0;
  if (g > gens) { gens = g; pintores.arbol(); }
  elegido = id; dibujar();
  const n = tipo === 'ramas' && nodos.find(x => x.id === id); if (n) { cam.k = Math.max(cam.base, .9); cam.x = innerWidth / 2 - (n.x + 103) * cam.k; cam.y = innerHeight / 2 - n.y * cam.k; camara(); }
  if (g && tipo === 'abanico') { let i = 0; for (let n = 1; n < c.length; n++) i = i * 2 + (P[c[n - 1]].madre === c[n] ? 1 : 0); const paso = 2 * ABRE / 2 ** g, a = (-ABRE + (i + .5) * paso) * GR, r = (R[g - 1] + R[g]) / 2; cam.k = Math.max(cam.base * 2, g > 4 ? 1.35 : 0); cam.x = innerWidth / 2 - r * Math.sin(a) * cam.k; cam.y = innerHeight / 2 + r * Math.cos(a) * cam.k; camara(); }
}

/* ---------- documentos ---------- */
let modoDoc = 'Galería', zDoc = 1;
pintores.docs = () => {
  seg(['Galería', 'Índice', 'Archivos'], modoDoc, m => { modoDoc = m; pintores.docs(); });
  $('#ctrl').innerHTML = modoDoc === 'Galería' ? zoomHTML : ''; if ($('#pct')) $('#pct').textContent = Math.round(zDoc * 100) + '%';
  const v = $('#v-docs'); v.style.setProperty('--z', zDoc);
  if (modoDoc === 'Archivos') { v.innerHTML = `<div class="indice"><p class="chico">${Object.keys(D.actas).length} registros de archivos públicos. Se abren en el sitio de cada archivo; FamilySearch pide una cuenta gratis.</p><table><thead><tr><th>Año</th><th>Acta</th><th class="nomovil">Personas</th></tr></thead><tbody>${Object.values(D.actas).sort((a, b) => a.anio - b.anio).map(a => `<tr><td class="nw">${a.anio}</td><td><a class="acta" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.tipo)}</a><br><span class="chico">${esc(a.donde)} · ${esc(a.sitio)}</span></td><td class="nomovil chico">${a.gente.length ? a.gente.map(g => `<button class="ln" data-p="${g}">${esc(P[g].nombre)}</button>`).join(', ') : 'Pista sin conectar'}</td></tr>`).join('')}</tbody></table></div>`; return; }
  v.innerHTML = modoDoc === 'Galería' ? `<div class="galeria">${D.docs.flatMap(d => d.img.map((im, i) => `<button class="pieza" data-doc="${d.id}" data-pag="${i}"><img${d.suave ? ' class="suave"' : ''} src="img/${im}" alt="${esc(d.tipo)}, ${esc(d.fecha)}" width="${d.dim[i][0]}" height="${d.dim[i][1]}" style="width:auto;height:auto"><span>${esc(d.titulo)}</span><small>${esc(d.fecha)}${d.img.length > 1 ? ` · hoja ${i + 1}` : ''}</small></button>`)).join('')}</div>`
    : `<div class="indice"><table><thead><tr><th>Fecha</th><th>Documento</th><th class="nomovil">Personas</th></tr></thead><tbody>${D.docs.map(d => `<tr data-doc="${d.id}"><td class="nw">${esc(d.fecha)}</td><td><button>${esc(d.titulo)}</button><br><span class="chico">${esc(d.tipo)} · ${esc(d.fuente)}</span></td><td class="nomovil chico">${d.gente.map(g => esc(P[g].corto)).join(', ')}</td></tr>`).join('')}</tbody></table></div>`;
};

/* ---------- visor ---------- */
const visor = $('#visor'); let V = null;
function abrirDoc(id, pag = 0) {
  if (!V) V = { volver: document.activeElement, info: true }; Object.assign(V, { d: doc(id), i: D.docs.findIndex(d => d.id === id), pag, zona: -1, idi: V.idi || 'es' });
  visor.hidden = false; visor.classList.toggle('info', V.info);
  const d = V.d, n = x => String(x).padStart(2, '0');
  visor.innerHTML = `<div class="arr"><span>${n(V.i + 1)} / ${n(D.docs.length)}</span><div class="bot"><button class="vb" data-info aria-pressed="${V.info}" aria-label="Mostrar u ocultar la ficha">${ico('info')}</button><button class="vb" data-cierrav aria-label="Cerrar">${ico('x')}</button></div></div>
    <div class="hoja"></div><button class="vb flecha a" data-paso="-1" aria-label="Documento anterior">${ico('izq')}</button><button class="vb flecha b" data-paso="1" aria-label="Documento siguiente">${ico('der')}</button>
    <div class="leyenda"><div><em>${esc(d.titulo)}</em><small>${esc(d.fecha)} · ${esc(d.fuente)}</small></div>${d.img.length > 1 ? `<div class="zoomv">${d.img.map((_, i) => `<button data-pag="${i}" aria-label="Hoja ${i + 1}">${i + 1}</button>`).join('')}</div>` : ''}<div class="zoomv"><button data-zv="-1" aria-label="Alejar">${ico('menos')}</button><output></output><button data-zv="1" aria-label="Acercar">${ico('mas')}</button></div></div>
    <div class="ficha"><span class="chico">${esc(d.tipo)} · ${esc(d.fecha)}</span><h2>${esc(d.titulo)}</h2><p>${esc(d.desc)}</p>${d.zonas.map((z, i) => `<button class="zona" data-zona="${i}" aria-pressed="false">${ico('mira')}<span>${esc(z[0])}</span></button>`).join('')}
      <h3>Texto <span class="idi">${[['es', 'Español'], ['it', 'Italiano']].map(([k, t]) => `<button data-idi="${k}" aria-pressed="${k === V.idi}">${t}</button>`).join('')}</span></h3><div id="txt"></div><h3>Personas</h3>${d.gente.map(g => filaPersona(g)).join('')}</div>`;
  arrastrable($('.hoja'), (dx, dy) => { V.x += dx; V.y += dy; lamina(); }, zoomVisor);
  texto(); hoja(pag); visor.querySelector('[data-cierrav]').focus({ preventScroll: true });
}
const texto = () => { const d = V.d; $('#txt').innerHTML = `<p class="chico">${V.idi === d.idioma ? 'Transcripción del original. Los números de documento y domicilios actuales están omitidos.' : V.idi === 'es' ? 'Traducción del italiano.' : 'Resumen de la traducción que estaba en tu carpeta.'}</p>` + d[V.idi].map(t => `<p>${esc(t)}</p>`).join(''); $$('.idi button', visor).forEach(b => b.setAttribute('aria-pressed', b.dataset.idi === V.idi)); };
function hoja(p) { V.pag = p; const [w, h] = V.d.dim[p]; V.w = w; V.h = h; $('.hoja').innerHTML = `<div class="lam" style="width:${w}px;height:${h}px"><img draggable="false"${V.d.suave ? ' class="suave"' : ''} src="img/${V.d.img[p]}" alt="${esc(V.d.tipo)}, hoja ${p + 1}"></div>`; $$('[data-pag]', visor).forEach(b => b.style.color = +b.dataset.pag === p ? '#fff' : ''); entera(); }
function entera() { const c = $('.hoja').getBoundingClientRect(); V.k = V.k0 = Math.min((c.width - 150) / V.w, c.height / V.h); V.x = (c.width - V.w * V.k) / 2; V.y = (c.height - V.h * V.k) / 2; lamina(); }
function lamina(ani) { const l = $('.lam'); l.classList.toggle('ani', !!ani); l.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.k})`; $('.leyenda output').textContent = Math.round(V.k / V.k0 * 100) + '%'; }
function zoomVisor(f, x, y) { const c = $('.hoja').getBoundingClientRect(), k = lim(V.k * f, V.k0 * .6, V.k0 * 12), r = k / V.k; x = (x ?? c.left + c.width / 2) - c.left; y = (y ?? c.top + c.height / 2) - c.top; V.x = x - (x - V.x) * r; V.y = y - (y - V.y) * r; V.k = k; lamina(); }
function irZona(i) {
  const igual = V.zona === i; V.zona = igual ? -1 : i; $$('.zona', visor).forEach((b, j) => b.setAttribute('aria-pressed', j === V.zona)); $('.marco')?.remove();
  if (igual) return entera(); const [, p, x, y, w, h] = V.d.zonas[i]; if (p !== V.pag) { hoja(p); $('.lam').offsetWidth; }
  const c = $('.hoja').getBoundingClientRect(), W = w * V.w, H = h * V.h; V.k = Math.min((c.width - 90) / W, c.height * .55 / H, V.k0 * 9); V.x = c.width / 2 - (x * V.w + W / 2) * V.k; V.y = c.height / 2 - (y * V.h + H / 2) * V.k; lamina(true);
  $('.lam').insertAdjacentHTML('beforeend', `<div class="marco" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;border-width:${2 / V.k}px"></div>`);
}
function cerrarVisor() { visor.hidden = true; visor.innerHTML = ''; const v = V?.volver; V = null; if (v?.isConnected) v.focus({ preventScroll: true }); }
visor.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cierrav' in d) cerrarVisor(); else if (d.paso) abrirDoc(D.docs[(V.i + +d.paso + D.docs.length) % D.docs.length].id); else if (d.pag) hoja(+d.pag); else if (d.zv) zoomVisor(+d.zv > 0 ? 1.4 : 1 / 1.4); else if (d.zona) irZona(+d.zona); else if (d.idi) { V.idi = d.idi; texto(); }
  else if ('info' in d) { V.info = !V.info; visor.classList.toggle('info', V.info); b.setAttribute('aria-pressed', V.info); entera(); } else if (d.p) { cerrarVisor(); abrirPersona(d.p); }
});

/* ---------- línea de tiempo ---------- */
let modoT = 'Historias';
pintores.tiempo = () => {
  seg(['Historias', 'Todos los hechos'], modoT, m => { modoT = m; pintores.tiempo(); $('#v-tiempo').scrollTop = 0; });
  const h = modoT === 'Historias' ? D.hechos.filter(x => x.historia) : D.hechos;
  $('#v-tiempo').innerHTML = `<div class="linea ${modoT === 'Historias' ? '' : 'todos'}">${h.map(x => { const d = doc(x.docs[0]), ac = D.actas[x.actas?.[0]]; return modoT === 'Historias'
    ? `<article class="hito"><div class="an">${x.anio}</div><div class="eje"></div><div class="cu">${ac ? `<a class="fo carta" href="${esc(ac.url)}" target="_blank" rel="noopener"><small>${esc(ac.tipo)}</small><b>${esc(ac.donde.replace(/ \(.*/, ''))}</b><span>Ver en ${esc(ac.sitio)} ↗</span></a>` : `<button class="fo" data-doc="${d.id}" aria-label="Abrir ${esc(d.titulo)}"><img src="img/${d.img[0]}" alt=""${d.suave ? ' class="suave"' : ''}></button>`}<div><h2>${esc(x.titulo)}</h2><p>${esc(x.texto)}</p><div class="caras">${x.gente.map(g => `<button data-p="${g}" title="${esc(P[g].nombre)}" aria-label="${esc(P[g].nombre)}">${ava(g, '')}</button>`).join('')}<span>${x.gente.slice(0, 2).map(g => esc(P[g].nombre)).join(', ')}${x.gente.length > 2 ? ` y ${x.gente.length - 2} más` : ''}</span></div></div></div></article>`
    : `<article class="hito"><div class="an">${esc(x.fecha)}</div><div class="eje"></div><div class="cu"><h2>${esc(x.titulo)}</h2><p>${esc(x.texto)}</p><span class="tag ${x.cert}">${CERT[x.cert]}</span> ${x.docs.map(enlaceDoc).join(' ')} ${afuera(x)}</div></article>`; }).join('')}</div>`;
};

/* ---------- lugares ---------- */
const mapa = $('#mapa'), M = { x: 0, y: 0, k: 1, base: 1 }; let lugarSel = null, periodo = 'todos';
const PER = { todos: ['Todos los años', 0, 9999], z: ['Hasta 1899', 0, 1899], a: ['1900 a 1953', 1900, 1953], b: ['1954 a 1998', 1954, 1998], c: ['Desde 1999', 1999, 9999] };
const pr = (lon, lat) => [(lon + 180) / 360, .5 - Math.log(Math.tan(Math.PI / 4 + lat * GR / 2)) / (2 * Math.PI)];
const pares = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(pr(a[i], a[i + 1])); return r; };
const TI = MAPA.tierra.map(pares), RIO = pares(MAPA.rio), LIM = pares(MAPA.limite);
const zonaDe = i => { const [lon, lat] = D.lugares[i].pos[0]; return lon > 0 ? 'Italia' : lat > 0 && lon < -30 ? 'Estados Unidos' : lat > 0 ? 'España' : lat > -33 ? 'Entre Ríos' : 'Buenos Aires y Lanús'; };
const rotulo = ids => { // nombre de un grupo de lugares que en el mapa quedan pegados
  if (ids.every(i => D.lugares[i].cerca)) return 'Rutino y alrededores';
  const z = [...new Set(ids.map(zonaDe))], eu = z.filter(x => x === 'Italia' || x === 'España').length;
  return z.length === 1 ? (ids.includes('esquina') ? 'Entre Ríos y Corrientes' : z[0]) : eu === z.length ? 'Italia y España' : eu ? '' : 'Argentina';
};
const hechosDe = l => D.hechos.filter(h => h.lugar === l && h.anio >= PER[periodo][1] && h.anio <= PER[periodo][2]);
function encajar(pts, margen = 130) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mv = innerWidth < 820, w = innerWidth - (panel.hidden || mv ? 0 : 530), h = innerHeight * (mv && !panel.hidden ? .24 : 1), mg = Math.min(margen, w * .2, h * .3), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); M.k = Math.min((w - 2 * mg) / Math.max(x1 - x0, 6e-5), (h - 2 * mg) / Math.max(y1 - y0, 6e-5), 3.2e6); M.x = w / 2 - (x0 + x1) / 2 * M.k; M.y = h / 2 - (y0 + y1) / 2 * M.k; pintarMapa(); }
function pintarMapa() {
  const w = innerWidth, h = innerHeight, dp = devicePixelRatio || 1; if (mapa.width !== w * dp || mapa.height !== h * dp) { mapa.width = w * dp; mapa.height = h * dp; }
  const c = mapa.getContext('2d'); c.setTransform(dp, 0, 0, dp, 0, 0); c.fillStyle = '#DCE7E6'; c.fillRect(0, 0, w, h);
  const X = p => p[0] * M.k + M.x, Y = p => p[1] * M.k + M.y, tr = (a, z) => { c.beginPath(); a.forEach((p, i) => i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p))); if (z) c.closePath(); };
  c.lineJoin = 'round'; c.lineWidth = 1; c.strokeStyle = '#C3D3D1'; TI.forEach(t => { tr(t, true); c.fillStyle = '#FAFAF4'; c.fill(); c.stroke(); });
  if (M.k > 40000) { c.strokeStyle = '#DAD9CB'; c.setLineDash([5, 5]); tr(LIM); c.stroke(); c.setLineDash([]); c.strokeStyle = '#C5D8D6'; c.lineWidth = lim(M.k / 250000, 1.5, 7); tr(RIO); c.stroke(); }
  if (M.k < 20000 && (periodo === 'todos' || periodo === 'a')) { c.strokeStyle = '#80592F'; c.globalAlpha = .5; c.lineWidth = 1.4; c.setLineDash([3, 6]); for (const l of [[15.07, 40.3, .2], [14.8, 37.4, .12], [15.84, 40.05, .26, -59.65, -30.74], [-6.88, 43.56, .1, -59.65, -30.74]]) { const a = pr(l[0], l[1]), b = pr(l[3] ?? -58.4, l[4] ?? -34.6); c.beginPath(); c.moveTo(X(a), Y(a)); c.quadraticCurveTo(X([(a[0] + b[0]) / 2 - l[2] * .35, 0]), Y([0, (a[1] + b[1]) / 2 - l[2] * .1]), X(b), Y(b)); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1; }
  c.textAlign = 'center'; MAPA.rotulos.forEach(([lo, la, t, min]) => { if (M.k < min || (min === 0 && M.k > 30000)) return; const mar = /[a-z]/.test(t), p = pr(lo, la); c.fillStyle = mar ? '#8FA9A7' : '#A3A698'; c.font = mar ? 'italic 14px "Sitka Text",Constantia,Georgia,serif' : '10.5px "Segoe UI",sans-serif'; c.letterSpacing = mar ? '1px' : '2px'; c.fillText(t, X(p), Y(p)); });
  // marcas, agrupadas cuando se tocan
  const g = []; for (const [id, l] of Object.entries(D.lugares)) { const n = hechosDe(id).length; if (!n) continue; l.pos.forEach(q => { const u = pr(q[0], q[1]), x = X(u), y = Y(u), v = g.find(a => Math.hypot(a.x - x, a.y - y) < 46); if (v) { if (!v.ids.includes(id)) { v.ids.push(id); v.n += n; } v.pts.push(u); } else g.push({ x, y, n, ids: [id], pts: [u], rot: q[2] || l.nombre, duda: l.duda }); }); }
  $('#marcas').innerHTML = g.map((a, i) => { a.uno = a.ids.length === 1 && a.pts.length <= 1; const t = a.uno ? a.rot : a.ids.length === 1 ? D.lugares[a.ids[0]].nombre : rotulo(a.ids); return `<button class="marca${a.duda && a.ids.length === 1 ? ' duda' : ''}${a.ids.includes(lugarSel) ? ' sel' : ''}" data-g="${i}" style="left:${a.x}px;top:${a.y}px;--t:${Math.min(14, a.n)}" aria-label="${esc(t)}: ${plural(a.n, 'hecho', 'hechos')}"><i>${a.duda && a.ids.length === 1 ? '?' : a.n}</i><span>${esc(t)}</span></button>`; }).join('');
  $$('#marcas .marca').forEach((b, i) => b.onclick = () => { const a = g[i]; if (a.ids.length > 1 && M.k < 2.5e6) encajar(a.pts, 210); else abrirLugar(a.ids[0]); });
  const o = $('#pct'); if (o && vista === 'lugares') { const z = M.k / M.base * 100; o.textContent = z >= 1000 ? '×' + Math.round(z / 100) : Math.round(z) + '%'; }
}
function zoomMapa(f, x = innerWidth / 2, y = innerHeight / 2) { const k = lim(M.k * f, M.base * .7, 3.2e6), r = k / M.k; M.x = x - (x - M.x) * r; M.y = y - (y - M.y) * r; M.k = k; pintarMapa(); }
arrastrable(mapa, (dx, dy) => { M.x += dx; M.y += dy; pintarMapa(); }, zoomMapa);
pintores.lugares = () => {
  $('#ctrl').innerHTML = `<label class="pill"><select id="selP" aria-label="Período">${Object.entries(PER).map(([k, v]) => `<option value="${k}"${k === periodo ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>${zoomHTML}`;
  $('#selP').onchange = e => { periodo = e.target.value; pintarMapa(); };
  encajar([pr(-72, 50), pr(28, -46)], innerWidth < 820 ? 10 : 70); M.base = M.k; pintarMapa();
};
function abrirLugar(id) {
  const l = D.lugares[id], hs = hechosDe(id), as = hs.map(h => h.anio), pers = [...new Set(hs.flatMap(h => h.gente))]; if (vista !== 'lugares') ir('lugares'); lugarSel = id; panel.onclick = null;
  abrirPanel(`<div style="clear:both;padding-top:20px"><h2>${esc(l.nombre)}</h2><p class="sub">${esc(l.zona)}${as.length ? ` · ${Math.min(...as) === Math.max(...as) ? as[0] : Math.min(...as) + ' – ' + Math.max(...as)}` : ''}</p><p class="sub">${plural(pers.length, 'persona', 'personas')} · ${plural(hs.length, 'hecho', 'hechos')}</p>${l.nota ? `<p class="aviso">${esc(l.nota)}</p>` : ''}<h3>Qué pasó acá</h3>${hs.map(h => evento(h, false)).join('')}<h3>Personas</h3>${pers.map(p => filaPersona(p)).join('')}</div>`);
  encajar(l.pos.map(q => pr(q[0], q[1])), 160); if (l.pos.length === 1) { const z = Math.min(M.k, l.cerca || ({ 'Buenos Aires y Lanús': 9e5, 'Entre Ríos': 36000 }[zonaDe(id)] || 9000)) / M.k, mv = innerWidth < 820; zoomMapa(z, (innerWidth - (mv ? 0 : 530)) / 2, innerHeight * (mv ? .12 : .5)); }
}

/* ---------- resumen ---------- */
pintores.resumen = () => {
  const S = D.resumen, refs = [], cita = id => { let i = refs.indexOf(id); if (i < 0) i = refs.push(id) - 1; return `<sup><button data-ref="${id}" aria-label="Fuente ${i + 1}">${i + 1}</button></sup>`; };
  const t = s => esc(s).replace(/\[\[p:(\w+)\|(.+?)\]\]/g, '<button class="ln" data-p="$1">$2</button>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\{([\w-]+)\}/g, (_, i) => cita(i));
  const caps = S.caps.map((c, i) => `<section id="cap${i}"><p class="so">${esc(c.sobre)}</p><h2>${esc(c.titulo)}</h2>${c.p.map(x => `<p>${t(x)}</p>`).join('')}</section>`).join('');
  $('#v-resumen').innerHTML = `<div class="rayas">${S.caps.map((c, i) => `<button data-cap="${i}" aria-label="${esc(c.titulo)}" title="${esc(c.titulo)}"></button>`).join('')}</div><article class="libro"><h1>${esc(S.titulo)}</h1><div class="ra"></div>${caps}<div class="refs"><b>Fuentes</b><ol>${refs.map(r => { const d = doc(r); return `<li>${d ? `<button data-doc="${r}">${esc(d.tipo)} · ${esc(d.fecha)}. ${esc(d.fuente)}</button>` : D.actas[r] ? `<a href="${esc(D.actas[r].url)}" target="_blank" rel="noopener">${esc(D.actas[r].tipo)}. ${esc(D.actas[r].donde)}. ${esc(D.actas[r].sitio)}</a>` : `<a href="${S.refs[r][1]}" target="_blank" rel="noopener">${esc(S.refs[r][0])}</a>`}</li>`; }).join('')}</ol></div></article>`;
  $('#ctrl').innerHTML = `<button class="pill" data-m="imprimir">${ico('baja')}Descargar</button>`;
  const v = $('#v-resumen'), marca = () => { let a = 0; S.caps.forEach((_, i) => { if ($('#cap' + i).getBoundingClientRect().top < innerHeight * .4) a = i; }); $$('.rayas button').forEach((b, i) => b.setAttribute('aria-current', i === a)); }; v.onscroll = marca; marca();
};

/* ---------- buscar ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), dB = $('#dBuscar'), q = $('#q'); let act = 0;
function resultados() {
  const s = norm(q.value.trim()), hay = (...t) => s.split(/\s+/).every(w => norm(t.join(' ')).includes(w));
  const pri = i => norm(P[i].nombre).split(/\s+/).some(w => w.startsWith(s)) ? 0 : 1;
  const r = [...Object.keys(P).filter(i => hay(P[i].nombre, P[i].alias || '', P[i].par, P[i].fechas)).sort((a, b) => pri(a) - pri(b)).map(i => filaPersona(i)),
    ...(s ? [...Object.entries(D.lugares).filter(([, l]) => hay(l.nombre, l.zona, l.pos.map(x => x[2] || '').join(' '))).map(([i, l]) => `<button class="pers" data-lugar="${i}">${ico('mira')}<span><b>${esc(l.nombre)}</b><span>${esc(l.zona)}</span></span></button>`),
    ...D.docs.filter(d => hay(d.titulo, d.tipo, d.fecha, d.fuente, d.desc, d.es.join(' '))).map(d => `<button class="pers" data-doc="${d.id}">${ico('doc')}<span><b>${esc(d.titulo)}</b><span>${esc(d.tipo)} · ${esc(d.fecha)}</span></span></button>`), ...Object.values(D.actas).filter(a => hay(a.tipo, a.donde, a.sitio, a.gente.map(g => P[g].nombre).join(' '))).map(filaActa)] : [])];
  $('#res').innerHTML = r.join('') || '<p>No hay nada con ese nombre en el árbol.</p>'; act = 0; marcarRes();
}
const marcarRes = () => $$('#res .pers').forEach((b, i) => { b.classList.toggle('activo', i === act); if (i === act) b.scrollIntoView({ block: 'nearest' }); });
const buscar = () => { q.value = ''; resultados(); dB.showModal(); q.focus(); };
q.oninput = resultados;
q.onkeydown = e => { const n = $$('#res .pers').length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) act = (act + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; marcarRes(); } else if (e.key === 'Enter') { e.preventDefault(); $$('#res .pers')[act]?.click(); } };

/* ---------- agregar ---------- */
const dA = $('#dAgregar'), fA = $('#fAgregar');
function roles(r) { const h = P[fA.hijo.value]; fA.rol.innerHTML = [['padre', 'Papá'], ['madre', 'Mamá']].filter(([k]) => !h?.[k]).map(([k, t]) => `<option value="${k}"${k === r ? ' selected' : ''}>${t}</option>`).join(''); }
function agregar(hijo, rol) {
  const lib = Object.keys(P).filter(i => i !== 'franco' && (!P[i].padre || !P[i].madre)); fA.reset();
  fA.hijo.innerHTML = lib.map(i => `<option value="${i}"${i === hijo ? ' selected' : ''}>${esc(P[i].nombre)}</option>`).join(''); roles(rol); dA.showModal(); fA.nombre.focus();
}
fA.hijo.onchange = () => roles();
fA.onsubmit = () => { const g = { id: 'u' + Date.now(), hijo: fA.hijo.value, rol: fA.rol.value, nombre: fA.nombre.value.trim(), nac: fA.nac.value.trim(), lugar: fA.lugar.value.trim(), fuente: fA.fuente.value.trim() }; if (!g.nombre) return; mio.gente.push(g); sumar(g); guardar(); verEnArbol(g.id); abrirPersona(g.id); };
function quitar(id) { // con quien se haya cargado por encima
  const ids = [id]; for (let i = 0; i < ids.length; i++) for (const r of ['padre', 'madre']) if (P[ids[i]][r]) ids.push(P[ids[i]][r]);
  if (ids.length > 1 && !quitar.ok) { const b = panel.querySelector('[data-quitar]'); b.textContent = `Se quitan ${ids.length} personas. Tocá de nuevo para confirmar`; quitar.ok = true; return; }
  quitar.ok = false; ids.forEach(x => { for (const k in P) for (const r of ['padre', 'madre']) if (P[k][r] === x) delete P[k][r]; }); ids.forEach(x => { delete P[x]; delete mio.notas[x]; delete mio.fotos[x]; }); mio.gente = mio.gente.filter(g => !ids.includes(g.id)); guardar(); cerrarPanel(); if (vista === 'arbol') dibujar();
}

/* ---------- conexiones: una línea por cada vínculo de padres e hijos, con los papeles que lo sostienen ---------- */
// verde: dos papeles o más nombran juntos a los dos, o lo vivió y lo cuenta la familia · naranja: un solo papel · roja: supuesto (ningún papel, o la unión se toma por probable en un archivo)
const LN = { raiz: D.raiz, gens: 4, f: 0 }, camL = { x: 0, y: 0, k: 1, base: 1 }, CW = 150, CH = 54, SX = 164, SY = 150;
let AC = null;
const prueba = (k, r) => {
  if (!AC) { AC = {}; Object.values(D.actas).forEach(a => a.gente.forEach(g => (AC[g] = AC[g] || []).push(a))); }
  const par = P[k][r], ds = D.docs.filter(d => d.gente.includes(k) && d.gente.includes(par)), as = (AC[k] || []).filter(a => a.gente.includes(par)), n = ds.length + as.length;
  const priv = !!(D.privado?.includes(k) || D.privado?.includes(par)), sup = !!P[k].salto || n === 0;
  const motivo = P[k].salto || (P[k].propio ? 'Lo agregaste vos desde la app, sin un papel que lo pruebe.' : P[k].cert === 'fam' ? 'Lo contó la familia y todavía no hay un papel que lo pruebe.' : 'Ningún papel del árbol nombra juntos a los dos.');
  const fam = P[k].cert === 'fam' || P[par].cert === 'fam' || /lo contó la familia/.test(P[k].salto || ''); // lo que la familia vivió y cuenta cuenta como firme
  return { k, r, par, ds, as, n, motivo, fam, nivel: priv ? 'priv' : fam ? 'verde' : sup ? 'rojo' : n === 1 ? 'naranja' : 'verde' };
};
const dice = v => v.nivel === 'priv' ? 'papeles no mostrados' : v.nivel === 'rojo' ? 'supuesto' : v.fam && !v.n ? 'lo cuenta la familia' : plural(v.n, 'papel', 'papeles');
const partir = (n, max = 18) => { if (n.length <= max) return [n]; const ap = n.split(' '), c = ap.length > 2 && /^(la|de|di|del|della|lo)$/i.test(ap.at(-2)) ? -2 : -1; return ap.length > 1 ? [ap.slice(0, c).join(' '), ap.slice(c).join(' ')] : [n]; };
function disponerL() {
  const nodos = [], lineas = []; let hojas = 0;
  const poner = (id, nivel) => {
    const n = { id, nivel }; nodos.push(n);
    const sabe = ['padre', 'madre'].filter(r => P[id][r] && P[P[id][r]]);
    if (nivel < LN.gens && sabe.length) {
      const hs = ['padre', 'madre'].map(r => {
        if (sabe.includes(r)) { const h = poner(P[id][r], nivel + 1); lineas.push({ n, h, r, k: id, v: prueba(id, r) }); return h; }
        const h = { ghost: true, hijo: id, rol: r, nivel: nivel + 1, x: hojas++ * SX + CW / 2 }; nodos.push(h); lineas.push({ n, h, r, k: id, ghost: true }); return h;
      });
      n.x = (hs[0].x + hs[1].x) / 2;
    } else n.x = hojas++ * SX + CW / 2;
    return n;
  };
  const raiz = poner(LN.raiz, 0), tope = Math.max(...nodos.map(n => n.nivel));
  nodos.forEach(n => n.y = -n.nivel * SY);
  Object.assign(LN, { nodos, lineas, ancho: hojas * SX - (SX - CW), ymin: -tope * SY - CH / 2, ymax: CH / 2, raizX: raiz.x });
}
const NIV = { 1: 'verde', 2: 'naranja', 3: 'rojo' };
function dibujarL() {
  const f = NIV[LN.f], prende = l => !f || l.v?.nivel === f, tocan = new Set();
  let tl = '', tn = '';
  for (const l of LN.lineas) {
    const x1 = l.n.x, y1 = l.n.y - CH / 2, x2 = l.h.x, y2 = l.h.y + CH / 2, ym = (y1 + y2) / 2, d = `M${x1} ${y1}C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}`;
    if (l.ghost) { tl += `<path class="union vac${f ? ' apagado' : ''}" d="${d}"/>`; continue; }
    const on = prende(l), v = l.v, rol = l.r === 'padre' ? 'su papá' : 'su mamá';
    if (on) { tocan.add(l.k); tocan.add(v.par); }
    tl += `<g class="lin ${v.nivel}${on ? '' : ' apagado'}" tabindex="0" role="button" data-l="${l.k}|${l.r}" aria-label="${esc(P[l.k].corto)} y ${rol}, ${esc(P[v.par].corto)}: ${dice(v)}"><path class="hit" d="${d}"/><path class="trazo" d="${d}"/><g class="bdg" transform="translate(${((x1 + x2) / 2).toFixed(1)} ${ym})"><circle r="11"/><text y="4">${v.nivel === 'priv' ? '–' : v.nivel === 'rojo' ? '?' : v.fam && !v.n ? 'F' : v.n}</text></g></g>`;
  }
  for (const n of LN.nodos) {
    const x = n.x - CW / 2, y = n.y - CH / 2;
    if (n.ghost) { tn += `<g class="nodo nv${f ? ' apagado' : ''}" tabindex="0" role="button" aria-label="Por descubrir" data-h="${n.hijo}" data-r="${n.rol}" transform="translate(${x} ${y})"><rect width="${CW}" height="${CH}" rx="13"/><text class="fe" x="${CW / 2}" y="${CH / 2 + 4}" font-size="11" text-anchor="middle">${n.rol === 'padre' ? 'papá' : 'mamá'} por descubrir</text></g>`; continue; }
    const p = P[n.id], lin = partir(p.nombre), tot = [...lin, ...(p.fechas ? [p.fechas] : [])], fz = Math.max(...lin.map(t => t.length)) > 18 ? 10 : 11.5;
    tn += `<g class="nodo${!f || tocan.has(n.id) ? '' : ' apagado'}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${esc(p.par)}" data-p="${n.id}" transform="translate(${x} ${y})"><rect width="${CW}" height="${CH}" rx="13"/><circle cx="23" cy="${CH / 2}" r="13" style="fill:${n.nivel === 0 ? '#E2E6DC' : camino(n.id) ? '#D9CEBD' : '#D5E0D3'};filter:none"/><text x="23" y="${CH / 2 + 3.5}" font-size="10.5" font-style="italic" text-anchor="middle">${esc(p.ini)}</text>${tot.map((t, j) => `<text${j >= lin.length ? ' class="fe"' : ''} x="43" y="${(CH / 2 + (j - (tot.length - 1) / 2) * 13 + 4).toFixed(1)}" font-size="${j >= lin.length ? 10 : fz}">${esc(t)}</text>`).join('')}</g>`;
  }
  $('#mundoL').innerHTML = tl + tn;
}
function camaraL() { $('#mundoL').setAttribute('transform', `translate(${camL.x} ${camL.y}) scale(${camL.k})`); const o = $('#pct'); if (o && vista === 'lineas') o.textContent = Math.round(camL.k / camL.base * 100) + '%'; }
function encuadrarL() {
  const w = innerWidth, h = innerHeight, mv = w < 820, t = mv ? 110 : 78, b = mv ? 124 : 100, bw = LN.ancho, bh = LN.ymax - LN.ymin;
  camL.k = camL.base = lim(Math.min((w - (mv ? 20 : 80)) / bw, (h - t - b) / bh), mv ? .5 : .42, 1.1);
  camL.x = bw * camL.k <= w - 40 ? (w - bw * camL.k) / 2 : w / 2 - LN.raizX * camL.k; // si no entra entera a un tamaño legible, queda centrada en la persona y se arrastra
  camL.y = bh * camL.k <= h - t - b ? t + (h - t - b - bh * camL.k) / 2 - LN.ymin * camL.k : h - b - CH / 2 * camL.k;
  camaraL();
}
function acercarL(f, cx = innerWidth / 2, cy = innerHeight / 2) { const k = lim(camL.k * f, .06, 3), r = k / camL.k; camL.x = cx - (cx - camL.x) * r; camL.y = cy - (cy - camL.y) * r; camL.k = k; camaraL(); }
function ponerSegL() {
  const c = { verde: 0, naranja: 0, rojo: 0 }; LN.lineas.forEach(l => { if (!l.ghost && c[l.v.nivel] !== undefined) c[l.v.nivel]++; });
  const ops = [`Todas ${c.verde + c.naranja + c.rojo}`, `<i class="pt verde"></i>Verdes ${c.verde}`, `<i class="pt naranja"></i>Naranjas ${c.naranja}`, `<i class="pt rojo"></i>Rojas ${c.rojo}`];
  seg(ops, ops[LN.f], o => { LN.f = ops.indexOf(o); ponerSegL(); dibujarL(); });
}
const repintarL = () => { cerrarPanel(); disponerL(); ponerSegL(); dibujarL(); encuadrarL(); };
pintores.lineas = () => {
  const con = Object.keys(P).filter(k => P[k].padre || P[k].madre), nom = (a, b) => P[a].nombre.localeCompare(P[b].nombre, 'es'), dir = con.filter(k => camino(k)).sort((a, b) => camino(a).length - camino(b).length || nom(a, b)), otros = con.filter(k => !camino(k)).sort(nom);
  if (!P[LN.raiz]) LN.raiz = D.raiz;
  $('#ctrl').innerHTML = `<label class="pill">${ico('arbol')}<select id="selR" aria-label="Desde quién">${[['En línea directa', dir], ['Otros parientes', otros]].filter(([, l]) => l.length).map(([t, l]) => `<optgroup label="${t}">${l.map(k => `<option value="${k}"${k === LN.raiz ? ' selected' : ''}>${esc(P[k].nombre)}</option>`).join('')}</optgroup>`).join('')}</select></label><label class="pill"><select id="selN" aria-label="Generaciones">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${n === LN.gens ? ' selected' : ''}>${n + 1} generaciones</option>`).join('')}</select></label>${zoomHTML}`;
  $('#selR').onchange = e => { LN.raiz = e.target.value; repintarL(); }; $('#selN').onchange = e => { LN.gens = +e.target.value; repintarL(); };
  disponerL(); ponerSegL(); dibujarL(); encuadrarL();
};
function abrirLinea(k, r) {
  const v = prueba(k, r), h = P[k], pa = P[v.par], rol = r === 'padre' ? 'papá' : 'mamá', TIT = { verde: 'Verde', naranja: 'Naranja', rojo: 'Roja', priv: 'Sin mostrar' };
  const frase = v.nivel === 'priv' ? 'En este vínculo hay una persona viva. Por privacidad, en esta versión no se muestran sus papeles.'
    : v.fam ? (v.n ? `Lo vivió y lo cuenta la familia, y además ${plural(v.n, 'papel nombra', 'papeles nombran')} juntos a los dos.` : 'Lo vivió y lo cuenta la familia. Todavía no hay un papel, pero no hace falta dudar.')
    : v.nivel === 'verde' ? `${plural(v.n, 'papel nombra', 'papeles nombran')} juntos a los dos.`
    : v.nivel === 'naranja' ? 'Un solo papel nombra juntos a los dos. Con un segundo papel quedaría firme.'
    : v.n ? `Hay ${plural(v.n, 'papel', 'papeles')} en que se apoya, pero el vínculo se toma por supuesto.` : 'Ningún papel lo prueba: es un supuesto.';
  abrirPanel(`<div class="cab"><div><h2>${esc(h.corto)} y su ${rol}</h2><p class="sub">${esc(h.nombre)} · ${esc(pa.nombre)}</p></div></div><p><span class="tag ${v.nivel}">${TIT[v.nivel]}</span>${v.fam && v.nivel !== 'priv' ? ' <span class="tag fam">Según la familia</span>' : ''}</p><p>${frase}</p>`
    + (v.nivel === 'rojo' ? `<h3>Por qué es un supuesto</h3><p>${esc(v.motivo)}</p>` : v.fam && v.nivel !== 'priv' && P[k].salto ? `<h3>Qué dicen los papeles</h3><p>${esc(P[k].salto)}</p>` : '') + `<h3>Las dos personas</h3>${filaPersona(k)}${filaPersona(v.par)}`
    + (v.nivel !== 'priv' && v.n ? `<h3>${v.nivel === 'rojo' ? 'Papeles en que se apoya' : 'Papeles'}</h3>${v.ds.map(d => `<button class="pers" data-doc="${d.id}">${ico('doc')}<span><b>${esc(d.tipo)} · ${esc(d.fecha)}</b><span>${esc(d.fuente)}</span></span></button>`).join('')}${v.as.map(filaActa).join('')}` : ''));
}
const lzL = $('#lienzoL'), tocarL = el => { if (!el) return; if (el.dataset.l) abrirLinea(...el.dataset.l.split('|')); else if (el.dataset.p) abrirPersona(el.dataset.p); else if (el.dataset.h) agregar(el.dataset.h, el.dataset.r); };
if (lzL) { // con un index.html viejo en la caché del navegador falta el lienzo: que no se rompa el resto
arrastrable(lzL, (dx, dy) => { camL.x += dx; camL.y += dy; camaraL(); }, (f, x, y) => acercarL(f, x, y), e => tocarL(e.target.closest('[data-l],[data-p],[data-h]')));
lzL.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocarL(e.target.closest('[data-l],[data-p],[data-h]')); } });
lzL.addEventListener('pointermove', e => {
  const el = e.target.closest('[data-l],[data-p],[data-h]'); if (!el || e.buttons) return void (globo.hidden = true);
  if (el.dataset.l) { const [k, r] = el.dataset.l.split('|'), v = prueba(k, r); globo.textContent = `${P[k].corto} y ${r === 'padre' ? 'su papá' : 'su mamá'}: ${dice(v)}`; }
  else globo.textContent = el.dataset.p ? `${P[el.dataset.p].nombre} · ${P[el.dataset.p].par}` : `Por descubrir: ${el.dataset.r === 'padre' ? 'papá' : 'mamá'} de ${P[el.dataset.h].nombre}`;
  globo.hidden = false; globo.style.left = e.clientX + 'px'; globo.style.top = e.clientY + 'px';
});
lzL.addEventListener('pointerleave', () => globo.hidden = true);
}

/* ---------- acciones generales ---------- */
const menu = $('#menu'), bM = $('#btnMenu'), verMenu = v => { menu.hidden = !v; bM.setAttribute('aria-expanded', v); };
function accion(m) {
  verMenu(false);
  if (m === 'imprimir') { pintores.resumen(); $('#ctrl').innerHTML = ''; print(); ir(vista); }
  if (m === 'cert') $('#dCert').showModal();
  if (m === 'exportar') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(mio, null, 2)], { type: 'application/json' })); a.download = 'arbol-agregados.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
}
document.addEventListener('click', e => {
  if (!e.target.closest('.izq')) verMenu(false);
  const b = e.target.closest('button,tr[data-doc]'); if (!b || b.closest('#visor') || b.closest('#lienzo')) return; const d = b.dataset;
  if (b === bM) return verMenu(menu.hidden); if (b.id === 'btnBuscar') return buscar(); if (b.id === 'btnAgregar') return agregar();
  if ('cerrar' in d) return b.closest('dialog').close(); if (d.m) return accion(d.m); if (d.v) return ir(d.v); if ('full' in d) return pantalla(); if ('cierra' in d) return cerrarPanel();
  if (dB.open && (d.p || d.doc || d.lugar)) dB.close();
  if (d.z) { const f = +d.z > 0 ? 1.35 : 1 / 1.35; return vista === 'arbol' ? acercar(f) : vista === 'lineas' ? acercarL(f) : vista === 'lugares' ? zoomMapa(+d.z > 0 ? 1.8 : 1 / 1.8) : (zDoc = lim(+(zDoc + d.z * .2).toFixed(1), .6, 2), pintores.docs()); }
  if (d.quitar) return quitar(d.quitar); if (d.ver) return verEnArbol(d.ver); if (d.fam) return verFamilia(d.fam); if (d.p) return abrirPersona(d.p); if (d.h) return agregar(d.h, d.r); if (d.lugar) return abrirLugar(d.lugar); if (d.doc) return abrirDoc(d.doc, +(d.pag || 0));
  if (d.ref) return doc(d.ref) ? abrirDoc(d.ref) : window.open(D.actas[d.ref]?.url || D.resumen.refs[d.ref][1], '_blank', 'noopener'); if (d.cap) return $('#cap' + d.cap).scrollIntoView();
});
$$('dialog').forEach(d => d.addEventListener('mousedown', e => { if (e.target === d) d.close(); }));
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!document.querySelector('dialog[open]')) { if (V) cerrarVisor(); buscar(); } return; }
  if (document.querySelector('dialog[open]')) return;
  if (V) { if (e.key === 'Escape') cerrarVisor(); if (e.key === 'ArrowLeft') visor.querySelector('.flecha.a').click(); if (e.key === 'ArrowRight') visor.querySelector('.flecha.b').click(); return; }
  if (e.key === 'Escape') { if (!menu.hidden) verMenu(false); else cerrarPanel(); }
});
let tR; addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { if (V) entera(); if (vista === 'arbol') encuadrar(); if (vista === 'lineas') encuadrarL(); if (vista === 'lugares') pintarMapa(); }, 120); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (pintores[h] && h !== vista) ir(h); });
ir(pintores[location.hash.slice(1)] ? location.hash.slice(1) : 'arbol');
})();
