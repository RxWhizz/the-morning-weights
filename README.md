# The Morning Weights

**Edición de prueba · Test edition**
Ediciones públicas sin numeración oficial. Las páginas indican `noindex` y el mapa del sitio queda vacío.
These public test editions have no official issue numbers. Pages carry `noindex` and the sitemap is empty.

A short daily paper on AI models, open models, markets and science, in English and Spanish. Written by AI from original sources. / Periódico breve sobre modelos de IA, IA abierta, mercados y ciencia, en español y en inglés. Lo escribe una IA a partir de fuentes originales.

https://rxwhizz.github.io/the-morning-weights/

```bash
npm ci
npm run check
npm run build
node scripts/vista.mjs dist   # http://localhost:4333/the-morning-weights/
```

- **Ediciones:** `data/ediciones/AAAA-MM-DD.json`, una por día. El formato está en `src/lib/validar.ts`; la generación se detiene si una edición no lo cumple. Los textos son texto plano.
- **Direcciones:** `/es/<fecha>/<slug>/` y `/en/<fecha>/<slug>/`. No cambies el `slug` de una nota publicada ni borres su edición: se romperían los enlaces.
- **Relacionadas:** campo opcional de cada nota, `"relacionadas": [{"edicion": "AAAA-MM-DD", "id": "<id de nota>"}]`, hasta tres y siempre de ediciones anteriores. Si la web no tiene esa edición, se omite; si la tiene y falta la nota, la generación se detiene.
- **Ciencia e investigación:** una nota con `paper` va en «Descubrimientos»; con `"paper": null` y `fuentes`, va con las noticias.
- **Imagen al compartir:** `public/compartir.png`, hecha con `scripts/compartir.html`, que lleva la orden para rehacerla.
- **Buscadores:** `data/sitio.json`. Con `"vivo": false`, todas las páginas llevan `noindex` y el mapa del sitio sale vacío.
- **Ensayos:** `NEURON_DATOS=<carpeta> NEURON_SALIDA=<carpeta> npm run build`. La carpeta de datos lleva `sitio.json` y `ediciones/`.
- **Idioma de entrada:** `src/lib/pais.ts`. Solo redirige la página `/`.
- **Diseño:** `src/styles/tokens.css`. `scripts/finish.mjs` rechaza sombras, bordes redondeados, cuadrículas, scripts incrustados, enlaces sin la base y notas sin sus dos versiones.
- **Cinta:** TradingView. Su nombre tiene que verse, y sus condiciones no permiten el uso comercial sin acuerdo.
