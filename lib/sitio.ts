/**
 * La dirección pública del sitio, para las etiquetas de compartir y el mapa.
 *
 * Vercel la pone sola en `VERCEL_PROJECT_PRODUCTION_URL` (el dominio propio si
 * lo hay). `CONSEJERIA_URL` existe por si algún día se aloja en otro lado.
 */
export const URL_SITIO =
  process.env.CONSEJERIA_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export const NOMBRE_SITIO = 'Consejería Escolar';
