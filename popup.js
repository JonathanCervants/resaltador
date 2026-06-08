/**
 * FocusMarker - Popup Logic
 * 
 * Gestiona la interfaz del popup, lee de la base de datos para la URL activa,
 * permite borrar notas y copiarlas en formato Markdown.
 */

let currentUrl = "";
let currentTabId = null;

// Inicializar popup
document.addEventListener("DOMContentLoaded", () => {
  // Obtener la pestaña activa
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs || tabs.length === 0) return;
    
    const activeTab = tabs[0];
    currentUrl = activeTab.url;
    currentTabId = activeTab.id;

    // Mostrar el dominio en la cabecera
    const domainText = document.getElementById("current-domain");
    try {
      const parsedUrl = new URL(currentUrl);
      domainText.textContent = parsedUrl.hostname;
    } catch (e) {
      domainText.textContent = currentUrl;
    }

    // Cargar y mostrar los resaltados
    renderHighlightsList();
  });

  // Configurar botones de acción
  document.getElementById("btn-copy").addEventListener("click", copyToClipboardMarkdown);
  document.getElementById("btn-clear").addEventListener("click", clearAllSiteHighlights);
});

/**
 * Carga los datos de storage_helper y dibuja la lista
 */
async function renderHighlightsList() {
  const container = document.getElementById("highlights-container");
  const emptyState = document.getElementById("empty-state");

  // Limpiar elementos dinámicos previos (pero mantener empty-state en el DOM)
  const items = container.querySelectorAll(".highlight-item");
  items.forEach(item => item.remove());

  // Obtener resaltados de la base de datos local
  const highlights = await getHighlightsForUrl(currentUrl);

  if (!highlights || highlights.length === 0) {
    emptyState.style.display = "block";
    document.getElementById("btn-copy").disabled = true;
    document.getElementById("btn-clear").disabled = true;
    return;
  }

  // Ocultar estado vacío y habilitar botones
  emptyState.style.display = "none";
  document.getElementById("btn-copy").disabled = false;
  document.getElementById("btn-clear").disabled = false;

  // Renderizar cada nota
  highlights.forEach(hl => {
    const item = document.createElement("div");
    item.className = "highlight-item";
    
    // Punto de color
    const dot = document.createElement("span");
    dot.className = `color-dot color-dot-${hl.color}`;
    item.appendChild(dot);

    // Fragmento de texto
    const textSpan = document.createElement("span");
    textSpan.className = "highlight-text";
    textSpan.textContent = hl.text;
    item.appendChild(textSpan);

    // Botón borrar individual
    const delBtn = document.createElement("button");
    delBtn.className = "btn-delete-item";
    delBtn.title = "Eliminar este resaltado";
    delBtn.innerHTML = `
      <svg viewBox="0 0 448 512">
        <path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.2 0 46.2-19.7 47.9-45L416 128z"/>
      </svg>
    `;
    delBtn.addEventListener("click", () => deleteIndividualHighlight(hl.id));
    item.appendChild(delBtn);

    container.appendChild(item);
  });
}

/**
 * Borra una nota específica por su ID
 */
async function deleteIndividualHighlight(highlightId) {
  // Eliminar de la base de datos
  await deleteHighlight(currentUrl, highlightId);
  
  // Enviar mensaje al content.js para remover el resaltado en vivo en la pestaña
  try {
    chrome.tabs.sendMessage(currentTabId, { action: "refresh_dom" });
  } catch (e) {
    console.log("No se pudo enviar mensaje de refresco al content script:", e);
  }

  // Volver a renderizar la lista
  renderHighlightsList();
}

/**
 * Borra todos los resaltados del sitio actual
 */
async function clearAllSiteHighlights() {
  if (confirm("¿Seguro que deseas eliminar todos los resaltados de esta página?")) {
    await clearHighlightsForUrl(currentUrl);
    
    // Notificar al content script para limpiar el DOM de la pestaña
    try {
      chrome.tabs.sendMessage(currentTabId, { action: "refresh_dom" });
    } catch (e) {
      console.log("No se pudo notificar limpieza al content script:", e);
    }
    
    renderHighlightsList();
  }
}

/**
 * Copia los resaltados actuales compilados en formato Markdown
 */
async function copyToClipboardMarkdown() {
  const highlights = await getHighlightsForUrl(currentUrl);
  if (!highlights || highlights.length === 0) return;

  const btnCopy = document.getElementById("btn-copy");
  
  // Obtener título o dominio para documentar en el Markdown
  let markdownText = `# Notas de Lectura: ${currentUrl}\n\n`;
  
  highlights.forEach(hl => {
    // Clasificar notas en base a colores
    const colorEmoji = {
      "yellow": "🟡",
      "green": "🟢",
      "cyan": "🔵",
      "pink": "🌸"
    };
    const emoji = colorEmoji[hl.color] || "📌";
    markdownText += `* ${emoji} *"${hl.text}"*\n`;
  });

  // Copiar al portapapeles usando la API moderna de navegadores
  navigator.clipboard.writeText(markdownText).then(() => {
    // Feedback visual temporal
    const originalText = btnCopy.innerHTML;
    btnCopy.innerHTML = "¡Copiado! ✓";
    btnCopy.style.backgroundColor = "#34C759"; // Verde éxito iOS
    
    setTimeout(() => {
      btnCopy.innerHTML = originalText;
      btnCopy.style.backgroundColor = ""; // Restaurar estilo CSS original
    }, 1500);
  }).catch(err => {
    console.error("Error al copiar al portapapeles:", err);
  });
}
