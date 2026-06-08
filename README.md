# FocusMarker: Extensión de Lectura Activa y Resaltado de Texto

FocusMarker es una extensión de Google Chrome (Manifest V3) diseñada con una estética **iOS Light Glassmorphism** que fomenta la productividad y los buenos hábitos de lectura. Permite resaltar fragmentos de texto clave en cualquier sitio web, guardar las anotaciones de manera persistente localmente y consolidarlas en un panel resumen para exportarlas rápidamente.

---

## 📂 Estructura del Repositorio y Documentación

Para mantener al equipo sincronizado mediante Git, toda la documentación del proyecto, decisiones de diseño y análisis técnicos se encuentran centralizados en este repositorio en la carpeta `docs/`:

*   **[Plan de Trabajo (Implementation Plan)](docs/implementation_plan.md):** Arquitectura simplificada y diagrama de flujo del funcionamiento de la extensión.
*   **[Estudio de Competidores y Ciencia de Hábitos](docs/productivity_apps_analysis.md):** Investigación científica sobre hábitos y análisis comparativo de Opal, Forest, Focusmate, etc.
*   **[Guía de Mockups Visuales](docs/visual_mockups.md):** Historial de evolución de diseño e imágenes del prototipo iOS Light Glassmorphic definitivo.
*   **[Guía Técnica de Código y Depuración](docs/code_review_guide.md):** Mapa de arquitectura, flujo de mensajería asíncrona entre scripts y cómo depurar en Chrome.
*   **[Tablero de Tareas de Sprint](docs/task.md):** Control de avance y Checklist de tareas del Sprint actual.
*   **[Plantilla de Backlog para Jira](focusmarker_jira_backlog.csv):** Plantilla CSV descargable para importar todo el backlog y automatizaciones a Jira en un solo clic.

---

## 🛠️ Cómo Instalar de Forma Local

1. Clona este repositorio o descarga la carpeta del proyecto.
2. Abre Google Chrome y navega a `chrome://extensions/`.
3. Activa el **Modo de desarrollador** (Developer Mode) en la esquina superior derecha.
4. Haz clic en **Cargar descomprimida** (Load unpacked) arriba a la izquierda.
5. Selecciona el directorio raíz de este repositorio.
6. ¡Listo! La extensión ya estará activa en tu navegador.
