import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PlantillaAnuncio } from '@/components/plantillas/Plantillas';
import { BotonCompartir } from '@/components/BotonCompartir';
import { BotonImprimir } from '@/components/BotonImprimir';
import { CHAPA } from '@/components/ui/Tarjeta';
import { soloTexto } from '@/lib/busqueda';
import {
  estaVencido,
  obtenerNoticia,
  obtenerNoticias,
  obtenerPerfilesPorId,
  obtenerPortada,
} from '@/lib/contenido';
import { fechaLarga } from '@/lib/fechas';
import { NOMBRE_SITIO } from '@/lib/sitio';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Con vencidos incluidos: un anuncio que caducó desaparece de la portada,
  // pero su dirección tiene que seguir funcionando. Alguien pudo guardarla o
  // reenviarla por WhatsApp.
  const noticias = await obtenerNoticias({ incluirVencidas: true });
  return noticias.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const anuncio = await obtenerNoticia(slug);
  if (!anuncio) return { title: 'Anuncio no encontrado' };
  return {
    title: anuncio.titulo,
    description: anuncio.bajada ?? soloTexto(anuncio.cuerpo).slice(0, 155),
    // Con foto propia, esa es la que sale en WhatsApp. `openGraph` se
    // sustituye entero, por eso se repiten los campos del layout.
    ...(anuncio.imagen && {
      openGraph: {
        type: 'article',
        locale: 'es_PR',
        siteName: NOMBRE_SITIO,
        images: [
          {
            url: anuncio.imagen.url,
            width: anuncio.imagen.ancho,
            height: anuncio.imagen.alto,
            alt: anuncio.imagen.alt,
          },
        ],
      },
    }),
  };
}

export default async function PaginaAnuncio({ params }: Props) {
  const { slug } = await params;
  const anuncio = await obtenerNoticia(slug);
  if (!anuncio) notFound();

  const [[autor], portada] = await Promise.all([
    obtenerPerfilesPorId(anuncio.autorPerfilId ? [anuncio.autorPerfilId] : []),
    obtenerPortada(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link
        href="/noticias"
        className="text-azul-700 not-print barrido rounded text-sm"
      >
        ← Todas las noticias
      </Link>

      {estaVencido(anuncio) ? (
        <p className="bg-ambar text-tinta mt-5 rounded-xl px-4 py-3 text-sm">
          Este anuncio ya pasó. Lo dejamos disponible por si alguien guardó el
          enlace.
        </p>
      ) : null}

      <div className="mt-6">
        <PlantillaAnuncio
          anuncio={anuncio}
          autor={autor ?? null}
          escuela={portada.escuela}
          fecha={fechaLarga(anuncio.publicarEn)}
        />
      </div>

      <div className="border-tinta/60 not-print mt-8 flex flex-wrap gap-3 border-t pt-6">
        <BotonCompartir titulo={anuncio.titulo} />
        <BotonImprimir />
        <Link href="/noticias/archivo" className={CHAPA}>
          Ediciones anteriores
        </Link>
      </div>
    </div>
  );
}
