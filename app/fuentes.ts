import localFont from 'next/font/local';

/**
 * Las dos fuentes del sitio. Verificadas glifo por glifo con
 * `node scripts/verificar-fuentes.mjs` — ambas cubren á é í ó ú ü ñ Ñ ¿ ¡
 * y las mayúsculas acentuadas.
 *
 * Los archivos vienen de los paquetes `@fontsource-variable/*` de npm (licencia
 * OFL-1.1) y se sirven desde nuestro propio dominio. Ninguna petición sale
 * hacia Google: ni cuando alguien visita el sitio, ni al construirlo. Antes
 * `next/font/google` las bajaba en cada build, y un build sin acceso a
 * fonts.googleapis.com fallaba entero.
 *
 * Solo el recorte `latin`: ahí viven todas las tildes, la ñ y los signos de
 * apertura del español (U+00A0–U+00FF). `latin-ext` es para otros idiomas.
 *
 * Las rutas van escritas enteras porque `next/font` las lee en el build, sin
 * ejecutar el código: no admite una constante ni una plantilla.
 */

/** Titulares.
 *
 *  Antes era Fraunces con el eje WONK a tope: precioso y demasiado vistoso
 *  para una oficina de consejería escolar. Source Serif 4 es de la misma
 *  superfamilia que el cuerpo (Source Sans 3), así que las dos comparten
 *  proporciones y ritmo, y aguanta pesos altos sin volverse decorativa:
 *  contundente en vez de estilizada. */
export const fuenteTitulo = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2',
      style: 'normal',
      weight: '200 900',
    },
    {
      path: '../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-italic.woff2',
      style: 'italic',
      weight: '200 900',
    },
  ],
  variable: '--fuente-titulo',
  display: 'swap',
});

/** Texto corrido. Aguanta bien los tamaños pequeños en pantallas baratas,
 *  que es donde va a leerse la mayor parte de este sitio. */
export const fuenteCuerpo = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
      style: 'normal',
      weight: '200 900',
    },
    {
      path: '../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-italic.woff2',
      style: 'italic',
      weight: '200 900',
    },
  ],
  variable: '--fuente-cuerpo',
  display: 'swap',
});

/**
 * Fuentes decorativas — SOLO para las plantillas de anuncios.
 *
 * `preload: false` a propósito: solo aparecen en algunos anuncios, así que
 * precargarlas en todas las páginas gastaría datos de gente que nunca las va
 * a ver. Se descargan cuando hacen falta.
 *
 * Las tres pasan `npm run verificar:fuentes` — traen á é í ó ú ü ñ Ñ ¿ ¡ y
 * las mayúsculas acentuadas. En tipografías manuscritas eso no se da por
 * hecho: se diseñan en inglés y muchas no llevan ñ.
 */

/** Cabecera del periódico. */
export const fuentePeriodico = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2',
      style: 'normal',
      weight: '400 900',
    },
  ],
  variable: '--fuente-periodico',
  display: 'swap',
  preload: false,
});

/** La "notita" escrita a mano. */
export const fuenteManuscrita = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2',
      style: 'normal',
      weight: '400 700',
    },
  ],
  variable: '--fuente-manuscrita',
  display: 'swap',
  preload: false,
});

/** La tiza de la pizarra. */
export const fuenteTiza = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/shantell-sans/files/shantell-sans-latin-wght-normal.woff2',
      style: 'normal',
      weight: '300 800',
    },
  ],
  variable: '--fuente-tiza',
  display: 'swap',
  preload: false,
});

export const clasesDeFuente = [
  fuenteTitulo.variable,
  fuenteCuerpo.variable,
  fuentePeriodico.variable,
  fuenteManuscrita.variable,
  fuenteTiza.variable,
].join(' ');
