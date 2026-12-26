// Guarda en este navegador el idioma que elige el lector, y solo cuando lo elige. No envía nada.
for (const enlace of document.querySelectorAll<HTMLAnchorElement>('a[data-idioma]'))
  enlace.addEventListener('click', () => {
    try { localStorage.setItem('idioma', enlace.dataset.idioma!); } catch { /* almacenamiento bloqueado: se sigue el enlace */ }
  });
