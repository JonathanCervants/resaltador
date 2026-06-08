/**
 * FocusMarker - Background Service Worker
 * 
 * Script que se ejecuta en segundo plano para manejar eventos de la extensión.
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("FocusMarker instalado correctamente en modo iOS Light Glassmorphic.");
});
