// ============================================================
//  CONTENIDO DE LA APP — se puede editar libremente.
// ============================================================

// Frases que dice la app. Si preferís voseo ("Tocá", "Buscá"), cambialas acá.
const FRASES = {
  bravo: ['¡Muy bien!', '¡Excelente!', '¡Lo lograste!', '¡Genial!', '¡Bien hecho!', '¡Súper!'],
  otraVez: 'Casi. Intenta otra vez.',
  fin: '¡Terminaste! Ganaste {n} estrellas.',
  porHoy: '¡Por hoy terminamos! Vuelve mañana para seguir aprendiendo.',
  nuevos: '¡Aprendiste mucho! Ahora hay cosas nuevas para aprender.',
  bienvenida: '¿Qué quieres aprender hoy?',
};

const MODULOS = {
  colores: {
    titulo: 'Colores', icono: '🎨', color: '#ef5350',
    // Orden en que se van desbloqueando en el juego (primero los básicos)
    inicial: 4, desbloqueo: 2,
    items: [
      { id: 'rojo',     nombre: 'rojo',     hex: '#e53935', ejemplos: [['🍓', 'la frutilla'], ['🍎', 'la manzana'], ['🚒', 'el camión de bomberos']] },
      { id: 'azul',     nombre: 'azul',     hex: '#1e63d6', ejemplos: [['🫐', 'el arándano'], ['💧', 'la gota de agua'], ['🐳', 'la ballena']] },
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
    items: [
      { id: '1', n: 1, nombre: 'uno' },   { id: '2', n: 2, nombre: 'dos' },
      { id: '3', n: 3, nombre: 'tres' },  { id: '4', n: 4, nombre: 'cuatro' },
      { id: '5', n: 5, nombre: 'cinco' }, { id: '6', n: 6, nombre: 'seis' },
      { id: '7', n: 7, nombre: 'siete' }, { id: '8', n: 8, nombre: 'ocho' },
      { id: '9', n: 9, nombre: 'nueve' }, { id: '10', n: 10, nombre: 'diez' },
    ],
  },
};

// Desafíos para hacer fuera de la pantalla al terminar cada ronda.
const DESAFIOS = {
  colores: (it) => [`Busca en tu casa algo de color ${it.nombre}.`, `Busca algo ${it.nombre} y muéstraselo a mamá o papá.`],
  letras:  (it) => [`Busca algo que empiece con la letra ${it.id}, como ${it.palabra}.`, `Dibuja con el dedo la letra ${it.id} en el aire.`],
  numeros: (it) => [`Da ${it.nombre} saltos como un canguro.`, `Junta ${it.nombre} juguetes y cuéntalos en voz alta.`, `Aplaude ${it.nombre} veces.`],
};
