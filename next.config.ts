import type { NextConfig } from 'next';

const enDesarrollo = process.env.NODE_ENV === 'development';

/**
 * Qué puede cargar el sitio, y nada más.
 *
 * `'unsafe-inline'` en los scripts es la parte floja, y está a sabiendas: la
 * alternativa (un `nonce` por visita) obliga a generar cada página en cada
 * petición, y las guías dejarían de ser archivos estáticos que abren en un
 * teléfono con mala señal. Lo que sí cierra: scripts, formularios y marcos
 * hacia cualquier otro servidor. Contra el HTML con trampa está lib/sanear.ts.
 */
const CSP = [
  "default-src 'self'",
  // React usa eval en desarrollo para enseñar los errores. En producción, no.
  `script-src 'self' 'unsafe-inline'${enDesarrollo ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // Los videos, y solo después de pulsar «Reproducir».
  'frame-src https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const CABECERAS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Un enlace hacia fuera no debe contar desde QUÉ guía salió la persona.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig: NextConfig = {
  headers: async () => [
    { source: '/:path*', headers: CABECERAS },
    // Next manda `stale-while-revalidate` de un año, pensado para una CDN. En
    // Vercel la CDN se lo queda; en cualquier otro sitio llega al navegador,
    // que obedece y enseña la página VIEJA la primera vez que se recarga.
    ...(process.env.VERCEL
      ? []
      : [
          {
            source: '/((?!_next/|subidas/|api/|edit).*)',
            headers: [
              {
                key: 'Cache-Control',
                value: 'public, max-age=0, must-revalidate',
              },
            ],
          },
        ]),
  ],

  // El límite de fábrica es 1 MB por acción. `subirFoto` acepta hasta 2: una
  // foto de 1.5 MB fallaba antes de llegar, sin mensaje.
  experimental: { serverActions: { bodySizeLimit: '3mb' } },

  // No anunciar que esto corre en Next. Un dato menos para quien busque
  // vulnerabilidades conocidas por versión.
  poweredByHeader: false,

  // Fallar el build si hay errores de tipo. Es incómodo hoy y barato;
  // descubrir el error en producción no lo es.
  //
  // Nota: en Next 16 el lint ya no se configura aquí — `next lint` se eliminó
  // y ESLint corre por su cuenta (`npm run lint`). El build ya no lo ejecuta,
  // así que hay que llamarlo aparte, y por eso está en `npm run verificar`.
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
