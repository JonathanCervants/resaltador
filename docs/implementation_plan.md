# Plan de Trabajo Simplificado: Extensión de Chrome (FocusMarker)

Este proyecto tiene como objetivo crear una extensión de Google Chrome llamada **FocusMarker**. Permite resaltar fragmentos de texto en páginas web para fomentar la lectura activa y guardar tus notas automáticamente.

---

## ¿Cómo funciona? (Flujo Explicado de Forma Sencilla)

Imagítano como leer un libro físico con un marcador físico y una libreta de notas al lado:

```mermaid
graph TD
    A[1. Seleccionas texto en la web] --> B(2. Aparece un Menú Flotante)
    B --> C{3. Eliges un color}
    C -->|Pintar texto| D[4. El texto se resalta en la pantalla]
    C -->|Guardar nota| E[(5. Libreta Digital / Almacenamiento)]
    E --> F[6. Al recargar la página, busca las notas y vuelve a pintarlas]
    E --> G[7. Al presionar el ícono de la app, abre tu libreta para copiar o borrar notas]
```

1. **La Selección (content.js):** Cuando usas el mouse para seleccionar texto en cualquier página web, la extensión detecta el movimiento y te muestra una pequeña paleta de colores flotante cerca del cursor.
2. **El Resaltado (Pintar la web):** Cuando eliges un color, la extensión envuelve ese texto en una etiqueta especial con un color de fondo translúcido (amarillo, verde, cian o rosa).
3. **La Memoria (chrome.storage):** Para evitar que el resaltado desaparezca al cerrar el navegador o actualizar la página, la extensión guarda una pequeña anotación que dice: *"En este sitio web, resalta este texto con este color"*.
4. **El Cuaderno de Resumen (popup.html/js):** Si haces clic en el ícono de la extensión arriba a la derecha en Chrome, se abre una ventana pequeña y atractiva (como un post-it flotante) que te muestra todos los textos que has resaltado en la página actual. Desde ahí puedes copiar todos los fragmentos juntos en un segundo para pegarlos en tus apuntes.

---

## Archivos a Crear

Crearemos el proyecto en:
`C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/`

*   **manifest.json:** El "documento de identidad" de la extensión. Le dice a Google Chrome qué permisos necesita para funcionar.
*   **content.js:** El "cerebro" que vive dentro de las páginas web que visitas. Su única tarea es vigilar qué texto seleccionas para mostrar el menú flotante y pintar el texto.
*   **popup.html y popup.js:** La ventana visual que se abre al hacer clic en el ícono de la extensión. Muestra tus notas guardadas del sitio web actual.
*   **popup.css:** El diseño visual (colores claros, bordes ultrafinos de 0.5px, sombras suaves, tipografía SF Pro/Inter, estética ultra-minimalista inspirada en iOS).

---

## Directrices de Diseño (Estilo iOS Light Glassmorphism)
- **Efecto Vidrio Esmerilado:** Contenedores con fondo semi-transparente blanco (`rgba(255, 255, 255, 0.75)`), desenfoque de fondo (`backdrop-filter: blur(20px)`) y bordes ultra delgados blancos y translúcidos (`border: 0.5px solid rgba(255, 255, 255, 0.45)`).
- **Paleta Pastel Restringida:** Tonos pastel muy suaves y semi-transparentes para no opacar el texto web.
- **Tipografía Editorial:** Tipografía SF Pro o Inter, limpia, con amplio espaciado entre letras en etiquetas y encabezados pequeños.



---

## Verificación Visual
- Abriremos una página web (ej: Wikipedia), seleccionaremos texto y veremos el menú flotante de colores.
- Recargaremos la página para comprobar que el texto continúa resaltado.
- Abriremos el popup de la extensión para validar que las notas están guardadas y se pueden copiar fácilmente.
