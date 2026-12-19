'use strict';

// ---------------- Utilidades ----------------
const $app = document.getElementById('app');
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hoy = () => new Date().toLocaleDateString('sv');
function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// ---------------- Guardado (en el teléfono) ----------------
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem('aj_' + k)) ?? def; } catch { return def; } },
  set(k, v) { localStorage.setItem('aj_' + k, JSON.stringify(v)); },
};
const ajustes = Object.assign({ preguntas: 8, rondasDia: 3 }, store.get('ajustes', {}));
const stats = store.get('stats', {});        // stats[modulo][id] = {ok, mal}
const abiertos = store.get('abiertos', {});  // cuántos ítems desbloqueados por módulo

function stat(mod, id) { stats[mod] ??= {}; return (stats[mod][id] ??= { ok: 0, mal: 0 }); }
function dominado(s) { return s.ok >= 3 && s.ok / (s.ok + s.mal) >= 0.7; }
function rondasHoy() { const r = store.get('rondas', {}); return r.fecha === hoy() ? r.n : 0; }
function sumarRonda() { store.set('rondas', { fecha: hoy(), n: rondasHoy() + 1 }); }
function limiteAlcanzado() { return ajustes.rondasDia > 0 && rondasHoy() >= ajustes.rondasDia; }

// Ítems del módulo en orden de enseñanza
function ordenados(mod) {
  const M = MODULOS[mod];
  if (!M.orden) return M.items;
  return M.orden.map((id) => M.items.find((i) => i.id === id));
}
function desbloqueados(mod) {
  const M = MODULOS[mod];
  const n = Math.min(abiertos[mod] ?? M.inicial, M.items.length);
  return ordenados(mod).slice(0, n);
}
// Si domina el 80% de lo desbloqueado, se abren ítems nuevos
function revisarDesbloqueo(mod) {
  const M = MODULOS[mod];
  const lista = desbloqueados(mod);
  if (lista.length >= M.items.length) return false;
  const dom = lista.filter((i) => dominado(stat(mod, i.id))).length;
  if (dom / lista.length >= 0.8) { abiertos[mod] = lista.length + M.desbloqueo; store.set('abiertos', abiertos); return true; }
  return false;
}
// Elegir el próximo ítem: los que más le cuestan salen más seguido
function elegirItem(mod, evitar) {
  const lista = desbloqueados(mod).filter((i) => i.id !== evitar);
  const pesos = lista.map((i) => { const s = stat(mod, i.id); return 1 + 3 * (1 - (s.ok + 1) / (s.ok + s.mal + 2)); });
  let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let k = 0; k < lista.length; k++) { r -= pesos[k]; if (r <= 0) return lista[k]; }
  return lista[lista.length - 1];
}
function distractores(mod, item, cant) {
  let pool = desbloqueados(mod).filter((i) => i.id !== item.id);
  if (pool.length < cant) pool = MODULOS[mod].items.filter((i) => i.id !== item.id);
  return shuffle(pool).slice(0, cant);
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

// ---------------- Pantallas ----------------
function pantalla(el) { window.speechSynthesis?.cancel(); $app.replaceChildren(el); window.scrollTo(0, 0); }

function inicio() {
  const el = h(`
    <div class="pantalla inicio">
      <h1 class="titulo">Aprendo<br>Jugando</h1>
      <div class="modulos"></div>
      <button class="padres" aria-label="Zona para padres">👨‍👩‍👧 Mantén presionado para padres</button>
    </div>`);
  const cont = el.querySelector('.modulos');
  for (const [key, M] of Object.entries(MODULOS)) {
    const b = h(`<button class="modulo" style="--c:${M.color}"><span class="ico">${M.icono}</span><span>${M.titulo}</span></button>`);
    b.onclick = () => { sonidoTap(); menuModulo(key); decir(M.titulo); };
    cont.appendChild(b);
  }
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
  el.querySelector('.jugar').onclick = () => { sonidoTap(); if (limite) decir(FRASES.porHoy); else juego(mod); };
  pantalla(el);
}

// ---------- Modo Aprender: tocar y escuchar ----------
function explorar(mod) {
  const M = MODULOS[mod];
  const el = h(`
    <div class="pantalla explorar" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo chico">${M.icono} ${M.titulo}</h1>
      <div class="grilla ${mod}"></div>
    </div>`);
  el.querySelector('.volver').onclick = () => menuModulo(mod);
  const g = el.querySelector('.grilla');
  M.items.forEach((it, idx) => {
    const b = h(`<button class="tarjeta">${miniatura(mod, it)}</button>`);
    b.onclick = () => { sonidoTap(); detalle(mod, idx); };
    g.appendChild(b);
  });
  pantalla(el);
}

function miniatura(mod, it) {
  if (mod === 'colores') return `<span class="muestra" style="background:${it.hex}"></span>`;
  if (mod === 'letras') return `<span class="letra">${it.id}</span>`;
  return `<span class="numero">${it.id}</span>`;
}

function textoItem(mod, it) {
  if (mod === 'colores') return `${it.nombre}. Como ${it.ejemplos.map((e) => e[1]).join(', ')}.`;
  if (mod === 'letras') return `${it.nombre}. ${it.nombre} de ${it.palabra}.`;
  return `${it.nombre}.`;
}

function objetosHTML(mod, it, clase = '') {
  const obj = MODULOS.numeros.objetos[(it.n - 1) % MODULOS.numeros.objetos.length];
  return `<div class="objetos ${clase}">${Array.from({ length: it.n }, () => `<span class="obj">${obj}</span>`).join('')}</div>`;
}

// Tocar objetos los cuenta en voz alta: 1, 2, 3...
function activarConteo(cont) {
  let n = 0;
  cont.querySelectorAll('.obj').forEach((o) => {
    o.onclick = (e) => {
      e.stopPropagation();
      if (o.classList.contains('contado')) return;
      n++; o.classList.add('contado'); o.dataset.n = n;
      sonidoTap(); decir(MODULOS.numeros.items[n - 1].nombre);
    };
  });
}

function detalle(mod, idx) {
  const M = MODULOS[mod];
  const it = M.items[idx];
  let cuerpo;
  if (mod === 'colores') {
    cuerpo = `<div class="muestra gigante" style="background:${it.hex}"></div>
      <div class="nombre">${it.nombre}</div>
      <div class="ejemplos">${it.ejemplos.map((e) => `<button class="ej" data-t="${e[1]}">${e[0]}</button>`).join('')}</div>`;
  } else if (mod === 'letras') {
    cuerpo = `<div class="letra gigante">${it.id}<small>${it.id.toLowerCase()}</small></div>
      <div class="emoji-grande">${it.emoji}</div>
      <div class="palabra"><b>${it.palabra[0]}</b>${it.palabra.slice(1)}</div>`;
  } else {
    cuerpo = `<div class="numero gigante">${it.id}</div>
      ${objetosHTML(mod, it)}
      <p class="ayuda">Toca cada uno para contar</p>`;
  }
  const el = h(`
    <div class="pantalla detalle" style="--c:${M.color}">
      <button class="volver" aria-label="Volver">⬅</button>
      <div class="centro">${cuerpo}</div>
      <div class="navegar">
        <button class="ant" ${idx === 0 ? 'disabled' : ''}>◀</button>
        <button class="oir">🔊</button>
        <button class="sig" ${idx === M.items.length - 1 ? 'disabled' : ''}>▶</button>
      </div>
    </div>`);
  el.querySelector('.volver').onclick = () => explorar(mod);
  el.querySelector('.ant').onclick = () => detalle(mod, idx - 1);
  el.querySelector('.sig').onclick = () => detalle(mod, idx + 1);
  const oir = () => decir(textoItem(mod, it));
  el.querySelector('.oir').onclick = oir;
  el.querySelector('.centro .gigante').onclick = oir;
  el.querySelectorAll('.ej').forEach((b) => (b.onclick = () => decir(b.dataset.t)));
  const em = el.querySelector('.emoji-grande'); if (em) em.onclick = () => decir(it.palabra);
  if (mod === 'numeros') activarConteo(el.querySelector('.objetos'));
  pantalla(el);
  oir();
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
  for (let i = 0; i < ajustes.preguntas; i++) prog.appendChild(h('<span class="punto"></span>'));
  siguientePregunta(el, ronda);
}

const OIDO = '<div class="escuchar">👂</div>';
function armarPregunta(mod, item) {
  const tipo = Math.random() < 0.5 ? 'buscar' : 'otro';
  const opciones = shuffle([item, ...distractores(mod, item, 2)]);
  const P = { item, opciones, tipo };
  if (mod === 'colores') {
    if (tipo === 'buscar') { P.texto = `Toca el color ${item.nombre}.`; P.visual = OIDO; }
    else { const e = rand(item.ejemplos); P.texto = `¿De qué color es ${e[1]}?`; P.visual = `<div class="emoji-grande">${e[0]}</div>`; }
    P.opcion = (o) => `<span class="muestra" style="background:${o.hex}"></span>`;
    P.queEs = (o) => `Ese es el ${o.nombre}.`;
    P.refuerzo = `Es el ${item.nombre}.`;
  } else if (mod === 'letras') {
    if (tipo === 'buscar') { P.texto = `Toca la letra ${item.nombre}.`; P.visual = OIDO; }
    else { P.texto = `¿Con qué letra empieza ${item.palabra}?`; P.visual = `<div class="emoji-grande">${item.emoji}</div>`; }
    P.opcion = (o) => `<span class="letra">${o.id}</span>`;
    P.queEs = (o) => `Esa es la ${o.nombre}.`;
    P.refuerzo = `${item.nombre} de ${item.palabra}.`;
  } else {
    if (tipo === 'buscar') { P.texto = `Toca el número ${item.nombre}.`; P.visual = OIDO; }
    else { P.texto = '¿Cuántos hay? Cuéntalos tocando.'; P.visual = objetosHTML(mod, item, 'en-juego'); }
    P.opcion = (o) => `<span class="numero">${o.id}</span>`;
    P.queEs = (o) => `Ese es el ${o.nombre}.`;
    P.refuerzo = `Es el ${item.nombre}.`;
  }
  return P;
}

async function siguientePregunta(el, ronda) {
  if (!el.isConnected) return;
  if (ronda.n >= ajustes.preguntas) return finRonda(ronda);
  const { mod } = ronda;
  const item = elegirItem(mod, ronda.ultimo);
  ronda.ultimo = item.id;
  if (!ronda.practicados.includes(item)) ronda.practicados.push(item);
  const P = armarPregunta(mod, item);
  let fallo = false, resuelto = false;

  el.querySelector('.consigna').innerHTML = P.visual;
  const ops = el.querySelector('.opciones');
  ops.className = 'opciones ' + mod;
  ops.replaceChildren();
  el.querySelector('.repetir').onclick = () => decir(P.texto);
  const objs = el.querySelector('.consigna .objetos');
  if (objs) activarConteo(objs);
  const oido = el.querySelector('.escuchar'); if (oido) oido.onclick = () => decir(P.texto);

  for (const o of P.opciones) {
    const b = h(`<button class="opcion">${P.opcion(o)}</button>`);
    b.onclick = async () => {
      if (resuelto) return;
      if (o.id === item.id) {
        resuelto = true;
        const s = stat(mod, item.id);
        if (!fallo) { s.ok++; ronda.estrellas++; }
        store.set('stats', stats);
        b.classList.add('correcta');
        ops.querySelectorAll('.opcion').forEach((x) => x !== b && x.classList.add('oculta'));
        sonidoBien(); confeti();
        el.querySelectorAll('.punto')[ronda.n].classList.add(fallo ? 'media' : 'llena');
        ronda.n++;
        await decir(`${rand(FRASES.bravo)} ${P.refuerzo}`);
        await wait(400);
        siguientePregunta(el, ronda);
      } else {
        if (!fallo) { fallo = true; stat(mod, item.id).mal++; store.set('stats', stats); }
        b.classList.add('mal');
        setTimeout(() => b.classList.remove('mal'), 600);
        sonidoMal();
        // Enseñar en vez de castigar: decir qué tocó y volver a pedir
        await decir(`${P.queEs(o)} ${P.texto}`);
      }
    };
    ops.appendChild(b);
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
  const el = h(`
    <div class="pantalla fin" style="--c:${M.color}">
      <div class="estrellas">${'⭐'.repeat(ronda.estrellas)}${'☆'.repeat(ajustes.preguntas - ronda.estrellas)}</div>
      <h1 class="titulo">¡Terminaste!</h1>
      ${nuevos ? '<div class="nuevos">🎁 ¡Desbloqueaste cosas nuevas!</div>' : ''}
      <div class="desafio"><div class="ico">🏡</div><b>Desafío fuera de la pantalla</b><p>${desafio}</p></div>
      <button class="grande listo">¡Listo!</button>
    </div>`);
  el.querySelector('.listo').onclick = () => { sonidoTap(); inicio(); };
  el.querySelector('.desafio').onclick = () => decir(desafio);
  pantalla(el);
  confeti();
  await decir(FRASES.fin.replace('{n}', ronda.estrellas) + (nuevos ? ' ' + FRASES.nuevos : ''));
  if (el.isConnected) await decir('Ahora, un desafío: ' + desafio);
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

function zonaPadres() {
  const bloques = Object.entries(MODULOS).map(([mod, M]) => {
    const abiertosSet = new Set(desbloqueados(mod).map((i) => i.id));
    const celdas = M.items.map((it) => {
      const s = stat(mod, it.id);
      const total = s.ok + s.mal;
      const est = !abiertosSet.has(it.id) ? 'bloq' : total === 0 ? 'nuevo' : dominado(s) ? 'dom' : s.ok / total >= 0.5 ? 'medio' : 'cuesta';
      const etiqueta = mod === 'colores' ? `<i style="background:${it.hex}"></i>` : it.id;
      return `<span class="celda ${est}" title="${it.id}: ${s.ok} bien / ${s.mal} mal">${etiqueta}</span>`;
    }).join('');
    return `<section><h3>${M.icono} ${M.titulo}</h3><div class="celdas">${celdas}</div></section>`;
  }).join('');
  const opt = (vals, sel, fmt = (v) => v) => vals.map((v) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${fmt(v)}</option>`).join('');
  const el = h(`
    <div class="pantalla padres-zona">
      <button class="volver" aria-label="Volver">⬅</button>
      <h1 class="titulo chico">Zona para padres</h1>
      <div class="leyenda">
        <span class="celda dom">✓</span> Lo sabe
        <span class="celda medio">~</span> Practicando
        <span class="celda cuesta">!</span> Le cuesta
        <span class="celda nuevo">·</span> Sin jugar
        <span class="celda bloq">🔒</span> Todavía no
      </div>
      ${bloques}
      <section class="voz">
        <h3>Voz</h3>
        ${estadoVoz()}
        <button id="probar-voz">🔊 Probar voz</button>
      </section>
      <section class="ajustes">
        <h3>Ajustes</h3>
        <label>Preguntas por ronda <select id="preg">${opt([5, 8, 10], ajustes.preguntas)}</select></label>
        <label>Rondas de juego por día <select id="rondas">${opt([1, 2, 3, 4, 5, 0], ajustes.rondasDia, (v) => (v ? v : 'Sin límite'))}</select></label>
        <p class="nota">Hoy jugó ${rondasHoy()} ronda(s). "Aprender" siempre está disponible.</p>
        <button id="borrar" class="peligro">Borrar progreso</button>
      </section>
      <section class="consejos">
        <h3>Consejos</h3>
        <ul>
          <li>Acompáñalo las primeras veces y repitan juntos en voz alta.</li>
          <li>Pocos minutos al día rinden más que una sesión larga.</li>
          <li>Hagan el "desafío fuera de la pantalla": ahí se fija lo aprendido.</li>
          <li>Las letras empiezan por las vocales; se agregan nuevas solas cuando domina las anteriores.</li>
        </ul>
      </section>
    </div>`);
  el.querySelector('.volver').onclick = inicio;
  el.querySelector('#probar-voz').onclick = () => decir('Hola. Así suena la voz de Aprendo Jugando.');
  el.querySelector('#preg').onchange = (e) => { ajustes.preguntas = +e.target.value; store.set('ajustes', ajustes); };
  el.querySelector('#rondas').onchange = (e) => { ajustes.rondasDia = +e.target.value; store.set('ajustes', ajustes); };
  el.querySelector('#borrar').onclick = () => {
    if (confirm('¿Borrar todo el progreso? No se puede deshacer.')) {
      ['stats', 'abiertos', 'rondas'].forEach((k) => localStorage.removeItem('aj_' + k));
      location.reload();
    }
  };
  pantalla(el);
}

// ---------------- Arranque ----------------
function portada() {
  const el = h(`
    <div class="pantalla portada">
      <div class="logo">🎨🔤🔢</div>
      <h1 class="titulo">Aprendo<br>Jugando</h1>
      <button class="grande empezar">▶ Empezar</button>
    </div>`);
  // El primer toque habilita la voz y el sonido en Android
  el.querySelector('.empezar').onclick = () => { sonidoTap(); inicio(); decir(FRASES.bienvenida); };
  pantalla(el);
}
portada();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
