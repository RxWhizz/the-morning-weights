import { defineConfig, fontProviders } from 'astro/config';

const file = (pkg, name) => [`./node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-${name}.woff2`];
const family = (name, cssVariable, pkg, cuts, fallbacks) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks,
  options: {
    variants: cuts.map(([cut, weight, style]) => ({ src: file(pkg, `${cut}-${style}`), weight, style, display: 'swap' })),
  },
});

export default defineConfig({
  site: 'https://rxwhizz.github.io',
  base: '/the-morning-weights',
  trailingSlash: 'always',
  outDir: process.env.NEURON_SALIDA ?? './dist',
  // Las tipografías se sirven desde la propia web y traen una reserva con las mismas medidas.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Manufacturing Consent',
      cssVariable: '--fuente-cabecera',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource/manufacturing-consent/files/manufacturing-consent-latin-400-normal.woff2'],
            weight: 400, style: 'normal', display: 'swap',
          },
        ],
      },
    },
    family('Newsreader', '--fuente-titular', 'newsreader', [['opsz', '200 800', 'normal'], ['wght', '200 800', 'italic']], ['Georgia', 'serif']),
    family('Source Serif 4', '--fuente-texto', 'source-serif-4', [['wght', '200 900', 'normal'], ['wght', '200 900', 'italic']], ['Georgia', 'serif']),
    family('Inter', '--fuente-ui', 'inter', [['wght', '100 900', 'normal']], ['Arial', 'sans-serif']),
    family('JetBrains Mono', '--fuente-cifras', 'jetbrains-mono', [['wght', '100 800', 'normal']], ['Courier New', 'monospace']),
  ],
  // Los scripts van en archivos propios: la política de contenido no admite código incrustado.
  vite: { build: { assetsInlineLimit: 0 } },
});
