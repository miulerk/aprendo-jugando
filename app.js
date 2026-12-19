'use strict';

// ---------------- Utilidades ----------------
const $app = document.getElementById('app');
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hoy = () => new Date().toLocaleDateString('sv');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// "el gato" -> "Ese", "las manos" -> "Esas"
const demo = (n) => ({ el: 'Ese', la: 'Esa', los: 'Esos', las: 'Esas' })[n.split(' ')[0]] || 'Ese';
const demoEs = (n) => { const d = demo(n); return d + (d.endsWith('s') ? ' son' : ' es'); };
const tu = (it) => (it.plural ? 'tus' : 'tu');
const clsNum = (id) => (id.length > 2 ? 'n3' : id.length > 1 ? 'n2' : '');
function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// ---------------- Guardado (en el teléfono) ----------------
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem('aj_' + k)) ?? def; } catch { return def; } },
  set(k, v) { localStorage.setItem('aj_' + k, JSON.stringify(v)); },
};

// ---------------- Perfiles ----------------
let perfiles = store.get('perfiles', []);  // [{id, nombre, genero, edad, avatar}]
let actual = null;                         // perfil que está jugando
let datos = null;                          // su progreso y ajustes

function cargarPerfil(id) {
  actual = perfiles.find((p) => p.id === id);
  if (!actual) return false;
  store.set('actual', id);
  const rec = recomendados(actual.edad);
  const d = store.get('p_' + id, {});
  datos = {
    stats: d.stats || {}, abiertos: d.abiertos || {}, rondas: d.rondas || {},
    ajustes: Object.assign({}, rec.ajustes, d.ajustes || {}),
    seleccion: Object.assign({}, rec.seleccion, d.seleccion || {}),
  };
  return true;
}
function guardarDatos() { store.set('p_' + actual.id, datos); }
function aplicarRecomendados() {
  const rec = recomendados(actual.edad);
  datos.ajustes = Object.assign({}, rec.ajustes, { rondasDia: datos.ajustes.rondasDia });
  datos.seleccion = rec.seleccion;
  datos.abiertos = {};
  guardarDatos();
}
// Si había progreso de la primera versión (sin perfiles), se lo pasa al primer perfil
function migrarV1() {
  const s = store.get('stats', null);
  if (!s) return;
  datos.stats = s; datos.abiertos = store.get('abiertos', {});
  ['stats', 'abiertos', 'rondas', 'ajustes'].forEach((k) => localStorage.removeItem('aj_' + k));
}
const bienvenida = () => decir(FRASES.bienvenida(actual.nombre));
const bravo = () => `${rand(FRASES.bravo(actual.genero))}, ${actual.nombre}!`;

// ---------------- Progreso ----------------
function stat(mod, id) { datos.stats[mod] ??= {}; return (datos.stats[mod][id] ??= { ok: 0, mal: 0 }); }
function dominado(s) { return s.ok >= 3 && s.ok / (s.ok + s.mal) >= 0.7; }
function rondasHoy() { return datos.rondas.fecha === hoy() ? datos.rondas.n : 0; }
function sumarRonda() { datos.rondas = { fecha: hoy(), n: rondasHoy() + 1 }; guardarDatos(); }
function limiteAlcanzado() { return datos.ajustes.rondasDia > 0 && rondasHoy() >= datos.ajustes.rondasDia; }
const itemPorId = (mod, id) => MODULOS[mod].items.find((i) => i.id === id);

function ordenados(mod) {
  const M = MODULOS[mod];
  return M.orden ? M.orden.map((id) => itemPorId(mod, id)) : M.items;
}
function seleccionado(mod, id) { const s = datos.seleccion[mod]; return s == null || s.includes(id); }
// Lo que eligieron los padres, en orden de enseñanza
function pool(mod) { return ordenados(mod).filter((i) => seleccionado(mod, i.id)); }
function inicial(mod) { return mod === 'numeros' && actual.edad >= 6 ? 10 : MODULOS[mod].inicial; }
function desbloqueo(mod) { return mod === 'numeros' && actual.edad >= 6 ? 5 : MODULOS[mod].desbloqueo; }
// Lo que aparece en el juego: si "de a poco" está activo, solo una parte de lo elegido
function desbloqueados(mod) {
  const p = pool(mod);
  if (!datos.ajustes.progresivo) return p;
  return p.slice(0, Math.max(2, datos.abiertos[mod] ?? inicial(mod)));
}
// Si domina el 80% de lo desbloqueado, se abren ítems nuevos
function revisarDesbloqueo(mod) {
  if (!datos.ajustes.progresivo) return false;
  const lista = desbloqueados(mod);
  if (lista.length >= pool(mod).length) return false;
  const dom = lista.filter((i) => dominado(stat(mod, i.id))).length;
  if (dom / lista.length >= 0.8) { datos.abiertos[mod] = lista.length + desbloqueo(mod); guardarDatos(); return true; }
  return false;
}
// Elegir el próximo ítem: los que más le cuestan salen más seguido
function elegirItem(mod, evitar) {
  const todos = desbloqueados(mod);
  const lista = todos.length > 1 ? todos.filter((i) => i.id !== evitar) : todos;
  const pesos = lista.map((i) => { const s = stat(mod, i.id); return 1 + 3 * (1 - (s.ok + 1) / (s.ok + s.mal + 2)); });
  let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let k = 0; k < lista.length; k++) { r -= pesos[k]; if (r <= 0) return lista[k]; }
  return lista[lista.length - 1];
}
function distractores(mod, item, cant) {
  const enJuego = shuffle(desbloqueados(mod).filter((i) => i.id !== item.id));
  const resto = shuffle(MODULOS[mod].items.filter((i) => i.id !== item.id && !enJuego.includes(i)));
  let candidatos = enJuego.concat(resto);
  if (mod === 'numeros' && item.n > 10) {
    // Números parecidos: vecinos, ±10 y con las cifras al revés (47 / 74)
    const n = item.n;
    const cerca = shuffle([...new Set([n - 1, n + 1, n - 10, n + 10, +String(n).split('').reverse().join('')])])
      .filter((v) => v >= 1 && v <= 100 && v !== n).map((v) => MODULOS.numeros.items[v - 1]);
    candidatos = cerca.concat(candidatos.filter((c) => !cerca.includes(c)));
  }
  return candidatos.slice(0, cant);
}

// ---------------- Voz ----------------
let voz = null;
function elegirVoz() {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
  voz = vs.find((v) => /es[-_]CL/i.test(v.lang)) || vs.find((v) => /es[-_](419|AR|UY|PE)/i.test(v.lang)) || vs.find((v) => /es[-_](US|MX|CO)/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
let hablando = 0;
function decir(texto) {
  return new Promise((res) => {
    if (!('speechSynthesis' in window)) return res();
    const id = ++hablando;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = voz ? voz.lang : 'es-ES'; if (voz) u.voice = voz;
    u.rate = 0.85; u.pitch = 1.1;
    let hecho = false; const fin = () => { if (!hecho) { hecho = true; res(id === hablando); } };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
    setTimeout(fin, 1500 + texto.length * 120);
  });
}

// ---------------- Sonidos ----------------
let actx = null;
function tono(frecs, dur = 0.12, tipo = 'sine', vol = 0.15) {
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    frecs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = tipo; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      const t = actx.currentTime + i * dur;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.8);
      o.start(t); o.stop(t + dur * 2);
    });
  } catch {}
}
const sonidoBien = () => tono([523, 659, 784, 1047], 0.1);
const sonidoMal = () => tono([300, 250], 0.15, 'triangle', 0.1);
const sonidoTap = () => tono([700], 0.05, 'sine', 0.08);

// ---------------- Confeti ----------------
function confeti() {
  const cols = ['#e53935', '#fdd835', '#43a047', '#1e63d6', '#fb8c00', '#8e24aa'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'confeti';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = rand(cols);
    p.style.animationDelay = Math.random() * 0.3 + 's';
    p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 2200);
  }
}

// ---------------- Dibujos ----------------
const OIDO = '<div class="escuchar">👂</div>';

function numeroVisual(n, clase = '') {
  if (n <= 10) {
    const obj = MODULOS.numeros.objetos[(n - 1) % 10];
    return `<div class="objetos ${clase}">${`<span class="obj contable" data-paso="1">${obj}</span>`.repeat(n)}</div>`;
  }
  // Más de 10: decenas (barras de 10) y unidades (cuadraditos)
  const d = Math.floor(n / 10), u = n % 10;
  const decena = `<span class="decena contable" data-paso="10">${'<i></i>'.repeat(10)}</span>`;
  const unidad = '<span class="unidad contable" data-paso="1"><i></i></span>';
  return `<div class="bloques ${clase}"><div class="grupo-d">${decena.repeat(d)}</div>${u ? `<div class="grupo-u">${unidad.repeat(u)}</div>` : ''}</div>`;
}
function textoDecenas(n) {
  const d = Math.floor(n / 10), u = n % 10;
  return `${d === 1 ? 'una decena' : numeroATexto(d) + ' decenas'}${u ? ' y ' + (u === 1 ? 'una unidad' : numeroATexto(u) + ' unidades') : ''}`;
}
// Tocar objetos los cuenta en voz alta: 1, 2, 3... (las decenas suman de a 10)
function activarConteo(cont) {
  let total = 0;
  cont.querySelectorAll('.contable').forEach((o) => {
    o.onclick = (e) => {
      e.stopPropagation();
      if (o.classList.contains('contado')) return;
      total += +o.dataset.paso; o.classList.add('contado'); o.dataset.n = total;
      sonidoTap(); decir(numeroATexto(total));
    };
  });
}

// Grilla de 3x3 con un objeto en el centro (para "arriba", "abajo", etc.)
function escenaCruz(ref, contenido = {}, clase = '') {
  const celdas = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const pos = MODULOS.posiciones.items.find((i) => i.celda[0] === r && i.celda[1] === c);
    if (r === 1 && c === 1) celdas.push(`<div class="celda-ref">${ref[0]}</div>`);
    else if (pos) celdas.push(`<button class="celda-pos" data-celda="${pos.id}">${contenido[pos.id] || ''}</button>`);
    else celdas.push('<div></div>');
  }
  return `<div class="cruz ${clase}">${celdas.join('')}</div>`;
}

// Dibujo del cuerpo: cada parte se puede tocar
function cuerpoSVG(genero) {
  const piel = '#f6c89f', piel2 = '#eaa97c', ropa = '#4fc3f7', ropa2 = '#29a8e0', short = '#5c6bc0', pelo = '#6d4c41';
  const rect = (x, y, w, hh, rx, fill, m, extra = '') => `<rect x="${m ? 200 - x - w : x}" y="${y}" width="${w}" height="${hh}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const circ = (cx, cy, r, fill, m, extra = '') => `<circle cx="${m ? 200 - cx : cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const elip = (cx, cy, rx, ry, fill, m, extra = '') => `<ellipse cx="${m ? 200 - cx : cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const par = (fn) => fn(false) + fn(true);
  const hit = 'class="hit"';
  const g = (id, inner) => `<g class="parte" data-parte="${id}">${inner}</g>`;
  const colitas = genero === 'nina' ? circ(50, 50, 14, pelo) + circ(150, 50, 14, pelo) : '';
  return `<svg class="cuerpo-svg" viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg">
    ${g('piernas', par((m) => rect(70, 250, 24, 56, 10, piel, m) + rect(70, 316, 24, 46, 10, piel, m)))}
    ${g('rodillas', par((m) => circ(82, 311, 12, piel2, m)))}
    ${g('pies', par((m) => elip(76, 370, 19, 10, piel, m)))}
    <rect x="66" y="224" width="68" height="38" rx="8" fill="${short}"/>
    ${g('brazos', par((m) => rect(43, 138, 20, 48, 10, piel, m) + rect(43, 194, 20, 44, 10, piel, m)))}
    ${g('codos', par((m) => circ(53, 190, 10, piel2, m)))}
    ${g('manos', par((m) => circ(53, 247, 13, piel, m)))}
    ${g('dedos', par((m) => [42, 47.5, 53, 58.5].map((x) => rect(x - 2.5, 254, 5, 18, 2.5, piel, m)).join('') + rect(38, 262, 30, 14, 0, '#000', m, hit)))}
    ${g('panza', `<path d="M66 176 H134 V222 Q134 232 124 232 H76 Q66 232 66 222 Z" fill="${ropa}"/><circle cx="100" cy="206" r="2.5" fill="#1b6f99"/>`)}
    ${g('pecho', `<path d="M80 122 H120 Q134 122 134 136 V177 H66 V136 Q66 122 80 122 Z" fill="${ropa}"/><path d="M100 138 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#fff59d"/>`)}
    ${g('hombros', par((m) => circ(66, 136, 15, ropa2, m)))}
    ${g('cuello', rect(90, 104, 20, 24, 6, piel2))}
    ${g('orejas', par((m) => elip(58, 72, 8, 12, piel2, m)))}
    ${g('cabeza', circ(100, 70, 42, piel))}
    ${g('pelo', colitas + `<path d="M57 70 Q56 24 100 25 Q144 24 143 70 Q136 46 100 44 Q64 46 57 70 Z" fill="${pelo}"/>`)}
    ${g('ojos', par((m) => elip(84, 68, 8, 9, '#fff', m) + circ(85, 69, 4.5, '#3e2723', m) + circ(84, 68, 12, '#000', m, hit)))}
    ${g('nariz', elip(100, 84, 5, 6.5, piel2) + circ(100, 84, 10, '#000', false, hit))}
    ${g('boca', '<path d="M86 97 Q100 112 114 97 Q100 103 86 97 Z" fill="#e57373"/>' + elip(100, 102, 17, 9, '#000', false, hit))}
  </svg>`;
}
function resaltar(svg, id) {
  svg.querySelectorAll('.parte.resaltada').forEach((x) => x.classList.remove('resaltada'));
  const g = svg.querySelector(`[data-parte="${id}"]`);
  if (g) { void g.getBBox(); g.classList.add('resaltada'); }
}

// ---------------- Pantallas ----------------
function pantalla(el) { window.speechSynthesis?.cancel(); $app.replaceChildren(el); window.scrollTo(0, 0); }

function portada() {
  const el = h(`
    <div class="pantalla portada">
      <div class="logo">🎨🔤🔢</div>
      <h1 class="titulo">Aprendo<br>Jugando</h1>
      <button class="grande empezar">▶ Empezar</button>
    </div>`);
  // El primer toque habilita la voz y el sonido en Android
  el.querySelector('.empezar').onclick = () => {
    sonidoTap();
    if (!perfiles.length) formPerfil(null);
    else if (perfiles.length === 1) { cargarPerfil(perfiles[0].id); inicio(); bienvenida(); }
    else elegirPerfil();
  };
  pantalla(el);
}

function elegirPerfil() {
  const el = h(`
    <div class="pantalla perfiles">
      <h1 class="titulo chico">¿Quién juega?</h1>
      <div class="lista-perfiles"></div>
    </div>`);
  const lista = el.querySelector('.lista-perfiles');
  perfiles.forEach((p) => {
    const b = h(`<button class="perfil-btn"><span class="avatar">${p.avatar}</span><span>${esc(p.nombre)}</span></button>`);
    b.onclick = () => { sonidoTap(); cargarPerfil(p.id); inicio(); bienvenida(); };
    lista.appendChild(b);
  });
  const nuevo = h('<button class="perfil-btn nuevo"><span class="avatar">➕</span><span>Nuevo</span></button>');
  nuevo.onclick = () => formPerfil(null);
  lista.appendChild(nuevo);
  pantalla(el);
  decir('¿Quién va a jugar?');
}

const AVATARES = ['🦁', '🐼', '🐸', '🦄', '🐯', '🐵', '🐧', '🦊', '🐨', '🐙', '🐶', '🐱'];

function formPerfil(existente) {
  const nuevo = !existente;
  const p = existente ? { ...existente } : { nombre: '', genero: 'nd', edad: 4, avatar: rand(AVATARES) };
  const el = h(`
    <div class="pantalla form-perfil">
      ${nuevo && !perfiles.length ? '' : '<button class="volver" aria-label="Volver">⬅</button>'}
      <h1 class="titulo chico">${nuevo ? '¿Quién va a jugar?' : 'Editar perfil'}</h1>
      <p class="nota">Para completar con un adulto.</p>
      <label class="campo">Nombre<input id="nombre" maxlength="20" autocomplete="off" value="${esc(p.nombre)}"></label>
      <div class="campo">Es…<div class="elegir" id="genero">
        <button data-v="nino">👦 Niño</button><button data-v="nina">👧 Niña</button><button data-v="nd">🙂 Prefiero no decirlo</button>
      </div></div>
      <div class="campo">Edad<div class="elegir" id="edad">${[2, 3, 4, 5, 6, 7, 8].map((e) => `<button data-v="${e}">${e}${e === 8 ? '+' : ''}</button>`).join('')}</div></div>
      <div class="campo">Su animalito<div class="elegir avatares" id="avatar">${AVATARES.map((a) => `<button data-v="${a}">${a}</button>`).join('')}</div></div>
      <button class="grande guardar">Guardar</button>
    </div>`);
  const elegir = (id, key, num) => {
    const c = el.querySelector('#' + id);
    const marcar = () => c.querySelectorAll('button').forEach((b) => b.classList.toggle('activo', b.dataset.v == p[key]));
    c.querySelectorAll('button').forEach((b) => (b.onclick = () => { p[key] = num ? +b.dataset.v : b.dataset.v; marcar(); sonidoTap(); }));
    marcar();
  };
  elegir('genero', 'genero'); elegir('edad', 'edad', true); elegir('avatar', 'avatar');
  const volver = el.querySelector('.volver');
  if (volver) volver.onclick = () => (nuevo ? elegirPerfil() : zonaPadres());
  el.querySelector('.guardar').onclick = () => {
    const input = el.querySelector('#nombre');
    p.nombre = input.value.trim();
    if (!p.nombre) { input.classList.add('error'); input.focus(); return; }
    if (nuevo) {
      p.id = Date.now().toString(36);
      perfiles.push(p); store.set('perfiles', perfiles);
      cargarPerfil(p.id);
      if (perfiles.length === 1) migrarV1();
      guardarDatos();
      inicio(); bienvenida();
    } else {
      const i = perfiles.findIndex((x) => x.id === p.id);
      const cambioEdad = perfiles[i].edad !== p.edad;
      perfiles[i] = p; store.set('perfiles', perfiles);
      cargarPerfil(p.id);
      if (cambioEdad && confirm(`¿Usar lo recomendado para ${p.edad} años? (qué se aprende, cantidad de opciones y de preguntas)`)) aplicarRecomendados();
      zonaPadres();
    }
  };
  pantalla(el);
}

function inicio() {
  const el = h(`
    <div class="pantalla inicio">
      <button class="quien"><span class="avatar">${actual.avatar}</span>${esc(actual.nombre)}<small>cambiar</small></button>
      <div class="modulos"></div>
      <button class="padres" aria-label="Zona para padres">👨‍👩‍👧 Mantén presionado para padres</button>
    </div>`);
  el.querySelector('.quien').onclick = () => { sonidoTap(); elegirPerfil(); };
  const cont = el.querySelector('.modulos');
  for (const [key, M] of Object.entries(MODULOS)) {
    if (!pool(key).length) continue; // los padres lo desactivaron
    const b = h(`<button class="modulo" style="--c:${M.color}"><span class="ico">${M.icono}</span><span>${M.titulo}</span></button>`);
    b.onclick = () => { sonidoTap(); menuModulo(key); decir(M.titulo); };
    cont.appendChild(b);
  }
  if (!cont.children.length) cont.appendChild(h('<p class="nota">No hay temas activos. Actívalos en la zona para padres.</p>'));
  botonMantener(el.querySelector('.padres'), zonaPadres);
  pantalla(el);
}

function menuModulo(mod) {
  const M = MODULOS[mod];
  const limite = limiteAlcanzado();
  const el = h(`
    <div class="pantalla menu" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo">${M.icono} ${M.titulo}</h1>
      <button class="grande aprender"><span class="ico">👀</span>Aprender</button>
      <button class="grande jugar ${limite ? 'apagado' : ''}"><span class="ico">${limite ? '🌙' : '🎮'}</span>${limite ? 'Mañana jugamos' : 'Jugar'}</button>
    </div>`);
  el.querySelector('.volver').onclick = inicio;
  el.querySelector('.aprender').onclick = () => { sonidoTap(); explorar(mod); };
  el.querySelector('.jugar').onclick = () => { sonidoTap(); if (limite) decir(FRASES.porHoy(actual.nombre)); else juego(mod); };
  pantalla(el);
}

// ---------- Modo Aprender: tocar y escuchar ----------
function explorar(mod) {
  if (mod === 'cuerpo') return explorarCuerpo();
  const M = MODULOS[mod];
  // En Aprender se ve todo lo activado, en el orden natural (abecedario, 1 a 100)
  const lista = M.items.filter((i) => seleccionado(mod, i.id));
  const el = h(`
    <div class="pantalla explorar" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo chico">${M.icono} ${M.titulo}</h1>
      <div class="grilla ${mod}"></div>
    </div>`);
  el.querySelector('.volver').onclick = () => menuModulo(mod);
  const g = el.querySelector('.grilla');
  lista.forEach((it, idx) => {
    const b = h(`<button class="tarjeta">${miniatura(mod, it)}</button>`);
    b.onclick = () => { sonidoTap(); detalle(mod, lista, idx); };
    g.appendChild(b);
  });
  pantalla(el);
}

function miniatura(mod, it) {
  if (mod === 'colores') return `<span class="muestra" style="background:${it.hex}"></span>`;
  if (mod === 'letras') return `<span class="letra">${it.id}</span>`;
  if (mod === 'posiciones') return `<span class="flecha">${it.flecha}</span>`;
  return `<span class="numero ${clsNum(it.id)}">${it.id}</span>`;
}

function detalle(mod, lista, idx) {
  const M = MODULOS[mod];
  const it = lista[idx];
  let cuerpo, texto;
  if (mod === 'colores') {
    cuerpo = `<div class="muestra gigante" style="background:${it.hex}"></div>
      <div class="nombre">${it.nombre}</div>
      <div class="ejemplos">${it.ejemplos.map((e) => `<button class="ej" data-t="${e[1]}">${e[0]}</button>`).join('')}</div>`;
    texto = `${it.nombre}. Como ${it.ejemplos.map((e) => e[1]).join(', ')}.`;
  } else if (mod === 'letras') {
    cuerpo = `<div class="letra gigante">${it.id}<small>${it.id.toLowerCase()}</small></div>
      <div class="emoji-grande">${it.emoji}</div>
      <div class="palabra"><b>${it.palabra[0]}</b>${it.palabra.slice(1)}</div>`;
    texto = `${it.nombre}. ${it.nombre} de ${it.palabra}.`;
  } else if (mod === 'posiciones') {
    const ref = rand(M.referencias), per = rand(M.personajes);
    cuerpo = `${escenaCruz(ref, { [it.id]: per[0] }, 'gigante')}<div class="nombre">${it.flecha} ${it.nombre}</div>`;
    texto = `${cap(it.nombre)}. ${cap(per[1])} está ${it.frase} ${ref[1]}. ${it.accion}`;
  } else {
    cuerpo = `<div class="numero gigante ${clsNum(it.id)}">${it.id}</div>
      ${numeroVisual(it.n)}
      ${it.n > 10 ? `<p class="decenas">${cap(textoDecenas(it.n))}</p>` : ''}
      <p class="ayuda">Toca cada uno para contar</p>`;
    texto = `${it.nombre}.` + (it.n > 10 ? ` ${cap(textoDecenas(it.n))}.` : '');
  }
  const el = h(`
    <div class="pantalla detalle" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <div class="centro">${cuerpo}</div>
      <div class="navegar">
        <button class="ant" ${idx === 0 ? 'disabled' : ''}>◀</button>
        <button class="oir">🔊</button>
        <button class="sig" ${idx === lista.length - 1 ? 'disabled' : ''}>▶</button>
      </div>
    </div>`);
  el.querySelector('.volver').onclick = () => explorar(mod);
  el.querySelector('.ant').onclick = () => detalle(mod, lista, idx - 1);
  el.querySelector('.sig').onclick = () => detalle(mod, lista, idx + 1);
  const oir = () => decir(texto);
  el.querySelector('.oir').onclick = oir;
  el.querySelector('.centro .gigante').onclick = oir;
  el.querySelectorAll('.ej').forEach((b) => (b.onclick = () => decir(b.dataset.t)));
  const em = el.querySelector('.emoji-grande'); if (em) em.onclick = () => decir(it.palabra);
  if (mod === 'numeros') activarConteo(el.querySelector('.objetos, .bloques'));
  pantalla(el);
  oir();
}

function explorarCuerpo() {
  const M = MODULOS.cuerpo;
  const el = h(`
    <div class="pantalla explorar cuerpo" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo chico">${M.icono} ${M.titulo}</h1>
      <p class="ayuda">Toca una parte del cuerpo</p>
      <div class="cuerpo-caja">${cuerpoSVG(actual.genero)}</div>
      <div class="chips-cuerpo">${pool('cuerpo').map((it) => `<button class="chip-parte" data-id="${it.id}">${it.solo}</button>`).join('')}</div>
    </div>`);
  el.querySelector('.volver').onclick = () => menuModulo('cuerpo');
  const svg = el.querySelector('svg');
  const nombrar = (id) => {
    const it = itemPorId('cuerpo', id);
    resaltar(svg, id); sonidoTap();
    decir(`${cap(it.nombre)}. ¡Toca ${tu(it)} ${it.solo}!`);
  };
  svg.addEventListener('click', (e) => { const g = e.target.closest('[data-parte]'); if (g) nombrar(g.dataset.parte); });
  el.querySelectorAll('.chip-parte').forEach((b) => (b.onclick = () => nombrar(b.dataset.id)));
  pantalla(el);
  decir('Toca una parte del cuerpo y te digo cómo se llama.');
}

// ---------- Modo Jugar ----------
function juego(mod) {
  const M = MODULOS[mod];
  const ronda = { mod, n: 0, estrellas: 0, ultimo: null, practicados: [] };
  const el = h(`
    <div class="pantalla juego" style="--c:${M.color}">
      <div class="barra">
        <button class="volver" aria-label="Salir">✖</button>
        <div class="progreso"></div>
        <button class="repetir" aria-label="Repetir">🔊</button>
      </div>
      <div class="consigna"></div>
      <div class="opciones"></div>
    </div>`);
  el.querySelector('.volver').onclick = () => menuModulo(mod);
  pantalla(el);
  const prog = el.querySelector('.progreso');
  for (let i = 0; i < datos.ajustes.preguntas; i++) prog.appendChild(h('<span class="punto"></span>'));
  siguientePregunta(el, ronda);
}

function armarPregunta(mod, item) {
  const M = MODULOS[mod];
  const nOps = Math.max(2, Math.min(4, datos.ajustes.opciones));
  const tipo = Math.random() < 0.5 ? 'buscar' : 'otro';
  const P = { item, modo: 'botones', opciones: shuffle([item, ...distractores(mod, item, nOps - 1)]) };
  if (mod === 'colores') {
    if (tipo === 'buscar') { P.texto = `Toca el color ${item.nombre}.`; P.visual = OIDO; }
    else { const e = rand(item.ejemplos); P.texto = `¿De qué color es ${e[1]}?`; P.visual = `<div class="emoji-grande">${e[0]}</div>`; }
    P.opcion = (o) => `<span class="muestra" style="background:${o.hex}"></span>`;
    P.queEs = (o) => `Ese es el ${o.nombre}`;
    P.refuerzo = `Es el ${item.nombre}.`;
  } else if (mod === 'letras') {
    if (tipo === 'buscar') { P.texto = `Toca la letra ${item.nombre}.`; P.visual = OIDO; }
    else { P.texto = `¿Con qué letra empieza ${item.palabra}?`; P.visual = `<div class="emoji-grande">${item.emoji}</div>`; }
    P.opcion = (o) => `<span class="letra">${o.id}</span>`;
    P.queEs = (o) => `Esa es la ${o.nombre}`;
    P.refuerzo = `${item.nombre} de ${item.palabra}.`;
  } else if (mod === 'numeros') {
    const puedeContar = item.n <= 10 || actual.edad >= 6;
    if (tipo === 'buscar' || !puedeContar) { P.texto = `Toca el número ${item.nombre}.`; P.visual = OIDO; }
    else {
      P.texto = item.n <= 10 ? '¿Cuántos hay? Cuéntalos tocando.' : '¿Qué número es? Cuenta las decenas y las unidades.';
      P.visual = numeroVisual(item.n, 'en-juego');
    }
    P.opcion = (o) => `<span class="numero ${clsNum(o.id)}">${o.id}</span>`;
    P.queEs = (o) => `Ese es el ${o.nombre}`;
    P.refuerzo = `Es el ${item.nombre}.`;
  } else if (mod === 'posiciones') {
    const ref = rand(M.referencias), per = rand(M.personajes);
    P.modo = 'cruz'; P.personaje = per;
    P.visual = escenaCruz(ref);
    P.texto = `Toca ${per[1]} que está ${item.frase} ${ref[1]}.`;
    P.queEs = (o) => `${demo(per[1])} está ${o.frase} ${ref[1]}`;
    P.refuerzo = `${cap(per[1])} está ${item.frase} ${ref[1]}.`;
  } else if (mod === 'cuerpo') {
    P.modo = 'cuerpo'; P.opciones = [];
    P.visual = `<div class="cuerpo-caja">${cuerpoSVG(actual.genero)}</div>`;
    P.texto = `Toca ${item.nombre}.`;
    P.queEs = (o) => `${demoEs(o.nombre)} ${o.nombre}`;
    P.refuerzo = `¡Ahora toca ${tu(item)} ${item.solo}!`;
    P.pausa = 1800; // tiempo para que se toque su propio cuerpo
  }
  return P;
}

async function siguientePregunta(el, ronda) {
  if (!el.isConnected) return;
  if (ronda.n >= datos.ajustes.preguntas) return finRonda(ronda);
  const { mod } = ronda;
  const item = elegirItem(mod, ronda.ultimo);
  ronda.ultimo = item.id;
  if (!ronda.practicados.includes(item)) ronda.practicados.push(item);
  const P = armarPregunta(mod, item);
  let fallo = false, resuelto = false;

  const consigna = el.querySelector('.consigna');
  const ops = el.querySelector('.opciones');
  consigna.innerHTML = P.visual;
  ops.className = 'opciones ' + mod;
  ops.replaceChildren();
  el.querySelector('.repetir').onclick = () => decir(P.texto);
  const oido = consigna.querySelector('.escuchar'); if (oido) oido.onclick = () => decir(P.texto);
  const conteo = consigna.querySelector('.objetos, .bloques'); if (conteo) activarConteo(conteo);

  const responder = async (id, nodo) => {
    if (resuelto) return;
    if (id === item.id) {
      resuelto = true;
      if (!fallo) { stat(mod, item.id).ok++; ronda.estrellas++; }
      guardarDatos();
      nodo.classList.add('correcta');
      el.querySelectorAll('.opcion').forEach((x) => x !== nodo && x.classList.add('oculta'));
      sonidoBien(); confeti();
      el.querySelectorAll('.punto')[ronda.n].classList.add(fallo ? 'media' : 'llena');
      ronda.n++;
      await decir(`${bravo()} ${P.refuerzo}`);
      await wait(P.pausa || 400);
      siguientePregunta(el, ronda);
    } else {
      const o = itemPorId(mod, id);
      if (!o) return;
      if (!fallo) { fallo = true; stat(mod, item.id).mal++; guardarDatos(); }
      nodo.classList.add('mal');
      setTimeout(() => nodo.classList.remove('mal'), 700);
      sonidoMal();
      // Enseñar en vez de castigar: decir qué tocó y volver a pedir
      await decir(`${P.queEs(o)}, ${actual.nombre}. ${P.texto}`);
    }
  };

  if (P.modo === 'cuerpo') {
    const svg = consigna.querySelector('svg');
    svg.addEventListener('click', (e) => { const g = e.target.closest('[data-parte]'); if (g) responder(g.dataset.parte, g); });
  } else if (P.modo === 'cruz') {
    for (const o of P.opciones) {
      const celda = consigna.querySelector(`[data-celda="${o.id}"]`);
      celda.textContent = P.personaje[0];
      celda.classList.add('opcion');
      celda.onclick = () => responder(o.id, celda);
    }
  } else {
    for (const o of P.opciones) {
      const b = h(`<button class="opcion">${P.opcion(o)}</button>`);
      b.onclick = () => responder(o.id, b);
      ops.appendChild(b);
    }
  }
  await wait(250);
  decir(P.texto);
}

async function finRonda(ronda) {
  sumarRonda();
  const M = MODULOS[ronda.mod];
  const nuevos = revisarDesbloqueo(ronda.mod);
  const item = rand(ronda.practicados);
  const desafio = rand(DESAFIOS[ronda.mod](item));
  const total = datos.ajustes.preguntas;
  const el = h(`
    <div class="pantalla fin" style="--c:${M.color}">
      <div class="estrellas">${'⭐'.repeat(ronda.estrellas)}${'☆'.repeat(total - ronda.estrellas)}</div>
      <h1 class="titulo">¡Terminaste, ${esc(actual.nombre)}!</h1>
      ${nuevos ? '<div class="nuevos">🎁 ¡Desbloqueaste cosas nuevas!</div>' : ''}
      <div class="desafio"><div class="ico">🏡</div><b>Desafío fuera de la pantalla</b><p>${desafio}</p></div>
      <button class="grande listo">¡Listo!</button>
    </div>`);
  el.querySelector('.listo').onclick = () => { sonidoTap(); inicio(); };
  el.querySelector('.desafio').onclick = () => decir(desafio);
  pantalla(el);
  confeti();
  await decir(FRASES.fin(actual.nombre, ronda.estrellas) + (nuevos ? ' ' + FRASES.nuevos : ''));
  if (el.isConnected) await decir(`Ahora, un desafío, ${actual.nombre}: ${desafio}`);
}

// ---------- Zona de padres ----------
function botonMantener(btn, accion) {
  let t = null;
  const empezar = (e) => { e.preventDefault(); btn.classList.add('cargando'); t = setTimeout(() => { btn.classList.remove('cargando'); accion(); }, 2000); };
  const cancelar = () => { clearTimeout(t); btn.classList.remove('cargando'); };
  btn.addEventListener('pointerdown', empezar);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancelar));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

// Avisa a los padres si el teléfono no tiene una voz en español
function estadoVoz() {
  if (!('speechSynthesis' in window)) return '<p class="aviso">⚠️ Este navegador no puede hablar. Usa Chrome en Android.</p>';
  elegirVoz();
  if (voz) return `<p class="nota">Usando: ${voz.name} (${voz.lang}). Para que hable sin internet, descarga la voz en Ajustes → Sistema → Idioma → Salida de texto a voz.</p>`;
  return `<p class="aviso">⚠️ No se encontró una voz en español, así que la app puede hablar con acento en inglés o no hablar. En el teléfono ve a Ajustes → Sistema → Idioma → Salida de texto a voz, elige el motor de Google y descarga Español.</p>`;
}

function etiquetaChip(mod, it) {
  if (mod === 'colores') return `<i style="background:${it.hex}"></i>`;
  if (mod === 'posiciones') return `${it.flecha} ${it.nombre}`;
  if (mod === 'cuerpo') return it.solo;
  return it.id;
}

// Una sección por tema: activar ítems uno por uno, "Todos" y "Ninguno"
function seccionTema(mod) {
  const M = MODULOS[mod];
  const atajos = mod === 'numeros'
    ? [['1 al 10', rango(1, 10)], ['1 al 20', rango(1, 20)], ['1 al 50', rango(1, 50)]] : [];
  const sec = h(`
    <section class="tema">
      <h3>${M.icono} ${M.titulo} <small class="cuenta"></small></h3>
      <div class="botones-sel">
        <button data-a="todos">Todos</button><button data-a="ninguno">Ninguno</button>
        ${atajos.map((a, i) => `<button data-a="${i}">${a[0]}</button>`).join('')}
      </div>
      <div class="celdas ${mod === 'posiciones' || mod === 'cuerpo' ? 'anchas' : ''}"></div>
    </section>`);
  const celdas = sec.querySelector('.celdas');
  const pintar = () => {
    const enJuego = new Set(desbloqueados(mod).map((i) => i.id));
    celdas.innerHTML = M.items.map((it) => {
      const s = stat(mod, it.id), tot = s.ok + s.mal;
      const sel = seleccionado(mod, it.id);
      const est = !sel ? 'off' : !enJuego.has(it.id) ? 'bloq' : tot === 0 ? 'nuevo' : dominado(s) ? 'dom' : s.ok / tot >= 0.5 ? 'medio' : 'cuesta';
      return `<button class="celda ${est}" data-id="${it.id}" title="${s.ok} bien / ${s.mal} mal">${etiquetaChip(mod, it)}</button>`;
    }).join('');
    sec.querySelector('.cuenta').textContent = `${pool(mod).length} de ${M.items.length}`;
  };
  celdas.onclick = (e) => {
    const b = e.target.closest('.celda'); if (!b) return;
    const ids = M.items.map((i) => i.id);
    let sel = datos.seleccion[mod] ?? ids.slice();
    sel = sel.includes(b.dataset.id) ? sel.filter((x) => x !== b.dataset.id) : sel.concat(b.dataset.id);
    datos.seleccion[mod] = sel.length === ids.length ? null : sel;
    guardarDatos(); pintar();
  };
  sec.querySelectorAll('.botones-sel button').forEach((b) => (b.onclick = () => {
    const a = b.dataset.a;
    datos.seleccion[mod] = a === 'todos' ? null : a === 'ninguno' ? [] : atajos[+a][1];
    guardarDatos(); pintar();
  }));
  pintar();
  return sec;
}

function zonaPadres() {
  const a = datos.ajustes;
  const generoTxt = { nino: 'Niño', nina: 'Niña', nd: 'Prefiere no decirlo' }[actual.genero];
  const opt = (vals, sel, fmt = (v) => v) => vals.map((v) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${fmt(v)}</option>`).join('');
  const el = h(`
    <div class="pantalla padres-zona">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo chico">Zona para padres</h1>
      <section class="perfil-card">
        <span class="avatar">${actual.avatar}</span>
        <div><b>${esc(actual.nombre)}</b><br><small>${actual.edad}${actual.edad === 8 ? '+' : ''} años · ${generoTxt}</small></div>
        <button id="editar">Editar</button>
      </section>
      <section>
        <h3>Qué aprende ${esc(actual.nombre)}</h3>
        <p class="nota">Toca cada uno para activarlo o desactivarlo. El color muestra cuánto sabe. Si un tema queda sin nada activado, no aparece en el menú.</p>
        <div class="leyenda">
          <span class="celda dom">✓</span> Lo sabe
          <span class="celda medio">~</span> Practicando
          <span class="celda cuesta">!</span> Le cuesta
          <span class="celda nuevo">·</span> Sin jugar
          <span class="celda bloq">·</span> Llega pronto
          <span class="celda off">·</span> Desactivado
        </div>
      </section>
      <div class="temas"></div>
      <section class="voz">
        <h3>Voz</h3>
        ${estadoVoz()}
        <button id="probar-voz">🔊 Probar voz</button>
      </section>
      <section class="ajustes">
        <h3>Ajustes de ${esc(actual.nombre)}</h3>
        <label>Opciones por pregunta <select id="opciones">${opt([2, 3, 4], a.opciones)}</select></label>
        <label>Preguntas por ronda <select id="preg">${opt([5, 8, 10], a.preguntas)}</select></label>
        <label>Rondas de juego por día <select id="rondas">${opt([1, 2, 3, 4, 5, 0], a.rondasDia, (v) => (v ? v : 'Sin límite'))}</select></label>
        <label>Agregar cosas nuevas de a poco <input type="checkbox" id="progresivo" ${a.progresivo ? 'checked' : ''}></label>
        <p class="nota">"De a poco": empieza con unos pocos de lo activado y suma más cuando los domina ("Llega pronto"). Hoy jugó ${rondasHoy()} ronda(s). "Aprender" siempre está disponible.</p>
        <button id="recomendado">Usar lo recomendado para ${actual.edad} años</button>
        <button id="borrar" class="peligro">Borrar progreso de ${esc(actual.nombre)}</button>
        <button id="eliminar" class="peligro">Eliminar perfil</button>
      </section>
      <section class="consejos">
        <h3>Consejos</h3>
        <ul>
          <li>Acompáñalo las primeras veces y repitan juntos en voz alta.</li>
          <li>Pocos minutos al día rinden más que una sesión larga.</li>
          <li>Hagan el "desafío fuera de la pantalla": ahí se fija lo aprendido.</li>
          <li>En "Mi cuerpo", pídele que también se toque su propio cuerpo.</li>
          <li>Izquierda y derecha cuestan hasta los 6 o 7 años: es normal.</li>
        </ul>
      </section>
    </div>`);
  const temas = el.querySelector('.temas');
  Object.keys(MODULOS).forEach((mod) => temas.appendChild(seccionTema(mod)));
  el.querySelector('.volver').onclick = inicio;
  el.querySelector('#probar-voz').onclick = () => decir('Hola. Así suena la voz de Aprendo Jugando.');
  el.querySelector('#editar').onclick = () => formPerfil(actual);
  const ajuste = (id, key, conv) => (el.querySelector('#' + id).onchange = (e) => { a[key] = conv(e.target); guardarDatos(); });
  ajuste('opciones', 'opciones', (t) => +t.value);
  ajuste('preg', 'preguntas', (t) => +t.value);
  ajuste('rondas', 'rondasDia', (t) => +t.value);
  ajuste('progresivo', 'progresivo', (t) => t.checked);
  el.querySelector('#progresivo').addEventListener('change', () => { temas.replaceChildren(...Object.keys(MODULOS).map(seccionTema)); });
  el.querySelector('#recomendado').onclick = () => {
    if (confirm(`Esto cambia qué aprende ${actual.nombre} y los ajustes a lo recomendado para ${actual.edad} años. Su progreso se mantiene. ¿Seguir?`)) { aplicarRecomendados(); zonaPadres(); }
  };
  el.querySelector('#borrar').onclick = () => {
    if (confirm(`¿Borrar todo el progreso de ${actual.nombre}? No se puede deshacer.`)) {
      datos.stats = {}; datos.abiertos = {}; datos.rondas = {}; guardarDatos(); zonaPadres();
    }
  };
  el.querySelector('#eliminar').onclick = () => {
    if (confirm(`¿Eliminar el perfil de ${actual.nombre} y todo su progreso? No se puede deshacer.`)) {
      localStorage.removeItem('aj_p_' + actual.id);
      perfiles = perfiles.filter((p) => p.id !== actual.id);
      store.set('perfiles', perfiles);
      actual = null; datos = null;
      if (perfiles.length) elegirPerfil(); else formPerfil(null);
    }
  };
  pantalla(el);
}

// ---------------- Arranque ----------------
portada();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
