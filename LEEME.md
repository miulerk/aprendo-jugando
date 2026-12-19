# Aprendo Jugando

App para chicos de 2 a 8 años: **colores, letras, números (1 a 100), posiciones (arriba, abajo, izquierda, derecha) y partes del cuerpo**. Funciona en el navegador del celular, se instala como una app y anda sin internet.

## Cómo está pensada (para que enseñe de verdad)

- **Un perfil por chico:** nombre, niño/niña/prefiere no decirlo, edad y un animalito. La voz lo llama por su nombre ("¡Muy bien, Sofía!", "Esa es la E, Sofía. Toca la letra A"). Cada perfil tiene su propio progreso.
- **Según la edad:** al crear el perfil se cargan valores recomendados (2–3, 4–5 o 6+ años): qué se aprende, cuántas opciones por pregunta y cuántas preguntas por ronda.
- **Los padres eligen qué aprende:** en la zona para padres se activa cada color, letra, número, posición o parte del cuerpo por separado, con "Todos" y "Ninguno" en cada tema (y atajos 1–10, 1–20, 1–50 en números).
- **Dos modos por tema:** *Aprender* (tocar y escuchar, sin presión) y *Jugar* (preguntas cortas).
- **Números grandes con decenas y unidades:** del 11 al 100 se muestran barras de 10 y cuadraditos sueltos; tocarlos cuenta "diez, veinte, treinta… treinta y uno".
- **Mi cuerpo:** un dibujo grande para tocar cada parte, con zonas de toque generosas (si toca justo al lado de la parte pedida, cuenta); después de acertar, la app le pide que se toque su propio cuerpo.
- **Habla:** cada consigna se dice en voz alta, así que no hace falta saber leer. El 🔊 o el 👂 la repiten.
- **Equivocarse enseña:** si toca la opción incorrecta no pierde nada; la app le dice qué tocó ("Esa es la E") y le vuelve a pedir la correcta.
- **Avanza a su ritmo:** las letras arrancan por las vocales, los números del 1 al 5 y los 4 colores básicos. Cuando domina lo que tiene, se desbloquea lo siguiente.
- **Repite lo que le cuesta:** lo que falla aparece más seguido.
- **Desafío mixto (todo lo aprendido):** una ronda con preguntas de todos los temas activados, una de cada tema antes de repetir (colores, letras, números, posiciones, cuerpo).
- **Rondas cortas** (8 preguntas) y un **límite de rondas por día** (3 por defecto).
- **Desafío fuera de la pantalla** al terminar cada ronda: "Busca algo rojo en tu casa", "Da 4 saltos"...
- **Zona para padres** (mantener presionado el botón de abajo 2 segundos): qué sabe, qué le cuesta, ajustes y **cambiar de jugador**.
- **Difícil salir sin querer:** el botón atrás del teléfono no cierra la app, para salir de un juego hay que mantener presionada la ✖ y el perfil se elige solo al abrir la app (después, desde la zona para padres).

## Probarla en la PC

```powershell
powershell -ExecutionPolicy Bypass -File probar-en-pc.ps1
```

Después abre http://localhost:8080 en Chrome (con F12 → ícono de celular se ve como en un teléfono).

## Ponerla en el celular Android

Para instalarla, la app tiene que estar publicada en una dirección **https**. Hay opciones gratuitas, por ejemplo:

- **GitHub Pages:** crear un repositorio, subir el contenido de esta carpeta y activar *Settings → Pages*.
- **Netlify:** en app.netlify.com/drop arrastrar esta carpeta.

Luego, en el celular: abrir la dirección en **Chrome** → menú ⋮ → **Agregar a pantalla de inicio / Instalar app**. Abrirla una vez con internet; después funciona sin conexión.

> Consejo: activa **Fijar pantalla** (Ajustes → Seguridad → Fijar apps) para que tu hijo no pueda salir de la app.

## Personalizar

- Palabras, emojis, colores y frases: `data.js` (está comentado).
- Las frases que dice la app están en `data.js` y las consignas del juego en `app.js`.
- Después de cambiar archivos ya publicados, sube el número en `sw.js` (por ejemplo `aprendo-v3` → `aprendo-v4`) para que el celular tome la versión nueva.
- La voz es la del teléfono: si suena rara, en Android ir a *Ajustes → Idioma → Salida de texto a voz* y elegir Español (descargar la voz para que funcione sin internet). La Zona para padres muestra qué voz se está usando y avisa si no hay ninguna en español.
