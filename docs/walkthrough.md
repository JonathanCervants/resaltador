# Walkthrough: FocusMarker (Sprint 1 Completado)

Hemos completado con éxito todas las tareas del Sprint 1 para **FocusMarker**, construyendo un resaltador de texto minimalista con estilo **iOS Light Glassmorphism**.

---

## 📂 Archivos Creados

Todos los archivos han sido estructurados limpiamente en el directorio local:
`C:\Users\jcerv\AppData\Local\Temp\focusmarker` (o en tu workspace activo `C:\Users\jcerv\.gemini\antigravity\scratch\focusmarker\`)

1. **[manifest.json](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/manifest.json):** El manifiesto Manifest V3 de Chrome con permisos de almacenamiento.
2. **[storage_helper.js](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/storage_helper.js):** Capa de datos CRUD usando `chrome.storage.local`.
3. **[content.js](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/content.js):** Lógica que inyecta el menú flotante al seleccionar texto y aplica el resaltado en vivo en la página web.
4. **[content.css](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/content.css):** Hoja de estilos del menú flotante (cápsula) y marcadores de texto.
5. **[popup.html](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/popup.html) / [popup.css](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/popup.css) / [popup.js](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/popup.js):** Ventana emergente premium de vidrio esmerilado con la lista de notas, copiado a Markdown y botón de borrado total.
6. **[icon.png](file:///C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/icon.png):** Logotipo minimalista de la extensión en alta resolución.

---

## 🛠️ Cómo Instalar la Extensión en Chrome

Sigue estos sencillos pasos para probar la extensión inmediatamente:

1. Abre tu navegador Google Chrome.
2. Ve a la barra de direcciones y escribe: `chrome://extensions/`
3. Activa el **"Modo de desarrollador"** (Developer Mode) en el interruptor de la esquina superior derecha.
4. Haz clic en el botón **"Cargar descomprimida"** (Load unpacked) que aparecerá arriba a la izquierda.
5. Selecciona la carpeta donde guardamos el código:
   `C:\Users\jcerv\.gemini\antigravity\scratch\focusmarker`
6. ¡Listo! Verás aparecer **FocusMarker** en tu lista. Fíjala en tu barra de herramientas para ver el popup.

---

## 🧪 Cómo Realizar las Pruebas

1. Ve a cualquier página web (por ejemplo: [Wikipedia](https://es.wikipedia.org/wiki/Productividad)).
2. **Selecciona cualquier frase** con tu cursor.
3. Verás aparecer instantáneamente el menú flotante en forma de cápsula. Haz clic en cualquiera de los círculos de colores.
4. El texto se resaltará y se guardará.
5. Haz clic en el ícono de **FocusMarker** arriba a la derecha. Verás tu texto enlistado en una tarjeta de vidrio esmerilado translúcido.
6. Haz clic en **"Copiar Notas"** para tener el resumen estructurado en formato Markdown listo en tu portapapeles.
7. Recarga la página: verás que tus resaltados se cargan de nuevo mágicamente.
