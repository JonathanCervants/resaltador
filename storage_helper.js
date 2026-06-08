/**
 * FocusMarker - Storage Helper (Base de Datos de la Extensión)
 * 
 * Estructura de Datos en LocalStorage de Chrome:
 * {
 *   "focusmarker_highlights": {
 *     "https://es.wikipedia.org/wiki/Productividad": [
 *       {
 *         "id": "hl_1717834983000",
 *         "text": "La productividad es la relación entre la cantidad de productos obtenida...",
 *         "color": "cyan",
 *         "selector": "p:nth-of-type(3)",
 *         "startOffset": 10,
 *         "endOffset": 80,
 *         "createdAt": 1717834983000
 *       }
 *     ]
 *   }
 * }
 */

const STORAGE_KEY = "focusmarker_highlights";

/**
 * Obtiene todos los resaltados organizados por URL
 * @returns {Promise<Object>} Promesa con el objeto de resaltados de todas las URLs
 */
function getAllHighlights() {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      resolve(result[STORAGE_KEY] || {});
    });
  });
}

/**
 * Obtiene la lista de resaltados correspondientes a una URL específica
 * @param {string} url URL de la página web
 * @returns {Promise<Array>} Promesa con el array de resaltados de esa URL
 */
async function getHighlightsForUrl(url) {
  const normalizedUrl = normalizeUrl(url);
  const all = await getAllHighlights();
  return all[normalizedUrl] || [];
}

/**
 * Agrega un nuevo resaltado a una URL específica
 * @param {string} url URL de la página web
 * @param {Object} highlightData Datos del nuevo resaltado
 * @returns {Promise<Array>} Promesa con la lista actualizada de resaltados para esa URL
 */
async function saveHighlight(url, highlightData) {
  const normalizedUrl = normalizeUrl(url);
  const all = await getAllHighlights();
  
  if (!all[normalizedUrl]) {
    all[normalizedUrl] = [];
  }
  
  const newHighlight = {
    id: "hl_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
    text: highlightData.text,
    color: highlightData.color || "yellow",
    selector: highlightData.selector,
    startOffset: highlightData.startOffset,
    endOffset: highlightData.endOffset,
    createdAt: Date.now()
  };
  
  all[normalizedUrl].push(newHighlight);
  
  await new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: all }, () => resolve());
  });
  
  return all[normalizedUrl];
}

/**
 * Elimina un resaltado específico de una URL por su ID
 * @param {string} url URL de la página web
 * @param {string} highlightId ID del resaltado a eliminar
 * @returns {Promise<Array>} Promesa con la lista actualizada de resaltados para esa URL
 */
async function deleteHighlight(url, highlightId) {
  const normalizedUrl = normalizeUrl(url);
  const all = await getAllHighlights();
  
  if (all[normalizedUrl]) {
    all[normalizedUrl] = all[normalizedUrl].filter(hl => hl.id !== highlightId);
    
    // Limpiar clave de la URL si ya no tiene resaltados para ahorrar espacio
    if (all[normalizedUrl].length === 0) {
      delete all[normalizedUrl];
    }
    
    await new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: all }, () => resolve());
    });
  }
  
  return all[normalizedUrl] || [];
}

/**
 * Elimina todos los resaltados guardados de una URL específica
 * @param {string} url URL de la página web
 * @returns {Promise<boolean>} Promesa de confirmación
 */
async function clearHighlightsForUrl(url) {
  const normalizedUrl = normalizeUrl(url);
  const all = await getAllHighlights();
  
  if (all[normalizedUrl]) {
    delete all[normalizedUrl];
    await new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: all }, () => resolve());
    });
  }
  return true;
}

/**
 * Normaliza la URL para ignorar parámetros de tracking o hash y mantener consistencia
 * @param {string} url URL a normalizar
 * @returns {string} URL normalizada
 */
function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    // Retorna protocolo + host + pathname (ej: https://es.wikipedia.org/wiki/Productividad)
    return parsed.origin + parsed.pathname;
  } catch (e) {
    return url;
  }
}
