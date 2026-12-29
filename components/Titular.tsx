import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TrazoMarcador } from './Ilustraciones';

/**
 * El titular grande con una palabra marcada, para la portada y las secciones.
 *
 * El tamaño en teléfono crece con la pantalla en vez de ser fijo: a 3.6 rem,
 * «trabaja contigo» no cabía en 360 px, se partía en dos y el marcador —que se
 * estira a la caja entera— acababa siendo una mancha ovalada detrás de dos
 * líneas.
 *
 * El signo que cierra va DENTRO de la caja de la palabra marcada. Fuera, el
 * navegador puede cortar justo ahí, y el punto final caía solo a otra línea.
 */
export function Titular({
  antes,
  acento,
  cierre,
  despues,
  trazo,
  className,
}: {
  antes: ReactNode;
  acento: ReactNode;
  /** Puntuación pegada a la palabra. */
  cierre?: ReactNode;
  /** Lo que sigue, si el titular continúa. */
  despues?: ReactNode;
  /** Clase de color del marcador. Escrita entera: Tailwind lee texto plano. */
  trazo: string;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        'font-titulo text-tinta mt-6 text-[clamp(2.6rem,12vw,3.6rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance sm:text-[5rem] sm:leading-[0.88] lg:text-[6.25rem]',
        className,
      )}
    >
      {antes}{' '}
      <span className="relative inline-block">
        <TrazoMarcador
          className={cn(
            'pintar-trazo pointer-events-none absolute top-[16%] -left-[4%] h-[78%] w-[108%]',
            trazo,
          )}
        />
        <em className="text-tinta relative italic">{acento}</em>
        {cierre ? <span className="relative">{cierre}</span> : null}
      </span>
      {despues}
    </h1>
  );
}

/** ¿Es puntuación que va pegada a la palabra de antes? */
export const esCierre = (texto: string) => /^[.,;:!?…]/.test(texto);
