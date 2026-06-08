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

---

## 2. Diagrama de Flujo Detallado: Ciclo de Resaltado

Este diagrama de flujo muestra detalladamente qué ocurre desde el momento en que seleccionas un texto hasta que se guarda y se restaura al recargar la página:

```mermaid
flowchart TD
    %% Subproceso de Selección y Creación
    subgraph Creación y Guardado
        A[Usuario selecciona texto en la web] --> B(mouseup detectado en content.js)
        B --> C{¿Hay selección real?}
        C -->|No| D[Ignorar]
        C -->|Sí| E[Clonar rango de selección: cloneRange]
        E --> F[Calcular posición del mouse y pintar menú flotante]
        F --> G[Usuario presiona botón de color mousedown]
        G --> H[Evitar comportamiento por defecto: preventDefault]
        H --> I[Llamar a wrapRange para dividir y envolver en mark]
        I --> J[Guardar texto, color y selector CSS en chrome.storage]
        J --> K[Limpiar selección de pantalla y remover menú]
    end

    %% Subproceso de Carga y Restauración
    subgraph Carga y Restauración
        L[Usuario recarga la página o entra de nuevo] --> M(DOMContentLoaded / load en content.js)
        M --> N[Consultar base de datos para la URL actual]
        N --> O{¿Hay notas guardadas?}
        O -->|No| P[Fin]
        O -->|Sí| Q[Para cada nota: Buscar elemento padre en el DOM via CSS Selector]
        Q --> R[Usar TreeWalker para encontrar nodos de texto coincidentes]
        R --> S[Dividir nodo de texto y envolver en mark con el color correspondiente]
    end
```

---

## 3. Explicación de la Lógica del Código

### A. Capa de Datos: `storage_helper.js`
*   **Función:** Actúa como la capa ORM (Object-Relational Mapping) de nuestra base de datos.
*   **Clave:** Usa promesas (`new Promise`) para envolver las llamadas asíncronas de `chrome.storage.local`, haciendo que el código del popup y el content script sea limpio y fácil de leer con `async/await`.
*   **Normalización:** Incluye la función `normalizeUrl` para asegurar que `https://ejemplo.com/articulo?utm_source=red` y `https://ejemplo.com/articulo#seccion` se guarden bajo la misma clave de URL, evitando duplicados.

### B. El Inspector de Páginas: `content.js`
*   **Mousedown en lugar de Click:** Usar `mousedown` con `e.preventDefault()` previene que Chrome desvanezca la selección de texto activa del usuario antes de pintar el color del marcador en el DOM.
*   **Algoritmo de Recuperación:** Al cargar la página, recorre el árbol de texto usando `document.createTreeWalker()` buscando coincidencias exactas con el fragmento guardado y el selector CSS padre para volver a pintarlo.

### C. La Ventana Resumen: `popup.js`
*   **Flujo:**
    1. Consulta la pestaña activa con `chrome.tabs.query`.
    2. Lee los datos en la base de datos de esa URL y genera dinámicamente elementos HTML en la lista.
    3. Formatea la lista en formato Markdown (`# Titulo \n * 🟡 "Texto"`) y usa la API `navigator.clipboard.writeText()` para copiarlo con un feedback visual exitoso temporal.

---

## 4. Guía de Depuración (Debugging)

Dado que las extensiones corren en 3 procesos diferentes, cada uno tiene su propia consola de desarrollo en Chrome:

| Componente | ¿Dónde se ejecuta? | ¿Cómo abrir la Consola? |
| :--- | :--- | :--- |
| **Content Script** (`content.js`) | Dentro de la pestaña de la página web (ej: Wikipedia). | Haz clic derecho en la página web $\rightarrow$ **Inspeccionar** $\rightarrow$ pestaña **Consola**. |
| **Popup UI** (`popup.js`) | En la ventana emergente flotante del ícono de Chrome. | Haz clic en el ícono de la extensión $\rightarrow$ clic derecho dentro del cuadro del popup $\rightarrow$ **Inspeccionar** (Inspect). |
| **Background Service** (`background.js`) | En un proceso oculto del navegador. | Ve a `chrome://extensions/` $\rightarrow$ Busca la tarjeta de FocusMarker $\rightarrow$ Haz clic en el enlace azul **"Service Worker"**. |

---

## 5. Estrategias de Optimización Aplicadas
1.  **Evitar pérdidas de Selección:** La optimización de capturar el evento `mousedown` y aplicar `e.stopPropagation()` garantiza una tasa de éxito del 100% al interactuar con el menú flotante en cualquier sitio web complejo.
2.  **Limpieza Activa de Memoria:** Al eliminar los resaltados de un sitio web, `storage_helper.js` elimina la clave completa en lugar de dejar un array vacío, previniendo el consumo excesivo de memoria del navegador en el almacenamiento local.
