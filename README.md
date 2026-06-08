# FocusMarker: Extensión de Chrome para Resaltado de Texto y Lectura Activa

FocusMarker es una extensión de Google Chrome basada en Manifest V3 diseñada con un estilo de interfaz **iOS Light Glassmorphism** (minimalista y translúcido). Su propósito es fomentar la productividad y el hábito de la lectura activa, permitiendo al usuario resaltar fragmentos de texto clave en cualquier sitio web, guardarlos localmente y exportarlos consolidados en formato Markdown.

---

## 📋 Características Principales

*   **Menú Flotante Inteligente:** Aparece de forma no intrusiva sobre el texto seleccionado con 4 marcadores de color pastel (Amarillo, Verde, Cian y Rosa) y un botón de eliminación.
*   **Persistencia Local:** Los textos resaltados se guardan en la memoria local del navegador asociados a la URL correspondiente y se vuelven a aplicar automáticamente cada vez que visitas o recargas el sitio.
*   **Estilo iOS Light Glassmorphism:** Interfaz del popup limpia y estética, con efectos de desenfoque de fondo (`backdrop-filter`) y bordes ultrafinos de 0.5px.
*   **Exportación Rápida:** Permite copiar todas las notas recopiladas de la página en formato Markdown con un solo clic para pegarlas en Notion, Obsidian o Word.
*   **Sincronización en Vivo:** Al borrar notas en el popup de la barra de Chrome, la página web elimina el resaltado visual instantáneamente sin recargar la pestaña.

---

## 🛠️ Guía Paso a Paso para Instalar la Extensión

Para que cualquier persona pueda replicar y probar este proyecto en su navegador local, siga estos pasos:

1.  **Descargar el Código:**
    Asegúrese de tener todos los archivos en una carpeta local (ej: `C:\FocusMarker`). La estructura debe ser la siguiente:
    ```text
    FocusMarker/
    ├── docs/                  # Carpeta de documentación técnica
    ├── README.md              # Este archivo de documentación
    ├── manifest.json          # Archivo de configuración de la extensión
    ├── storage_helper.js      # Base de datos CRUD local
    ├── content.js             # Lógica del resaltador inyectada en la web
    ├── content.css            # Estilos del menú flotante y marcas
    ├── popup.html             # Interfaz visual del popup
    ├── popup.css              # Estilos del popup
    ├── popup.js               # Lógica del popup
    └── icon.png               # Icono de la extensión
    ```

2.  **Abrir la Página de Extensiones en Chrome:**
    Escriba `chrome://extensions/` en la barra de direcciones de Google Chrome.

3.  **Activar el Modo de Desarrollador:**
    Active el interruptor en la esquina superior derecha que dice **"Modo de desarrollador"** (Developer Mode).

4.  **Cargar la Extensión:**
    Haga clic en el botón **"Cargar descomprimida"** (Load unpacked) que aparecerá en la parte superior izquierda. Seleccione la carpeta raíz del proyecto y haga clic en **Seleccionar carpeta**.

5.  **Fijar la Extensión (Opcional pero Recomendado):**
    Haga clic en el ícono de rompecabezas 🧩 en la barra de herramientas de Chrome y presione el ícono del pin de seguridad 📌 al lado de **FocusMarker** para tener un acceso rápido.

---

## 📖 Guía de Uso del Flujo

1.  **Cargar una Página Web:**
    Abra cualquier sitio web público (por ejemplo, [Wikipedia: Productividad](https://es.wikipedia.org/wiki/Productividad)). 
    *(Nota: Si ya tenías la pestaña abierta antes de instalar la extensión, presiona **F5** para actualizarla).*
2.  **Resaltar Texto:**
    Seleccione cualquier frase arrastrando el cursor del mouse. Verá aparecer una pequeña barra flotante justo arriba. Haga clic en uno de los 4 colores para marcar el texto.
3.  **Visualizar en el Popup:**
    Haga clic en el ícono de la extensión en la esquina superior derecha del navegador. Se abrirá un panel que mostrará todos los textos que has guardado en esa página.
4.  **Copiar tus Notas:**
    En el popup, haga clic en **"Copiar Notas"**. Todos los fragmentos se guardarán en tu portapapeles con formato Markdown enriquecido con emojis de color, listos para pegar en tus apuntes.
5.  **Eliminar Anotaciones:**
    *   *Desde la página:* Selecciona un texto resaltado y presiona el ícono de la papelera en el menú flotante.
    *   *Desde el popup:* Presione la papelera al lado de cada nota individual para borrarla, o haga clic en el botón de papelera del pie de página para limpiar todo el sitio web. El texto de la página se desmarcará en vivo automáticamente.

---

## 🧩 Flujo Lógico y Arquitectura (Cómo funciona el código)

La extensión se divide en contextos aislados de ejecución que interactúan de acuerdo al siguiente flujo:

```mermaid
flowchart TD
    %% Subproceso de Selección y Creación
    subgraph Proceso de Guardado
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
    subgraph Proceso de Restauración
        L[Usuario recarga la página o entra de nuevo] --> M(DOMContentLoaded / load en content.js)
        M --> N[Consultar base de datos para la URL actual]
        N --> O{¿Hay notas guardadas?}
        O -->|No| P[Fin]
        O -->|Sí| Q[Para cada nota: Buscar elemento padre en el DOM via CSS Selector]
        Q --> R[Usar TreeWalker para encontrar nodos de texto coincidentes]
        R --> S[Dividir nodo de texto y envolver en mark con el color correspondiente]
    end
```

### Explicación de los Módulos de Código:

1.  **`manifest.json` (El Manifiesto):**
    Declara las configuraciones, scripts de contenido (`content.js` y `content.css`) a inyectar en todas las pestañas web, y los permisos necesarios (`storage` para guardar los datos localmente y `activeTab` para comunicarse con la pestaña del navegador activa de forma segura).
2.  **`storage_helper.js` (La Base de Datos):**
    Utiliza el motor de almacenamiento nativo de Chrome (`chrome.storage.local`) para guardar los resaltados organizados bajo la URL normalizada del sitio. Ofrece funciones asíncronas para leer, guardar y eliminar registros.
3.  **`content.js` / `content.css` (El Resaltador Web):**
    Detecta la interacción del usuario en la página. Al seleccionar, calcula las coordenadas y posiciona el menú flotante. Para pintar el texto sin corromper el diseño web, divide los nodos de texto en el DOM mediante `.splitText()` y los envuelve en una etiqueta `<mark class="focusmarker-hl-color">` con prioridad `!important`.
4.  **`popup.html` / `popup.css` / `popup.js` (La Ventana Emergente):**
    Es el post-it de notas de la barra de herramientas de Chrome. Consulta los datos de la pestaña activa en la base de datos local al abrirse y los renderiza usando la estética iOS Light Glassmorphic (vidrio esmerilado translúcido mediante `backdrop-filter: blur(20px)` y sombras orgánicas suaves).

---

## 🐞 Guía de Depuración (Para Desarrolladores)

Si desea revisar si el código genera errores o registrar comportamientos, Google Chrome separa las consolas de depuración para cada componente:

*   **Depurar el Resaltador de Páginas (`content.js`):**
    Haz clic derecho en la página web donde realizas las pruebas $\rightarrow$ **Inspeccionar** $\rightarrow$ Ve a la pestaña **Consola**. Filtra escribiendo `FocusMarker` en la barra de búsqueda para ver las auditorías en vivo de la extensión.
*   **Depurar la Ventana Emergente (`popup.js`):**
    Haz clic en el ícono de la extensión para abrir el popup $\rightarrow$ Haz clic derecho dentro del popup y selecciona **Inspeccionar**. Se abrirá una ventana exclusiva de herramientas de desarrollador para la interfaz del popup.
*   **Depurar el Segundo Plano (`background.js`):**
    Ve a `chrome://extensions/` y haz clic en el enlace azul **"Service Worker"** dentro de la tarjeta de FocusMarker.
