/**
 * Fechas en español de Puerto Rico.
 *
 * Se formatean SIEMPRE en el servidor y se pasan ya como texto a los
 * componentes. Si se formatearan en el cliente, la zona horaria del navegador
 * podría dar un día distinto al del servidor y React se quejaría de que el
 * HTML no coincide — un fallo molesto de encontrar porque solo aparece para
 * quien esté en la zona horaria equivocada a la hora equivocada.
 */

const ZONA = 'America/Puerto_Rico';

export function fechaLarga(iso: string): string {
  return new Intl.DateTimeFormat('es-PR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: ZONA,
  }).format(new Date(iso));
}

export function fechaCorta(iso: string): string {
  return new Intl.DateTimeFormat('es-PR', {
    day: 'numeric',
    month: 'short',
    timeZone: ZONA,
  }).format(new Date(iso));
}

export function mesYAno(iso: string): string {
  return new Intl.DateTimeFormat('es-PR', {
    month: 'long',
    year: 'numeric',
    timeZone: ZONA,
  }).format(new Date(iso));
}

/**
 * El día de un evento: «martes, 15 de septiembre».
 *
 * `fechaEvento` es solo un día («2026-09-15»), sin hora. JavaScript lo lee
 * como medianoche UTC, que en Puerto Rico es todavía la noche anterior: con
 * la zona de la isla, un evento del 15 se anunciaría para el 14. Por eso aquí
 * la zona es UTC y no `ZONA`.
 */
export function diaDeEvento(dia: string): string {
  return new Intl.DateTimeFormat('es-PR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(dia));
}

/** «septiembre de 2026» → «Septiembre de 2026». `capitalize` de CSS pondría
 *  mayúscula a cada palabra: «Septiembre De 2026». */
export function conMayuscula(texto: string): string {
  return texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1);
}

/** Qué día es en Puerto Rico en ese instante, como «2026-09-15». El servidor
 *  vive en UTC: desde las ocho de la noche, su «hoy» ya es mañana. */
export function diaEnPuertoRico(d: Date): string {
  // en-CA escribe las fechas como AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(d);
}
