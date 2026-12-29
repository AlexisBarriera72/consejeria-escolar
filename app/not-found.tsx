import type { Metadata } from 'next';
import Link from 'next/link';
import { CHAPA, SUPERFICIE } from '@/components/ui/Tarjeta';

export const metadata: Metadata = { title: 'Página no encontrada' };

/**
 * Una nota pegada en la puerta de un salón que cambió de sitio.
 *
 * Aquí se llega casi siempre por un enlace viejo de WhatsApp o un QR que
 * sigue pegado en el pasillo. No hace falta disculparse: hace falta decir
 * dónde está lo que esa persona venía a buscar.
 */
export default function NoEncontrada() {
  return (
    <div className="contenedor py-14 sm:py-20">
      <div className={`${SUPERFICIE} relative mx-auto max-w-xl p-8 sm:p-10`}>
        <span
          aria-hidden
          className="bg-amarillo/80 absolute -top-3.5 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 shadow-sm"
        />
        <h1 className="font-titulo text-tinta text-[2.5rem] leading-none font-bold sm:text-5xl">
          Esta página ya no está aquí
        </h1>
        <p className="text-tinta mt-4">
          Puede que el enlace sea viejo o que le falte un pedazo. Si buscabas un
          anuncio que ya pasó, mira en las ediciones anteriores.
        </p>
        <ul className="mt-7 flex flex-wrap gap-3">
          <li>
            <Link href="/guias" className={CHAPA}>
              Buscar en las guías
            </Link>
          </li>
          <li>
            <Link href="/noticias/archivo" className={CHAPA}>
              Ediciones anteriores
            </Link>
          </li>
          <li>
            <Link href="/" className={CHAPA}>
              Ir al inicio
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
