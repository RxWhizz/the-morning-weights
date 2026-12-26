// Vista previa como en GitHub Pages: con la dirección base y 404.html. Uso: node scripts/vista.mjs [carpeta] [puerto] [dirección]
// La dirección es 127.0.0.1: solo este equipo. Con la de la red local, también los demás de la casa.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const raiz = resolve(process.argv[2] ?? 'dist');
const puerto = Number(process.argv[3] ?? 4333);
const direccion = process.argv[4] ?? '127.0.0.1';
const base = '/the-morning-weights/';
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.woff2': 'font/woff2' };

createServer((peticion, respuesta) => {
  let ruta;
  try { ruta = decodeURIComponent(new URL(peticion.url, 'http://localhost').pathname); } catch { return respuesta.writeHead(400).end(); }
  if (!['GET', 'HEAD'].includes(peticion.method)) return respuesta.writeHead(405).end();
  if (ruta === '/') return respuesta.writeHead(302, { Location: base }).end();
  let archivo = ruta.startsWith(base) ? join(raiz, normalize(`/${ruta.slice(base.length)}`)) : '';
  if (archivo && existsSync(archivo) && statSync(archivo).isDirectory()) archivo = join(archivo, 'index.html');
  const existe = archivo && existsSync(archivo);
  if (!existe) archivo = join(raiz, '404.html');
  respuesta.writeHead(existe ? 200 : 404, { 'Content-Type': tipos[extname(archivo)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  // mientras se rehace la web, un archivo puede faltar un momento
  createReadStream(archivo).on('error', () => respuesta.destroy()).pipe(respuesta);
}).listen(puerto, direccion, () => console.log(`http://${direccion}:${puerto}${base}`));
