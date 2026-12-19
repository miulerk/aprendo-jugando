// ============================================================
//  CONTENIDO DE LA APP — se puede editar libremente.
// ============================================================

// Frases que dice la app. Se pueden cambiar acá.
const FRASES = {
  // Se completa como: "¡Muy bien, Sofía!"
  bravo: (genero) => ['¡Muy bien', '¡Excelente', '¡Lo lograste', '¡Genial', '¡Bien hecho', '¡Súper',
    genero === 'nino' ? '¡Campeón' : genero === 'nina' ? '¡Campeona' : '¡Eres una estrella'],
  bienvenida: (nombre) => `¡Hola, ${nombre}! ¿Qué quieres aprender hoy?`,
  fin: (nombre, n) => `¡Terminaste, ${nombre}! Ganaste ${n} ${n === 1 ? 'estrella' : 'estrellas'}.`,
  porHoy: (nombre) => `¡Por hoy terminamos, ${nombre}! Vuelve mañana para seguir aprendiendo.`,
  nuevos: '¡Aprendiste mucho! Ahora hay cosas nuevas para aprender.',
};

// ---------- Números en palabras (1 a 100) ----------
const UNIDADES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const DIEZ_29 = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const DECENAS = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
function numeroATexto(n) {
  if (n === 100) return 'cien';
  if (n < 10) return UNIDADES[n];
  if (n < 30) return DIEZ_29[n - 10];
  const d = Math.floor(n / 10), u = n % 10;
  return DECENAS[d] + (u ? ' y ' + UNIDADES[u] : '');
}

const MODULOS = {
  colores: {
    titulo: 'Colores', icono: '🎨', color: '#ef5350',
    inicial: 4, desbloqueo: 2,
    items: [
      { id: 'rojo',     nombre: 'rojo',     hex: '#e53935', ejemplos: [['🍓', 'la frutilla'], ['🍎', 'la manzana'], ['🚒', 'el camión de bomberos']] },
      { id: 'azul',     nombre: 'azul',     hex: '#1e63d6', ejemplos: [['🚙', 'la camioneta'], ['💧', 'la gota de agua'], ['🐳', 'la ballena']] },
      { id: 'amarillo', nombre: 'amarillo', hex: '#fdd835', ejemplos: [['🍌', 'la banana'], ['🌻', 'el girasol'], ['🐥', 'el pollito']] },
      { id: 'verde',    nombre: 'verde',    hex: '#43a047', ejemplos: [['🐸', 'la rana'], ['🥦', 'el brócoli'], ['🍀', 'el trébol']] },
      { id: 'naranja',  nombre: 'naranja',  hex: '#fb8c00', ejemplos: [['🍊', 'la mandarina'], ['🥕', 'la zanahoria'], ['🎃', 'la calabaza']] },
      { id: 'violeta',  nombre: 'violeta',  hex: '#8e24aa', ejemplos: [['🍇', 'las uvas'], ['🍆', 'la berenjena'], ['🔮', 'la bola mágica']] },
      { id: 'rosa',     nombre: 'rosa',     hex: '#f48fb1', ejemplos: [['🐷', 'el chanchito'], ['🌸', 'la flor'], ['🦩', 'el flamenco']] },
      { id: 'marron',   nombre: 'marrón',   hex: '#795548', ejemplos: [['🐻', 'el oso'], ['🌰', 'la castaña'], ['🪵', 'el tronco']] },
      { id: 'negro',    nombre: 'negro',    hex: '#212121', ejemplos: [['🐈‍⬛', 'el gato negro'], ['🎩', 'el sombrero'], ['🎱', 'la bola de billar']] },
      { id: 'blanco',   nombre: 'blanco',   hex: '#ffffff', ejemplos: [['☁️', 'la nube'], ['🥛', 'la leche'], ['⛄', 'el muñeco de nieve']] },
    ],
  },

  letras: {
    titulo: 'Letras', icono: '🔤', color: '#42a5f5',
    inicial: 5, desbloqueo: 3,
    // Orden de enseñanza: primero vocales, luego consonantes frecuentes (mi mamá me mima...)
    orden: 'A E I O U M P S L T N D B C R F G V J Ñ H Q Y Z K W X'.split(' '),
    items: [
      { id: 'A', nombre: 'a',      palabra: 'Abeja',    emoji: '🐝' },
      { id: 'B', nombre: 'be',     palabra: 'Ballena',  emoji: '🐋' },
      { id: 'C', nombre: 'ce',     palabra: 'Casa',     emoji: '🏠' },
      { id: 'D', nombre: 'de',     palabra: 'Delfín',   emoji: '🐬' },
      { id: 'E', nombre: 'e',      palabra: 'Elefante', emoji: '🐘' },
      { id: 'F', nombre: 'efe',    palabra: 'Flor',     emoji: '🌼' },
      { id: 'G', nombre: 'ge',     palabra: 'Gato',     emoji: '🐱' },
      { id: 'H', nombre: 'hache',  palabra: 'Helado',   emoji: '🍦' },
      { id: 'I', nombre: 'i',      palabra: 'Isla',     emoji: '🏝️' },
      { id: 'J', nombre: 'jota',   palabra: 'Jirafa',   emoji: '🦒' },
      { id: 'K', nombre: 'ka',     palabra: 'Koala',    emoji: '🐨' },
      { id: 'L', nombre: 'ele',    palabra: 'León',     emoji: '🦁' },
      { id: 'M', nombre: 'eme',    palabra: 'Manzana',  emoji: '🍎' },
      { id: 'N', nombre: 'ene',    palabra: 'Nube',     emoji: '☁️' },
      { id: 'Ñ', nombre: 'eñe',    palabra: 'Ñandú',    emoji: '🦤' },
      { id: 'O', nombre: 'o',      palabra: 'Oso',      emoji: '🐻' },
      { id: 'P', nombre: 'pe',     palabra: 'Pato',     emoji: '🦆' },
      { id: 'Q', nombre: 'cu',     palabra: 'Queso',    emoji: '🧀' },
      { id: 'R', nombre: 'erre',   palabra: 'Ratón',    emoji: '🐭' },
      { id: 'S', nombre: 'ese',    palabra: 'Sol',      emoji: '☀️' },
      { id: 'T', nombre: 'te',     palabra: 'Tortuga',  emoji: '🐢' },
      { id: 'U', nombre: 'u',      palabra: 'Uvas',     emoji: '🍇' },
      { id: 'V', nombre: 'uve',    palabra: 'Vaca',     emoji: '🐮' },
      { id: 'W', nombre: 'uve doble', palabra: 'Waffle', emoji: '🧇' },
      { id: 'X', nombre: 'equis',  palabra: 'Xilófono', emoji: '🎶' },
      { id: 'Y', nombre: 'ye',     palabra: 'Yoyó',     emoji: '🪀' },
      { id: 'Z', nombre: 'zeta',   palabra: 'Zorro',    emoji: '🦊' },
    ],
  },

  numeros: {
    titulo: 'Números', icono: '🔢', color: '#66bb6a',
    inicial: 5, desbloqueo: 2,
    objetos: ['🍎', '⭐', '🐟', '🎈', '🚗', '🐞', '🍪', '🌼', '🐤', '⚽'],
    // Del 1 al 100
    items: Array.from({ length: 100 }, (_, i) => ({ id: String(i + 1), n: i + 1, nombre: numeroATexto(i + 1) })),
  },

  posiciones: {
    titulo: 'Posiciones', icono: '↕️', color: '#ab47bc',
    inicial: 2, desbloqueo: 2,
    // celda: [fila, columna] en una grilla de 3x3 con el objeto de referencia en el centro
    items: [
      { id: 'arriba',    nombre: 'arriba',    frase: 'arriba de',         flecha: '⬆️', celda: [0, 1], accion: '¡Señala hacia arriba con tu dedo!' },
      { id: 'abajo',     nombre: 'abajo',     frase: 'debajo de',         flecha: '⬇️', celda: [2, 1], accion: '¡Señala hacia abajo con tu dedo!' },
      { id: 'izquierda', nombre: 'izquierda', frase: 'a la izquierda de', flecha: '⬅️', celda: [1, 0], accion: '¡Levanta tu mano izquierda!' },
      { id: 'derecha',   nombre: 'derecha',   frase: 'a la derecha de',   flecha: '➡️', celda: [1, 2], accion: '¡Levanta tu mano derecha!' },
    ],
    referencias: [['📦', 'la caja'], ['🏠', 'la casa'], ['🌳', 'el árbol'], ['🚗', 'el auto'], ['🪑', 'la silla']],
    personajes: [['🐱', 'el gato'], ['🐶', 'el perro'], ['🐰', 'el conejo'], ['🐤', 'el pollito'], ['⚽', 'la pelota'], ['🐞', 'la vaquita de San Antonio']],
  },

  cuerpo: {
    titulo: 'Mi cuerpo', icono: '🧒', color: '#ff7043',
    inicial: 6, desbloqueo: 3,
    // Orden de enseñanza: primero lo más fácil de señalar
    items: [
      { id: 'cabeza',   nombre: 'la cabeza',   solo: 'cabeza' },
      { id: 'ojos',     nombre: 'los ojos',    solo: 'ojos',    plural: true },
      { id: 'nariz',    nombre: 'la nariz',    solo: 'nariz' },
      { id: 'boca',     nombre: 'la boca',     solo: 'boca' },
      { id: 'manos',    nombre: 'las manos',   solo: 'manos',   plural: true },
      { id: 'pies',     nombre: 'los pies',    solo: 'pies',    plural: true },
      { id: 'orejas',   nombre: 'las orejas',  solo: 'orejas',  plural: true },
      { id: 'panza',    nombre: 'la panza',    solo: 'panza' },
      { id: 'pelo',     nombre: 'el pelo',     solo: 'pelo' },
      { id: 'brazos',   nombre: 'los brazos',  solo: 'brazos',  plural: true },
      { id: 'piernas',  nombre: 'las piernas', solo: 'piernas', plural: true },
      { id: 'dedos',    nombre: 'los dedos',   solo: 'dedos',   plural: true },
      { id: 'cuello',   nombre: 'el cuello',   solo: 'cuello' },
      { id: 'hombros',  nombre: 'los hombros', solo: 'hombros', plural: true },
      { id: 'codos',    nombre: 'los codos',   solo: 'codos',   plural: true },
      { id: 'rodillas', nombre: 'las rodillas', solo: 'rodillas', plural: true },
      { id: 'pecho',    nombre: 'el pecho',    solo: 'pecho' },
    ],
  },
};

// Desafío mixto: una ronda con preguntas de todos los temas activados (colores, letras, números...)
const MIXTO = {
  titulo: 'Desafío mixto', subtitulo: 'Todo lo aprendido', icono: '🌈', color: '#ffa000',
  intro: (nombre) => `¡Desafío mixto, ${nombre}! Vamos a ver todo lo que aprendiste.`,
};

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));

// Lo recomendado según la edad. "null" significa "Todos".
function recomendados(edad) {
  if (edad <= 3) return {
    ajustes: { preguntas: 5, rondasDia: 2, opciones: 2, progresivo: true },
    seleccion: {
      colores: ['rojo', 'azul', 'amarillo', 'verde'], letras: ['A', 'E', 'I', 'O', 'U'], numeros: rango(1, 5),
      posiciones: ['arriba', 'abajo'], cuerpo: ['cabeza', 'ojos', 'nariz', 'boca', 'manos', 'pies', 'orejas', 'panza'],
    },
  };
  if (edad <= 5) return {
    ajustes: { preguntas: 8, rondasDia: 3, opciones: 3, progresivo: true },
    seleccion: { colores: null, letras: null, numeros: rango(1, 10), posiciones: null, cuerpo: null },
  };
  return {
    ajustes: { preguntas: 10, rondasDia: 3, opciones: 4, progresivo: true },
    seleccion: { colores: null, letras: null, numeros: null, posiciones: null, cuerpo: null },
  };
}

// Desafíos para hacer fuera de la pantalla al terminar cada ronda.
const DESAFIOS = {
  colores: (it) => [`Busca en tu casa algo de color ${it.nombre}.`, `Busca algo ${it.nombre} y muéstraselo a mamá o papá.`],
  letras:  (it) => [`Busca algo que empiece con la letra ${it.id}, como ${it.palabra}.`, `Dibuja con el dedo la letra ${it.id} en el aire.`],
  numeros: (it) => it.n <= 10
    ? [`Da ${it.nombre} saltos como un canguro.`, `Junta ${it.nombre} juguetes y cuéntalos en voz alta.`, `Aplaude ${it.nombre} veces.`]
    : [`Busca el número ${it.id} en un reloj, un calendario o un libro.`, `Dibuja el número ${it.id} en un papel.`],
  posiciones: (it) => [`Pon un juguete ${it.frase} la mesa.`, it.accion],
  cuerpo: (it) => [`Toca ${it.plural ? 'tus' : 'tu'} ${it.solo} y di su nombre en voz alta.`, `Señala ${it.nombre} de mamá o papá.`],
};
