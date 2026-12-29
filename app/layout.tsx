import type { Metadata, Viewport } from 'next';
import { clasesDeFuente } from './fuentes';
import { ProveedorRol } from '@/components/ProveedorRol';
import { PortalEntrada } from '@/components/PortalEntrada';
import { BannerAviso } from '@/components/BannerAviso';
import { Encabezado } from '@/components/Encabezado';
import { PiePagina } from '@/components/PiePagina';
import { RegistroSW } from '@/components/RegistroSW';
import { obtenerPortada } from '@/lib/contenido';
import { NOMBRE_SITIO, URL_SITIO } from '@/lib/sitio';
import './globals.css';

// Las páginas son archivos estáticos que se rehacen solos, como mucho, cada
// cinco minutos. Sin esto, un anuncio con fecha de retirada no se retiraba
// nunca y uno programado no aparecía: nada volvía a mirar el reloj.
export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: {
    default: NOMBRE_SITIO,
    template: `%s · ${NOMBRE_SITIO}`,
  },
  // La tarjeta que sale al pegar un enlace en WhatsApp. El título y la
  // descripción los hereda de cada página; la imagen es opengraph-image.png.
  openGraph: { type: 'website', locale: 'es_PR', siteName: NOMBRE_SITIO },
  twitter: { card: 'summary_large_image' },
  description:
    'Guías, noticias y contactos de la oficina de consejería escolar.',
};

export const viewport: Viewport = {
  // El color de la cabecera, para que la barra del navegador la continúe.
  themeColor: '#fffdf7',
  // Sin maximumScale ni userScalable:false. Bloquear el zoom rompe el
  // criterio 1.4.4 de WCAG y es una de las formas más comunes de dejar
  // fuera a alguien con baja visión.
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // El pie necesita el nombre de la escuela y su párrafo. Se leen aquí, una
  // vez, y bajan por props: así el mismo componente vale para el sitio y para
  // el editor de la portada, que le pasa su estado en vivo.
  const portada = await obtenerPortada();

  return (
    // lang="es" no es decorativo: sin esto un lector de pantalla lee el
    // español con voz y reglas de pronunciación en inglés.
    <html lang="es" className={clasesDeFuente}>
      <body className="flex min-h-dvh flex-col">
        <ProveedorRol>
          <a href="#contenido" className="salto-contenido">
            Saltar al contenido
          </a>
          <PortalEntrada />
          {/* Encima de todo, en todas las páginas. Cuando cierra la escuela
              por un aviso de huracán, esto es lo único que importa. */}
          <BannerAviso />
          <Encabezado />
          {/* SIN fondo, a propósito. El contenido se apoya directamente en la
              malla, igual que los márgenes, así que no hay ningún borde donde
              se note un cambio de superficie: antes había una hoja de
              pergamino y su esquina redondeada se veía como una costura.

              Lo que hace posible quitarla es que la malla ya viene premezclada
              al 55% sobre pergamino (ver --mezcla-* en globals.css) y que seis
              tokens de texto se oscurecieron para aguantarla. El contraste no
              lo sostiene ninguna superficie: lo sostiene la paleta. */}
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <PiePagina portada={portada} />
          <RegistroSW />
        </ProveedorRol>
      </body>
    </html>
  );
}
