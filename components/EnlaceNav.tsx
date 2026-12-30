'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * Un enlace de la cabecera que sabe si estás en su sección.
 *
 * Se dice de dos maneras: un trazo de marcador debajo para quien lo ve, y
 * `aria-current` para quien lo oye. Es lo único de la cabecera que necesita
 * JavaScript, y por eso está aquí solo.
 */
export function EnlaceNav({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const ruta = usePathname();
  const aqui = ruta === href || ruta.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={aqui ? (ruta === href ? 'page' : 'true') : undefined}
      className={cn(
        'text-tinta hover:text-azul-700 decoration-ambar active:text-azul-900 inline-flex min-h-11 items-center rounded text-sm font-medium whitespace-nowrap decoration-[3px] underline-offset-[6px] hover:underline md:text-[0.95rem]',
        aqui && 'decoration-azul-700 font-semibold underline',
      )}
    >
      {children}
    </Link>
  );
}
