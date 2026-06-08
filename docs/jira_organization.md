# Guía de Organización en Jira: FocusMarker

Esta guía detalla cómo estructurar y automatizar tu tablero de Jira para el desarrollo de **FocusMarker** en equipo, y proporciona una plantilla CSV para crear todo el backlog en segundos.

---

## 1. Estructura del Backlog (Epics y Stories)

Recomendamos estructurar el trabajo bajo la siguiente jerarquía para mantener la claridad entre desarrolladores y diseñadores:

*   **Épica:** `FocusMarker: Extensión de Lectura Activa`
    *   **User Story 1 (US-1):** Como usuario, quiero seleccionar texto en cualquier web y resaltarlo con colores pastel para poder hacer lectura activa sin salir de la página.
    *   **User Story 2 (US-2):** Como usuario, quiero que mis textos resaltados persistan al recargar la página para no perder mi trabajo.
    *   **User Story 3 (US-3):** Como usuario, quiero un panel flotante (Popup) de estilo iOS Glassmorphic donde pueda ver mis notas del sitio actual y exportarlas en formato Markdown para agilizar mis apuntes.

---

## 2. Automatizaciones para Agilizar el Trabajo en Jira

Para evitar tareas manuales repetitivas en el equipo, configura estas reglas en **Jira Project Settings > Automation**:

1.  **Sincronización con GitHub/GitLab:**
    *   *Regla:* Cuando se cree un Pull Request con el código del ticket en la rama (ej: `feature/US-2`), cambia automáticamente el estado del ticket en Jira a **"In Review"**.
    *   *Regla:* Cuando el Pull Request se mezcle (Merge) a `main`, cambia el ticket a **"Done"**.
2.  **Transición Automática del Padre:**
    *   *Regla:* Cuando cualquier subtarea cambie a "In Progress", cambia automáticamente el estado de la User Story padre a **"In Progress"**.
3.  **Asignación de QA/Revisores:**
    *   *Regla:* Al mover un ticket a "In Review", borra el asignado actual y asígnalo automáticamente al Líder Técnico o QA asignado para revisión.

---

## 3. Plantilla CSV para Importación Rápida

Para crear todos tus tickets en Jira en un solo clic:
1. Copia el contenido del cuadro inferior.
2. Guárdalo como un archivo llamado `jira_backlog.csv` en tu computadora.
3. Ve a **Jira > Filters > Import Issues from CSV** y súbelo.

```csv
Summary,Issue Type,Description,Priority,Status
"FocusMarker: Extensión de Lectura Activa","Epic","Épica paraguas para el desarrollo del MVP de FocusMarker.","High","To Do"
"US-1: Menú Flotante de Resaltado (UI)","Story","Como usuario, quiero seleccionar texto en una web y ver una paleta flotante tipo iOS para resaltar en colores pastel. Criterios de Aceptación: 1. Debe aparecer al seleccionar texto. 2. 4 colores pastel + borrar. 3. Estilo iOS Glassmorphism.","High","To Do"
"US-2: Persistencia de Resaltados (Storage)","Story","Como usuario, quiero que mis anotaciones se guarden localmente y se vuelvan a pintar al actualizar la página. Criterios de Aceptación: 1. Guardar en chrome.storage.local por URL. 2. Volver a pintar al cargar la página.","High","To Do"
"US-3: Ventana de Resumen y Exportación (Popup)","Story","Como usuario, quiero ver un resumen de mis resaltados de la página activa en una ventana emergente y copiarlos en Markdown. Criterios de Aceptación: 1. Mostrar lista de resaltados actuales. 2. Botón Copiar a Markdown. 3. Botón Borrar Todo.","Medium","To Do"
"Crear estructura Manifest V3 y archivos base","Task","Configurar el archivo manifest.json y las rutas base del proyecto.","Medium","To Do"
"Pruebas de regresión y empaquetado (.zip)","Task","Validar el funcionamiento general de la extensión en diferentes páginas y generar el archivo zip para distribución.","Low","To Do"
```
