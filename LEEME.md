# Aprendo Jugando

App para chicos de 4 a 5 años: **colores, letras y números**. Funciona en el navegador del celular, se instala como una app y anda sin internet.

## Cómo está pensada (para que enseñe de verdad)

- **Dos modos por tema:** *Aprender* (tocar y escuchar, sin presión) y *Jugar* (preguntas cortas).
- **Habla:** cada consigna se dice en voz alta, así que no hace falta saber leer. El 🔊 o el 👂 la repiten.
- **Equivocarse enseña:** si toca la opción incorrecta no pierde nada; la app le dice qué tocó ("Esa es la E") y le vuelve a pedir la correcta.
- **Avanza a su ritmo:** las letras arrancan por las vocales, los números del 1 al 5 y los 4 colores básicos. Cuando domina lo que tiene, se desbloquea lo siguiente.
- **Repite lo que le cuesta:** lo que falla aparece más seguido.
- **Rondas cortas** (8 preguntas) y un **límite de rondas por día** (3 por defecto).
- **Desafío fuera de la pantalla** al terminar cada ronda: "Busca algo rojo en tu casa", "Da 4 saltos"...
- **Zona para padres** (mantener presionado el botón de abajo 2 segundos): qué sabe, qué le cuesta, ajustes.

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
- Después de cambiar archivos ya publicados, sube el número en `sw.js` (por ejemplo `aprendo-v2` → `aprendo-v3`) para que el celular tome la versión nueva.
- La voz es la del teléfono: si suena rara, en Android ir a *Ajustes → Idioma → Salida de texto a voz* y elegir Español (descargar la voz para que funcione sin internet). La Zona para padres muestra qué voz se está usando y avisa si no hay ninguna en español.
