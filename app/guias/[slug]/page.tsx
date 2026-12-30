import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CuerpoPregunta } from '@/components/CuerpoPregunta';
import { BotonCompartir } from '@/components/BotonCompartir';
import { BotonImprimir } from '@/components/BotonImprimir';
import { CHAPA, TINTE_ACENTO } from '@/components/ui/Tarjeta';
import { soloTexto } from '@/lib/busqueda';
import {
  obtenerCategorias,
  obtenerPregunta,
  obtenerPreguntas,
  obtenerPerfilesPorId,
} from '@/lib/contenido';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const preguntas = await obtenerPreguntas();
  return preguntas.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pregunta = await obtenerPregunta(slug);
  if (!pregunta) return { title: 'Guía no encontrada' };
  return {
    title: pregunta.pregunta,
    description: soloTexto(pregunta.respuesta).slice(0, 155),
  };
}

/**
 * Cada guía tiene su propia dirección. Eso es lo que hace posible pegarla en
 * un WhatsApp de madres, ponerla en un código QR en el pasillo (doc 06 §3),
 * o mandarla en un correo — que es como esto va a llegarle a la gente de
 * verdad, no por el buscador.
 */
export default async function PaginaGuia({ params }: Props) {
  const { slug } = await params;
  const pregunta = await obtenerPregunta(slug);
  if (!pregunta) notFound();

  const [responsables, categorias] = await Promise.all([
    obtenerPerfilesPorId(pregunta.responsables),
    obtenerCategorias(),
  ]);
  const categoria = categorias.find((c) => c.id === pregunta.categoriaId);

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <Link
        href="/guias"
        className="text-azul-700 not-print barrido rounded text-sm"
      >
        ← Todas las guías
      </Link>

      {categoria ? (
        <p className="mt-6">
          <span
            className={`text-tinta inline-block rounded-full px-3.5 py-1 text-sm font-medium ${TINTE_ACENTO[categoria.acento]}`}
          >
            {categoria.titulo}
          </span>
        </p>
      ) : null}

      <h1 className="font-titulo text-tinta mt-3 text-[2.75rem] leading-[0.95] font-bold tracking-[-0.035em] sm:text-[3.5rem]">
        {pregunta.pregunta}
      </h1>

      <div className="mt-8">
        <CuerpoPregunta datos={{ pregunta, responsables }} nivel="h2" />
      </div>

      <div className="border-tinta/60 not-print mt-10 flex flex-wrap gap-3 border-t pt-6">
        <BotonCompartir titulo={pregunta.pregunta} />
        <BotonImprimir />
        <Link href="/guias" className={CHAPA}>
          Ver otras guías
        </Link>
      </div>
    </article>
  );
}
