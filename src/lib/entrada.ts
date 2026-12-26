// Solo la página de entrada: lleva a la portada en el idioma elegido antes o, si no hay, en el del país.
import { idiomaDe } from './pais';
import './recordar';

let elegido: string | null = null;
try { elegido = localStorage.getItem('idioma'); } catch { /* almacenamiento bloqueado */ }
const idioma = elegido === 'es' || elegido === 'en' ? elegido : idiomaDe(Intl.DateTimeFormat().resolvedOptions().timeZone);
const destino = document.querySelector<HTMLAnchorElement>(`a[data-idioma="${idioma}"]`);
if (destino) location.replace(destino.href);
