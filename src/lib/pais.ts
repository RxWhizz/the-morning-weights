import type { Idioma } from './validar';

/** Zonas horarias de España y de los países hispanos de América, con los nombres antiguos que aún usan algunos sistemas. */
const HISPANAS = new Set([
  'Europe/Madrid', 'Africa/Ceuta', 'Atlantic/Canary',
  ...`Mexico_City Cancun Merida Monterrey Matamoros Chihuahua Ciudad_Juarez Ojinaga Mazatlan Bahia_Banderas Hermosillo
    Tijuana Ensenada Santa_Isabel Guatemala El_Salvador Tegucigalpa Managua Costa_Rica Panama Havana Santo_Domingo
    Puerto_Rico Bogota Caracas Guayaquil Lima La_Paz Santiago Punta_Arenas Coyhaique Asuncion Montevideo
    Buenos_Aires Catamarca Cordoba Jujuy Mendoza Rosario`.split(/\s+/).map((ciudad) => `America/${ciudad}`),
  'Pacific/Galapagos', 'Pacific/Easter', 'Cuba', 'Chile/Continental', 'Chile/EasterIsland',
  'Mexico/General', 'Mexico/BajaNorte', 'Mexico/BajaSur',
]);

export const idiomaDe = (zona: string | undefined): Idioma =>
  zona && (HISPANAS.has(zona) || zona.startsWith('America/Argentina/')) ? 'es' : 'en';
