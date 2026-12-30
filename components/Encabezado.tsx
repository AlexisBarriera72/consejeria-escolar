import Link from 'next/link';
import { ChipRol } from './ChipRol';
import { EnlaceNav } from './EnlaceNav';
import { Sello } from './Sello';

const NAV = [
  { href: '/guias', texto: 'Guías' },
  { href: '/noticias', texto: 'Noticias' },
  { href: '/consejered', texto: 'El equipo' },
  { href: '/calendario', texto: 'Disponibilidad' },
];

/**
 * Cabecera editorial sobre pergamino.
 *
 * Antes era una banda azul con texto blanco encima. Medía 4.43:1 y AA pide
 * 4.5 — y el propio `globals.css` nombraba ese color como la excepción que
 * no puede llevar blanco. Al pasar la cabecera a pergamino con tinta encima
 * el ratio sube a 14.20:1, los chips dejan de necesitar bordes translúcidos
 * (que daban 1.80:1), y de paso es lo que hace la referencia: la marca vive
 * sobre el papel, no sobre un bloque de color.
 */
export function Encabezado() {
  return (
    <header className="bg-crema border-tinta/20 sticky top-0 z-30 border-b shadow-[0_1px_0_rgba(22,32,46,.06),0_6px_18px_-12px_rgba(22,32,46,.35)]">
      {/* El mismo contenedor que las páginas: con uno más estrecho, el logo y
          el contenido no compartían margen en pantallas anchas. */}
      <div className="contenedor flex items-center gap-4 py-2.5">
        <Link
          href="/"
          className="text-tinta flex min-h-11 shrink-0 items-center gap-2.5 rounded"
        >
          <Sello className="text-azul-700 h-6 w-6" />
          <span className="font-titulo text-lg font-bold tracking-tight">
            Consejería Escolar
          </span>
        </Link>

        <nav aria-label="Principal" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-7">
            {NAV.map((n) => (
              <li key={n.href}>
                <EnlaceNav href={n.href}>{n.texto}</EnlaceNav>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto">
          <ChipRol />
        </div>
      </div>

      {/* En móvil la navegación baja a su propia fila: el pergamino aguanta
          una segunda línea mucho mejor que un menú escondido tras un icono. */}
      <nav aria-label="Secciones" className="md:hidden">
        <ul className="border-tinta/15 flex justify-between gap-4 overflow-x-auto border-t px-5">
          {NAV.map((n) => (
            <li key={n.href}>
              <EnlaceNav href={n.href}>{n.texto}</EnlaceNav>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
