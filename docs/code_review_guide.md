# Guía de Revisión de Código: Arquitectura, Depuración y Optimización

Este documento explica cómo funciona el código de **FocusMarker**, cómo se interconectan sus componentes, cómo depurar errores comunes y sugerencias de optimización para un entorno de producción.

---

## 1. Arquitectura y Enlace de Componentes

Una extensión de Chrome se compone de diferentes contextos aislados de ejecución. En FocusMarker, se conectan así:

```mermaid
graph TD
    subgraph Web Page [Página Web DOM]
        CS[content.js / content.css]
    </div>

    subgraph Storage [Almacenamiento Local]
        DB[(chrome.storage.local)]
    </div>

    subgraph Extension UI [Popup de la Barra de Chrome]
        POP[popup.js / popup.html / popup.css]
    </div>

    subgraph Background [Service Worker]
        BG[background.js]
    </div>

    %% Interacciones
    CS <-->|CRUD API| DB
    POP <-->|Leer/Borrar| DB
    POP -->|Mensaje: refresh_dom| CS
    CS -->|Selector DOM| Web Page
    BG -.->|Instalación| CS
```

### ¿Cómo se enlazan los archivos?

1.  **La Declaración (`manifest.json`):**
    Le dice a Chrome que inyecte `storage_helper.js` y `content.js` junto con `content.css` en todas las páginas web (`<all_urls>`). Además, especifica que al hacer clic en el ícono de la extensión se cargue `popup.html`.
2.  **El Puente de Datos (`storage_helper.js`):**
    Se inyecta tanto en las páginas web (a través de `content_scripts` en el manifest) como en la interfaz del popup (a través de `<script src="...">` en `popup.html`). Esto permite que ambos contextos llamen a las mismas funciones (`getHighlightsForUrl`, `saveHighlight`, etc.) de forma transparente sobre la misma base de datos `chrome.storage.local`.
3.  **La Comunicación Directa (Mensajería de Chrome):**
    Cuando borras una nota en el popup, los datos se eliminan en el almacenamiento local. Para que la página web elimine el resaltado visual de inmediato sin necesidad de recargar, `popup.js` envía un mensaje usando `chrome.tabs.sendMessage()`. El archivo `content.js` tiene un escucha (`chrome.runtime.onMessage.addListener`) que recibe esta orden y repinta la página al instante.

---

## 2. Explicación Archivo por Archivo

### A. Capa de Datos: `storage_helper.js`
*   **Función:** Actúa como la capa ORM (Object-Relational Mapping) de nuestra base de datos.
*   **Clave:** Usa promesas (`new Promise`) para envolver las llamadas asíncronas de `chrome.storage.local`, haciendo que el código del popup y el content script sea limpio y fácil de leer con `async/await`.
*   **Normalización:** Incluye la función `normalizeUrl` para asegurar que `https://ejemplo.com/articulo?utm_source=red` y `https://ejemplo.com/articulo#seccion` se guarden bajo la misma clave de URL, evitando duplicados.

### B. El Inspector de Páginas: `content.js`
*   **Función:** Monitorea el DOM de la página que visita el usuario.
*   **Flujo del Menú Flotante:**
    1. Escucha `mouseup`. Si hay texto seleccionado, calcula su caja de colisión en pantalla con `range.getBoundingClientRect()`.
    2. Coloca el menú flotante en coordenadas absolutas (`rect.top + scrollY`) restando el tamaño del menú para centrarlo.
    3. Al hacer clic en un color, divide el nodo de texto usando `textNode.splitText()` y envuelve el fragmento intermedio en una etiqueta `<mark class="focusmarker-hl">`.
*   **Algoritmo de Recuperación:** Al cargar la página, recorre el árbol de texto usando `document.createTreeWalker()` buscando coincidencias exactas con el fragmento guardado y el selector CSS padre para volver a pintarlo.

### C. La Ventana Resumen: `popup.js`
*   **Función:** Controla la interfaz de usuario estilo post-it.
*   **Flujo:**
    1. Consulta la pestaña activa con `chrome.tabs.query`.
    2. Lee los datos en la base de datos de esa URL y genera dinámicamente elementos HTML en la lista.
    3. Formatea la lista en formato Markdown (`# Titulo \n * 🟡 "Texto"`) y usa la API `navigator.clipboard.writeText()` para copiarlo con un feedback visual exitoso temporal (cambia el color del botón a verde durante 1.5s).

---

## 3. Guía de Depuración (Debugging)

Dado que las extensiones corren en 3 procesos diferentes, cada uno tiene su propia consola de desarrollo en Chrome:

| Componente | ¿Dónde se ejecuta? | ¿Cómo abrir la Consola? |
| :--- | :--- | :--- |
| **Content Script** (`content.js`) | Dentro de la pestaña de la página web (ej: Wikipedia). | Haz clic derecho en la página web $\rightarrow$ **Inspeccionar** $\rightarrow$ pestaña **Consola**. |
| **Popup UI** (`popup.js`) | En la ventana emergente flotante del ícono de Chrome. | Haz clic en el ícono de la extensión $\rightarrow$ clic derecho dentro del cuadro del popup $\rightarrow$ **Inspeccionar** (Inspect). Se abrirá una ventana DevTools exclusiva para el popup. |
| **Background Service** (`background.js`) | En un proceso oculto del navegador. | Ve a `chrome://extensions/` $\rightarrow$ Busca la tarjeta de FocusMarker $\rightarrow$ Haz clic en el enlace azul **"Service Worker"** o **"Página de fondo"**. |

### Truco para verificar la Base de Datos:
Abre la consola del **Popup** y escribe:
```javascript
chrome.storage.local.get(null, (res) => console.log(res));
```
Esto te imprimirá en pantalla todo el estado actual de los resaltados en formato JSON.

---

## 4. Estrategias de Optimización

Para pasar de un prototipo funcional a una extensión de alto rendimiento para miles de usuarios:

1.  **Reducir las llamadas al DOM (Debouncing/Throttling):**
    *   *Problema:* Escuchar `mouseup` en páginas muy complejas y recalcular rangos en cada interacción puede generar micro-tirones.
    *   *Solución:* Utilizar un retraso de tiempo corto (ej. 100ms) para comprobar la selección solo cuando el usuario termine de mover el cursor.
2.  **Identificación única de nodos mediante Hash / Desplazamientos:**
    *   *Problema:* Si una página web cambia ligeramente su estructura (ej: se añade un comentario nuevo), el selector `p:nth-of-type(3)` podría apuntar al párrafo equivocado y pintar el texto incorrecto.
    *   *Solución:* Almacenar el texto que envuelve a la frase (contexto previo y posterior de 20 caracteres) para realizar una búsqueda por coincidencia difusa (*fuzzy matching*) en lugar de fiarse al 100% de la estructura del árbol HTML.
3.  **Gestión de Memoria en chrome.storage:**
    *   *Problema:* Si un usuario resalta miles de textos, el almacenamiento puede llenarse.
    *   *Solución:* Limpiar las claves de las URLs que tengan `highlights.length === 0` (esto ya lo implementamos en `storage_helper.js`), y comprimir el formato de almacenamiento de coordenadas.
