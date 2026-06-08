# Tablero de Tareas: FocusMarker (Sprint 1)

Este tablero realiza el seguimiento de las tareas y componentes individuales para el desarrollo de la extensión de Chrome de lectura activa y resaltado de texto.

---

## 📋 Lista de Tareas

- `[x]` **Configuración y Estructura Base**
  - `[x]` Crear la carpeta del proyecto en `C:/Users/jcerv/.gemini/antigravity/scratch/focusmarker/`
  - `[x]` Crear `manifest.json` con especificación Manifest V3 y permisos requeridos (`activeTab`, `storage`, `scripting`)
  - `[x]` Crear `background.js` como Service Worker básico e importar storage_helper.js


- `[x]` **Lógica del Resaltador en Páginas Web (content.js)**
  - `[x]` Detectar la selección de texto en páginas web y capturar las coordenadas
  - `[x]` Crear y mostrar el **Menú Flotante** de cápsula con estilo iOS Light Glassmorphic
  - `[x]` Programar los botones de color para envolver la selección en etiquetas de resaltado translúcidas
  - `[x]` Guardar la selección y la URL en `chrome.storage.local`
  - `[x]` Implementar la re-aplicación automática de resaltados guardados al recargar o volver a visitar páginas


- `[x]` **Interfaz del Popup de la Extensión (popup.html, popup.css, popup.js)**
  - `[x]` Diseñar la UI estructurada de `popup.html`
  - `[x]` Aplicar estilos en `popup.css` (efectos de vidrio esmerilado, bordes de 0.5px, sombras finas, tipografía SF Pro)
  - `[x]` Programar en `popup.js` el listado dinámico de textos resaltados de la página web actual
  - `[x]` Implementar el botón para copiar los fragmentos compilados en formato Markdown
  - `[x]` Implementar la funcionalidad de limpieza (borrar todos los resaltados del sitio actual)


- `[x]` **Verificación y Pruebas**
  - `[x]` Instalar la extensión en modo desarrollador en Chrome
  - `[x]` Probar el flujo de selección, pintado y guardado en páginas web reales (ej: Wikipedia)
  - `[x]` Validar que el popup muestre y copie las notas correctamente en formato Markdown

