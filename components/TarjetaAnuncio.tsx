import Link from 'next/link';
import type { Anuncio, PlantillaId } from '@/lib/tipos';

/**
 * Tarjeta de un anuncio en las listas y en el archivo.
 *
 * Cada tarjeta lleva UNA pista visual de su plantilla — el papel de prensa,
 * el corcho, la pizarra — en vez de reproducirla entera. Así el archivo se ve
 * como una pared con cosas distintas colgadas y no como una lista de enlaces,
 * sin duplicar las ocho plantillas en versión pequeña.
 */

export const ESTILO: Record<
  PlantillaId,
  { caja: string; titulo: string; sello: string }
> = {
  periodico: {
    caja: 'bg-papel-prensa border-tinta/20',
    titulo: 'font-periodico text-tinta',
    sello: 'Periódico',
  },
  blog: {
    caja: 'bg-crema border-tinta/60',
    titulo: 'font-titulo text-azul-900',
    sello: 'Artículo',
  },
  afiche: {
    caja: 'bg-naranja border-naranja',
    titulo: 'font-titulo text-tinta font-black',
    sello: 'Afiche',
  },
  notita: {
    caja: 'bg-libreta border-tinta/40 -rotate-1',
    titulo: 'font-manuscrita text-azul-900 text-2xl',
    sello: 'Notita',
  },
  corcho: {
    caja: 'bg-corcho border-corcho',
    titulo: 'font-titulo text-tinta',
    sello: 'Tablón',
  },
  comunicado: {
    caja: 'bg-crema border-azul-900/30',
    titulo: 'font-titulo text-azul-900',
    sello: 'Comunicado',
  },
  pizarra: {
    caja: 'bg-pizarra border-[#8a6a44]',
    titulo: 'font-tiza text-tiza',
    sello: 'Pizarra',
  },
  urgente: {
    caja: 'bg-crema border-rosa-700',
    titulo: 'font-titulo text-tinta',
    sello: 'Urgente',
  },
};

export function TarjetaAnuncio({
  anuncio,
  fecha,
  vencido = false,
}: {
  anuncio: Anuncio;
  fecha: string;
  vencido?: boolean;
}) {
  const e = ESTILO[anuncio.plantilla] ?? ESTILO.blog;
  // Ni el gris sobre el naranja o el corcho, ni la tiza translúcida sobre la
  // pizarra: en letra pequeña ninguno de los tres llegaba a 4.5:1.
  const tenue =
    anuncio.plantilla === 'pizarra'
      ? 'text-tiza'
      : anuncio.plantilla === 'afiche' || anuncio.plantilla === 'corcho'
        ? 'text-tinta'
        : 'text-gris';

  return (
    <Link
      href={`/noticias/${anuncio.slug}`}
      className={`flex h-full flex-col rounded-[1.25rem] border-2 p-5 transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 ${e.caja}`}
    >
      <div className={`flex justify-between gap-3 text-sm ${tenue}`}>
        <span>{e.sello}</span>
        <span>{fecha}</span>
      </div>
      <h3 className={`mt-3 text-lg leading-snug font-bold ${e.titulo}`}>
        {anuncio.titulo}
      </h3>
      {anuncio.bajada ? (
        <p className={`mt-2 line-clamp-2 text-sm ${tenue}`}>{anuncio.bajada}</p>
      ) : null}
      {/* Que ya pasó se dice con una pegatina, no apagando la tarjeta: la
          transparencia bajaba el contraste de TODO el texto a la vez. */}
      {vencido ? (
        <p className="mt-auto pt-4">
          <span className="border-tinta/60 bg-papel text-tinta rounded-full border px-2.5 py-0.5 text-xs font-semibold">
            Ya pasó
          </span>
        </p>
      ) : null}
    </Link>
  );
}
