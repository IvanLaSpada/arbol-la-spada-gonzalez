/* Bandera de cada persona: la del Estado que gobernaba su pueblo cuando nació.
   Los dibujos son propios y simplificados; los escudos no tienen todos sus cuarteles. */
(() => {
'use strict';
const D = window.DATOS, P = D.personas;
const W = 'https://en.wikipedia.org/wiki/', NAP = ['Wikipedia: banderas de Nápoles', W + 'Flag_of_Naples'], ITA = ['Wikipedia: banderas italianas', W + 'List_of_Italian_flags'], ARG = ['Wikipedia: bandera argentina', W + 'Flag_of_Argentina'], ESP = ['Wikipedia: bandera de España', 'https://es.wikipedia.org/wiki/Bandera_de_Espa%C3%B1a'], FOTW = ['Flags of the World: Dos Sicilias', 'https://www.crwflags.com/fotw/flags/it-2s.html'];

/* ---------- dibujos, en 30 × 20 ---------- */
const rayas = (a, b, c) => `<path fill="${a}" d="M0 0h10v20H0z"/><path fill="${b}" d="M10 0h10v20H10z"/><path fill="${c}" d="M20 0h10v20H20z"/>`;
const argentina = c => `<path fill="#fff" d="M0 0h30v20H0z"/><path fill="${c}" d="M0 0h30v6.67H0zM0 13.33h30V20H0z"/>`;
const sol = c => `<path stroke="${c}" stroke-width=".55" d="${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `M15 10L${(15 + 3 * Math.cos(a)).toFixed(2)} ${(10 + 3 * Math.sin(a)).toFixed(2)}`; }).join('')}"/><circle cx="15" cy="10" r="1.6" fill="${c}"/>`;
const gorro = (x, y) => `<path fill="#B3202A" d="M${x - 1.3} ${y + 1}q-.2-2.6 1.6-2.5 1.5.1 1.2 1.3-.5-.4-.8-.1l.6 1.3z"/>`;
const corona = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="#D9A520" stroke="#8A6410" stroke-width=".2" d="M-2.4 0-2.9-2.2-1.4-1.2 0-2.8 1.4-1.2 2.9-2.2 2.4 0z"/></g>`;
const DIB = {
  borbon: `<path fill="#fff" d="M0 0h30v20H0z"/><path fill="none" stroke="#C9971C" stroke-width=".7" d="M10.6 8.2c-.6 5.4 1.6 8.6 4.4 9.8 2.8-1.2 5-4.4 4.4-9.8"/><path fill="#C9252C" d="M11.4 5.4H15V11h-3.6z"/><path fill="#F0C23B" d="M15 5.4h3.6V11H15z"/><path fill="#F0C23B" d="M11.4 11H15v5c-2-.8-3.6-2.4-3.6-5z"/><path fill="#fff" d="M15 11h3.6c0 2.600-1.600 4.200-3.600 5z"/><path stroke="#C9252C" stroke-width=".45" d="M15.800 5.400V11M16.800 5.400V11M17.800 5.400V11M12.200 11v2.500M13.200 11v3.800M14.200 11v4.500"/><path fill="none" stroke="#6E5A2A" stroke-width=".35" d="M11.400 5.400h7.200V11c0 2.600-1.600 4.200-3.600 5-2-.8-3.600-2.400-3.600-5z"/><path fill="#2B57A5" stroke="#fff" stroke-width=".25" d="M13.400 8.300h3.200v2.300c0 1.100-.7 1.700-1.600 2.100-.9-.4-1.600-1-1.600-2.100z"/><g fill="#F0C23B"><circle cx="14.300" cy="9.500" r=".4"/><circle cx="15.700" cy="9.500" r=".4"/><circle cx="15" cy="11" r=".4"/></g>${corona(15, 5.2)}`,
  murat: `<path fill="#6FA8D6" d="M0 0h30v20H0z"/><path fill="none" stroke="#fff" stroke-width="2" d="M4 4h22v12H4z"/><path fill="none" stroke="#A3203A" stroke-width="1" stroke-dasharray="1 1" d="M3.500 3.500h23v13h-23z"/><path fill="none" stroke="#A3203A" stroke-width="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="M4.500 4.500h21v11h-21z"/>`,
  italia: rayas('#1F8A4C', '#fff', '#CE2B37') + `<path fill="#1C4FA0" d="M11.800 5.600h6.400v5.200c0 2.200-1.400 3.500-3.200 4.200-1.800-.7-3.200-2-3.200-4.200z"/><path fill="#CE2B37" d="M12.500 6.300h5v4.500c0 1.700-1 2.800-2.500 3.400-1.500-.6-2.500-1.700-2.500-3.400z"/><path fill="#fff" d="M14.300 6.300h1.400v2.900h1.800v1.400h-1.800v3.300l-.7.3-.7-.3v-3.300h-1.800V9.200h1.800z"/>`,
  borgona: `<path fill="#fff" d="M0 0h30v20H0z"/><path fill="none" stroke="#C8202B" stroke-width="1.900" d="m3 1.500 24 17M27 1.500l-24 17"/><path stroke="#C8202B" stroke-width="1" d="${[[7, 4.33], [11, 7.17], [19, 12.83], [23, 15.67]].map(([x, y]) => `M${x} ${y - 2.100}v4.200M${30 - x} ${y - 2.100}v4.200`).join('')}"/>`,
  espana: `<path fill="#C8202B" d="M0 0h30v20H0z"/><path fill="#F5C02C" d="M0 5h30v10H0z"/><path fill="#C8202B" stroke="#8A6410" stroke-width=".3" d="M8 7.200h2.300v5.900C8.800 12.700 8 11.900 8 10.600z"/><path fill="#fff" stroke="#8A6410" stroke-width=".3" d="M10.300 7.200h2.300v3.400c0 1.300-.8 2.100-2.300 2.500z"/><path fill="#F5C02C" d="M8.600 9.700V8.600h.4v.4h.3v-.4h.4v1.100z"/><circle cx="11.400" cy="9.500" r=".6" fill="#8E3A7A"/>${corona(10.3, 7, .8)}`,
  provincias: argentina('#7DB9E0'),
  rosas: argentina('#27407F') + sol('#B3202A') + gorro(3, 3.5) + gorro(27, 3.5) + gorro(3, 16.800) + gorro(27, 16.800),
  argentina: argentina('#74ACDF') + sol('#E9A93A')
};
D.banderas = {
  napoles: { dib: 'borbon', estado: 'Reino de Nápoles', epoca: '1734 – 1806 y 1815 – 1816', texto: 'Blanca con el escudo de los Borbones. El reino la usó hasta que llegaron los franceses, salvo unos meses de 1799, y la recuperó en 1815.', fuentes: [NAP, FOTW] },
  sicilia: { dib: 'borbon', estado: 'Reino de Sicilia', epoca: '1734 – 1816', texto: 'Sicilia era un reino aparte, pero con el mismo rey Borbón que Nápoles. Por eso la bandera es la misma: blanca con el escudo real. La de las tres piernas que se ve hoy es otra, muy posterior.', fuentes: [FOTW, ['Wikipedia: banderas de Sicilia', W + 'Flag_of_Sicily']] },
  murat: { dib: 'murat', estado: 'Reino de Nápoles, bajo Murat', epoca: '1811 – 1815', texto: 'La que puso Joaquín Murat, cuñado de Napoleón, cuando era rey de Nápoles: celeste, con una guarda a cuadros blancos y rojos.', fuentes: [NAP] },
  sicilias: { dib: 'borbon', estado: 'Reino de las Dos Sicilias', epoca: '1816 – 1860', texto: 'Los Borbones volvieron en 1815 y al año siguiente unieron Nápoles y Sicilia en un solo reino. La bandera siguió siendo blanca con su escudo.', fuentes: [NAP, ITA] },
  italia: { dib: 'italia', estado: 'Reino de Italia', epoca: '1861 – 1946', texto: 'La tricolor con el escudo de los Saboya, la familia del rey. El escudo se sacó en 1946, cuando Italia pasó a ser república.', fuentes: [ITA] },
  virreinato: { dib: 'borgona', estado: 'Virreinato del Río de la Plata', epoca: '1776 – 1810', texto: 'La cruz de Borgoña, bandera del ejército y las plazas de España. La Argentina todavía no existía.', fuentes: [ESP, ['Wikipedia: cruz de Borgoña', W + 'Cross_of_Burgundy']] },
  provincias: { dib: 'provincias', estado: 'Provincias Unidas del Río de la Plata', epoca: '1816 – 1835', texto: 'Celeste y blanca, sin sol. Desde 1818 el sol iba solo en la bandera de guerra. El tono de celeste variaba.', fuentes: [ARG] },
  rosas: { dib: 'rosas', estado: 'Confederación Argentina', epoca: '1836 – 1852', texto: 'La bandera de la época de Rosas: azul oscuro, con el sol colorado y un gorro frigio en cada punta. Ninguna ley la fijó, y hubo muchas variantes.', fuentes: [ARG] },
  argentina: { dib: 'argentina', estado: 'República Argentina', epoca: 'desde 1862', texto: 'La bandera oficial con el sol. Es la única del árbol que sigue siendo la de hoy, porque el diseño casi no cambió.', fuentes: [ARG] },
  espana: { dib: 'espana', estado: 'Reino de España', epoca: '1785 – 1931', texto: 'Roja y amarilla, con el escudo de Castilla y León. El escudo actual es otro, de 1981.', fuentes: [ESP] }
};

/* ---------- de dónde era cada uno ---------- */
const subir = (id, o = new Set()) => { if (id && P[id] && !o.has(id)) { o.add(id); subir(P[id].padre, o); subir(P[id].madre, o); } return o; };
const zona = {}, marcar = (z, l, ids) => ids.forEach(i => zona[i] = [z, l]);
marcar('ar', 'Entre Ríos', subir('alejandra')); marcar('ar', 'Argentina', ['ivan', 'franco', 'angel', 'alejandra', 'marciano', 'ramona']);
marcar('na', 'Rutino', subir('juana')); marcar('si', 'Licodia', subir('cayetano')); marcar('na', 'Lauria', [...subir('vicente'), ...subir('dominga')]);
marcar('na', 'Lustra', ['annamaria', 'pasquale', 'filomena']); marcar('na', 'Casigliano', ['giuseppec', 'barnaba', 'arcangela']);
marcar('na', 'Copersito', ['pietro', 'francescom', 'candida', 'lucadp', 'angelasala', 'serafina']); marcar('na', 'Pisciotta', ['vincenzomon', 'catarinamon']);
marcar('ar', 'Argentina', ['marciano', 'ramona']); marcar('ar', 'Argentina', ['maximiliano', 'delia']); marcar('ar', 'La Paz', ['nazario', 'abelina', 'antonial', 'prudencia', 'candelaria']); marcar('ar', 'Concordia', ['marcianob']);
marcar('ar', 'Corrientes', ['eugenio', 'petronilac']); marcar('ar', 'Esquina, Corrientes', ['victoriac']); marcar('es', 'Asturias', ['juang']); marcar('es', 'España', ['antoniog', 'manuelap']);
delete zona.rosag; // ningún dato dice de dónde era

const TRAMOS = {
  na: [[1734, 'napoles'], [1806, null], [1811, 'murat'], [1815, 'napoles'], [1816, 'sicilias'], [1861, 'italia'], [1946, null]],
  si: [[1734, 'sicilia'], [1816, 'sicilias'], [1861, 'italia'], [1946, null]],
  ar: [[1776, 'virreinato'], [1810, null], [1816, 'provincias'], [1836, 'rosas'], [1852, null], [1862, 'argentina']],
  es: [[1785, 'espana'], [1931, null]]
};
const en = (z, a) => { let r = null; for (const [d, b] of TRAMOS[z]) if (a >= d) r = b; return r; };
const nacio = p => { const m = /^(c\. )?(\d{4})\b/.exec(p.fechas || ''); return m && { a: +m[2], c: !!m[1] }; };
// casos en que el dato que decide está en la historia y no en las fechas
const MANO = {
  franco: ['argentina', 'Nació en la Argentina.'],
  maximiliano: ['argentina', 'Nació en la Argentina.'],
  marciano: ['argentina', 'Nació en la Argentina.'], ramona: ['argentina', 'Nació en la Argentina.'],
  eugeniov: ['virreinato', 'Se casó en junio de 1807, así que nació en el siglo XVIII, cuando gobernaba España.'], victoriac: ['virreinato', 'Se casó en junio de 1807, así que nació en el siglo XVIII, cuando gobernaba España.'],
  eugenio: ['provincias', 'Nació en Corrientes. Se casó en 1849, así que lo más probable es que haya nacido entre 1816 y 1831.', 1], petronilac: ['virreinato', 'Su hijo nació en Corrientes y se casó en 1849, así que lo más probable es que ella haya nacido antes de 1810.', 1],
  antoniog: ['espana', 'Español. Su hijo Juan nació hacia 1883.'], manuelap: ['espana', 'Española. Su hijo Juan nació hacia 1883.']
};
for (const [id, p] of Object.entries(P)) {
  if (!zona[id]) continue;
  const [z, lugar] = zona[id], n = nacio(p); let b, por, dudosa = false;
  if (MANO[id]) [b, por, dudosa = false] = MANO[id];
  else if (n) { b = en(z, n.a); por = `Nació ${n.c ? 'hacia' : 'en'} ${n.a}.`; }
  else { // sin fecha: se estima por el hijo mayor que está en el árbol; tuvo que tenerlo entre los 17 y los 50 años
    const h = Object.values(P).filter(x => (x.padre === id || x.madre === id) && nacio(x)).sort((x, y) => nacio(x).a - nacio(y).a)[0];
    if (!h) continue;
    const { a, c } = nacio(h), posibles = new Set(); for (let x = a - 50; x <= a - 17; x++) posibles.add(en(z, x));
    const hijo = `${h.nombre.split(' ')[0]} nació ${c ? 'hacia' : 'en'} ${a}`;
    if (posibles.size === 1 && !posibles.has(null)) { b = [...posibles][0]; por = `No se sabe cuándo nació. ${hijo}, y por esa fecha se calcula su época.`; }
    else { b = en(z, a); dudosa = true; por = `No se sabe cuándo nació. ${hijo}, y esta es la bandera de ese momento. ${posibles.has(b) ? 'Pudo haber nacido bajo otra.' : 'Nació antes, bajo otro gobierno.'}`; }
  }
  if (b) p.bandera = { id: b, lugar, por, dudosa: !!dudosa };
}

/* ---------- para la página ---------- */
const caja = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
caja.setAttribute('width', 0); caja.setAttribute('height', 0); caja.setAttribute('aria-hidden', 'true'); caja.style.position = 'absolute';
caja.innerHTML = Object.entries(DIB).map(([k, d]) => `<symbol id="b-${k}" viewBox="0 0 30 20">${d}<path fill="none" stroke="#2B2E27" stroke-opacity=".38" stroke-width=".7" d="M.35.35h29.300v19.300H.35z"/></symbol>`).join('');
document.body.append(caja);
})();
