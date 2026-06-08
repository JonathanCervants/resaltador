/**
 * FocusMarker - Content Script
 * 
 * Gestiona la selección de texto, muestra el menú flotante iOS Light Glassmorphic,
 * aplica el color de resaltado y persiste los datos.
 */

let floatingMenu = null;
let currentSelectionRange = null;

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  restorePageHighlights();
});

// En caso de páginas SPA o carga dinámica, también ejecutamos la restauración al cargar la ventana
window.addEventListener("load", () => {
  restorePageHighlights();
});

// Escuchar evento mouseup para detectar cuando el usuario termina de seleccionar texto
document.addEventListener("mouseup", handleMouseUp);

// Ocultar menú si hace clic fuera de la selección o menú
document.addEventListener("mousedown", (e) => {
  if (floatingMenu && !floatingMenu.contains(e.target)) {
    // Pequeño delay para permitir clics en los botones del menú antes de removerlo
    setTimeout(removeMenu, 100);
  }
});

/**
 * Manejador del evento mouseup
 */
function handleMouseUp(e) {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  // Si no hay texto seleccionado, ocultar menú
  if (!selectedText) {
    return;
  }

  // Capturar el rango de selección
  currentSelectionRange = selection.getRangeAt(0).cloneRange();

  // Crear o actualizar el menú flotante
  createFloatingMenu(e, currentSelectionRange);
}

/**
 * Crea e inserta el menú flotante en el DOM
 */
function createFloatingMenu(event, range) {
  // Eliminar menú previo si existe
  removeMenu();

  floatingMenu = document.createElement("div");
  floatingMenu.className = "focusmarker-menu";

  // Botones de colores
  const colors = ["yellow", "green", "cyan", "pink"];
  colors.forEach(color => {
    const btn = document.createElement("button");
    btn.className = `focusmarker-btn focusmarker-btn-${color}`;
    btn.title = `Resaltar con ${color}`;
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      applyHighlight(color);
    });
    floatingMenu.appendChild(btn);
  });

  // Divisor
  const divider = document.createElement("div");
  divider.className = "focusmarker-divider";
  floatingMenu.appendChild(divider);

  // Botón de eliminar resaltado en la zona seleccionada
  const delBtn = document.createElement("button");
  delBtn.className = "focusmarker-btn-delete";
  delBtn.title = "Eliminar resaltado";
  delBtn.innerHTML = `
    <svg viewBox="0 0 448 512">
      <path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.2 0 46.2-19.7 47.9-45L416 128z"/>
    </svg>
  `;
  delBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    removeHighlightInSelection();
  });

  floatingMenu.appendChild(delBtn);

  document.body.appendChild(floatingMenu);

  // Posicionar menú justo arriba de la selección
  const rect = range.getBoundingClientRect();
  const menuRect = floatingMenu.getBoundingClientRect();
  
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

  // Centrar horizontalmente sobre la selección
  const left = rect.left + scrollLeft + (rect.width / 2) - (menuRect.width / 2);
  // Colocar 10px arriba del texto seleccionado
  const top = rect.top + scrollTop - menuRect.height - 10;

  floatingMenu.style.left = `${Math.max(10, left)}px`;
  floatingMenu.style.top = `${Math.max(10, top)}px`;
}

/**
 * Elimina el menú flotante del DOM
 */
function removeMenu() {
  if (floatingMenu) {
    floatingMenu.remove();
    floatingMenu = null;
  }
}

/**
 * Aplica el resaltado en pantalla y guarda en la base de datos
 */
async function applyHighlight(color) {
  try {
    if (!currentSelectionRange) {
      console.warn("FocusMarker: No hay un rango de selección activo.");
      return;
    }

    const text = currentSelectionRange.toString();
    const selector = getUniqueSelector(currentSelectionRange.commonAncestorContainer);

    console.log("FocusMarker: Intentando resaltar texto:", text, "Color:", color);

    // Pintar visualmente
    wrapRange(currentSelectionRange, color);

    // Guardar en chrome.storage
    await saveHighlight(window.location.href, {
      text: text,
      color: color,
      selector: selector
    });

    console.log("FocusMarker: Resaltado guardado con éxito.");

    // Limpiar selección de usuario en pantalla
    window.getSelection().removeAllRanges();
    removeMenu();
  } catch (error) {
    console.error("FocusMarker: Error crítico en applyHighlight:", error);
  }
}

/**
 * Enuelve nodos de texto del Rango seleccionado
 */
function wrapRange(range, color) {
  try {
    const startContainer = range.startContainer;
    const endContainer = range.endContainer;

    // Caso 1: Todo el texto está en un único nodo
    if (startContainer === endContainer && startContainer.nodeType === Node.TEXT_NODE) {
      const textNode = startContainer;
      const middle = textNode.splitText(range.startOffset);
      middle.splitText(range.endOffset - range.startOffset);

      const mark = document.createElement("mark");
      mark.className = `focusmarker-hl focusmarker-hl-${color}`;
      middle.parentNode.insertBefore(mark, middle);
      mark.appendChild(middle);
      return;
    }

    // Caso 2: Selección multilineal o multielemento (obtener todos los nodos de texto intermedios)
    const textNodes = [];
    const walker = document.createTreeWalker(
      range.commonAncestorContainer,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          if (range.intersectsNode(node)) {
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_REJECT;
        }
      }
    );

    let currentNode = walker.nextNode();
    while (currentNode) {
      textNodes.push(currentNode);
      currentNode = walker.nextNode();
    }

    textNodes.forEach(node => {
      let start = 0;
      let end = node.textContent.length;

      if (node === startContainer) {
        start = range.startOffset;
      }
      if (node === endContainer) {
        end = range.endOffset;
      }

      // Dividir y envolver
      const middle = node.splitText(start);
      middle.splitText(end - start);

      const mark = document.createElement("mark");
      mark.className = `focusmarker-hl focusmarker-hl-${color}`;
      middle.parentNode.insertBefore(mark, middle);
      mark.appendChild(middle);
    });
  } catch (err) {
    console.error("FocusMarker: Error al envolver el rango en el DOM:", err);
    throw err; // Re-lanzar para que applyHighlight lo capture
  }
}

/**
 * Remueve el formato de resaltado en la zona seleccionada
 */
async function removeHighlightInSelection() {
  if (!currentSelectionRange) return;

  const textToClear = currentSelectionRange.toString().trim();
  
  // Buscar marcas del DOM seleccionadas
  const container = currentSelectionRange.commonAncestorContainer;
  const parentNode = container.nodeType === Node.TEXT_NODE ? container.parentNode : container;
  const marks = parentNode.querySelectorAll ? parentNode.querySelectorAll("mark.focusmarker-hl") : [];

  marks.forEach(mark => {
    if (currentSelectionRange.intersectsNode(mark)) {
      // Reemplazar la marca por su contenido de texto nativo
      const parent = mark.parentNode;
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      mark.remove();
    }
  });

  // Actualizar base de datos de la extensión
  const url = window.location.href;
  const saved = await getHighlightsForUrl(url);

  // Filtrar fuera cualquier resaltado guardado cuyo texto coincida exactamente
  // (En un sistema de producción avanzado se verificaría el selector, aquí limpiamos por coincidencia de fragmento)
  for (const hl of saved) {
    if (textToClear.includes(hl.text) || hl.text.includes(textToClear)) {
      await deleteHighlight(url, hl.id);
    }
  }

  window.getSelection().removeAllRanges();
  removeMenu();
}

/**
 * Restaura los resaltados guardados en la base de datos local al cargar la página
 */
async function restorePageHighlights() {
  const url = window.location.href;
  const highlights = await getHighlightsForUrl(url);

  if (!highlights || highlights.length === 0) return;

  highlights.forEach(hl => {
    try {
      let root = document.body;
      if (hl.selector) {
        root = document.querySelector(hl.selector) || document.body;
      }
      
      highlightTextInElement(root, hl.text, hl.color);
    } catch (e) {
      console.warn("No se pudo restaurar el resaltado:", hl.text, e);
    }
  });
}

/**
 * Busca un fragmento de texto en un elemento y lo envuelve en la clase del marcador
 */
function highlightTextInElement(element, text, color) {
  if (!text || text.trim().length === 0) return;

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
  let textNode;
  const nodesToProcess = [];

  while (textNode = walker.nextNode()) {
    if (textNode.textContent.includes(text)) {
      nodesToProcess.push(textNode);
    }
  }

  nodesToProcess.forEach(node => {
    const index = node.textContent.indexOf(text);
    if (index >= 0) {
      const middle = node.splitText(index);
      middle.splitText(text.length);

      const mark = document.createElement("mark");
      mark.className = `focusmarker-hl focusmarker-hl-${color}`;
      middle.parentNode.insertBefore(mark, middle);
      mark.appendChild(middle);
    }
  });
}

/**
 * Genera un selector CSS único para un elemento para facilitar su relocalización
 */
function getUniqueSelector(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    node = node.parentNode;
  }
  if (!node || node.nodeType !== Node.ELEMENT_NODE) {
    return "body";
  }
  
  const path = [];
  while (node && node.nodeType === Node.ELEMENT_NODE) {
    let selector = node.nodeName.toLowerCase();
    if (node.id) {
      selector += '#' + node.id;
      path.unshift(selector);
      break; // El ID ya nos da unicidad
    } else {
      let sibling = node;
      let nth = 1;
      while (sibling = sibling.previousElementSibling) {
        if (sibling.nodeName.toLowerCase() === selector) {
          nth++;
        }
      }
      if (nth > 1) {
        selector += `:nth-of-type(${nth})`;
      }
    }
    path.unshift(selector);
    node = node.parentNode;
  }
  return path.join(" > ");
}

// Escuchar mensajes desde el popup.js para actualizar en vivo el DOM sin recargar la página
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "refresh_dom") {
    const marks = document.querySelectorAll("mark.focusmarker-hl");
    marks.forEach(mark => {
      const parent = mark.parentNode;
      if (parent) {
        while (mark.firstChild) {
          parent.insertBefore(mark.firstChild, mark);
        }
        mark.remove();
      }
    });
    // Volver a consultar base de datos y pintar lo que queda
    restorePageHighlights();
    sendResponse({ status: "DOM actualizado" });
  }
  return true;
});

