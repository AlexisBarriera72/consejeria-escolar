'use client';

import Link from 'next/link';
import { CHAPA, SUPERFICIE } from '@/components/ui/Tarjeta';

/** Falló UNA página. La cabecera, el aviso y el pie siguen en su sitio; si lo
 *  que falla es el propio marco, sale app/global-error.tsx. */
export default function ErrorDePagina({ retry }: { retry: () => void }) {
  return (
    <div className="contenedor py-14 sm:py-20">
      <div className={`${SUPERFICIE} mx-auto max-w-xl p-8 sm:p-10`}>
        <h1 className="font-titulo text-tinta text-[2.5rem] leading-none font-bold sm:text-5xl">
          Esta página no cargó
        </h1>
        <p className="text-tinta mt-4">
          El fallo es del sitio, no tuyo. Casi siempre se arregla al volver a
          intentarlo; si no, pasa por la oficina.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className={CHAPA}>
            Volver a intentarlo
          </button>
          <Link href="/" className={CHAPA}>
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
