import { cn } from '@/lib/utils';

/**
 * Pinta el HTML guardado en el contenido (bios, respuestas, anuncios).
 *
 * El HTML llega ya saneado: `lib/contenido.ts` lo pasa por `lib/sanear.ts` al
 * leerlo, y las acciones del panel al guardarlo. Aquí no se vuelve a hacer
 * porque este componente también corre en el navegador (la vista previa de los
 * editores) y el saneador pesa más que el resto de la página.
 *
 * Es el único sitio del proyecto con `dangerouslySetInnerHTML`, y tiene que
 * seguir siéndolo: ninguna página lo llama por su cuenta.
 */
export function TextoRico({
  html,
  className = '',
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        '[&_a]:text-azul-700 space-y-3 [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
