import type { Metadata } from 'next';
import Link from 'next/link';
import { obtenerDisponibilidad } from '@/lib/calendario';
import { diaDeLaSemana } from '@/lib/dias-ocupados';
import { obtenerPerfiles } from '@/lib/contenido';
import { diaDeEvento } from '@/lib/fechas';
import { CHAPA, SUPERFICIE } from '@/components/ui/Tarjeta';

export const metadata: Metadata = {
  title: 'Disponibilidad',
  description: 'Qué días hay alguien en la oficina de consejería.',
};

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];

/** En qué columna empieza la rejilla. Escritas enteras para Tailwind. */
const COLUMNA = [
  '',
  'col-start-1',
  'col-start-2',
  'col-start-3',
  'col-start-4',
  'col-start-5',
];

const mesCorto = (dia: string) =>
  new Intl.DateTimeFormat('es-PR', { month: 'short', timeZone: 'UTC' }).format(
    new Date(dia),
  );

/** La forma, no solo el color: relleno = libre, aro hueco = ocupado. Quien no
 *  distingue verde de gris distingue perfectamente lleno de vacío. */
function Marca({ ocupado }: { ocupado: boolean }) {
  return (
    <span
      aria-hidden
      className={
        ocupado
          ? 'border-gris h-3.5 w-3.5 rounded-full border-2'
          : 'bg-turquesa-700 h-3.5 w-3.5 rounded-full'
      }
    />
  );
}

export default async function PaginaCalendario() {
  const [disponibilidad, perfiles] = await Promise.all([
    obtenerDisponibilidad(),
    obtenerPerfiles(),
  ]);
  const consejera = perfiles[0] ?? null;

  // Solo de lunes a viernes: las columnas de sábado y domingo estarían
  // siempre vacías y en un teléfono ese espacio hace falta.
  const laborables = disponibilidad.ok
    ? disponibilidad.dias.filter((d) => {
        const dow = diaDeLaSemana(d.fecha);
        return dow >= 1 && dow <= 5;
      })
    : [];

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-titulo text-tinta text-[2.75rem] leading-[0.95] font-bold tracking-[-0.035em] sm:text-[3.5rem]">
        ¿Qué día puedo pasar?
      </h1>
      <p className="text-gris mt-3">
        Esto no reserva una cita: es solo para que sepas cuándo pasar.
      </p>

      {disponibilidad.ok ? (
        <div className={`${SUPERFICIE} mt-8 p-4 sm:p-6`}>
          <div
            aria-hidden
            className="text-gris grid grid-cols-5 gap-2 pb-2 text-center text-sm font-semibold"
          >
            {DIAS_SEMANA.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <ol className="grid grid-cols-5 gap-2">
            {laborables.map((d, i) => (
              <li
                key={d.fecha}
                // El primer día va en SU columna. Sin esto, un miércoles
                // salía debajo de «lunes» y todo lo demás detrás de él.
                className={`border-tinta/60 flex flex-col items-center gap-1.5 rounded-lg border py-2.5 ${i === 0 ? COLUMNA[diaDeLaSemana(d.fecha)] : ''}`}
              >
                <span className="sr-only">
                  {diaDeEvento(d.fecha)}: {d.ocupado ? 'ocupado' : 'libre'}
                </span>
                <span aria-hidden className="text-tinta text-sm">
                  {Number(d.fecha.slice(8))}
                  {/* El mes, donde cambia: seis semanas tocan dos o tres. */}
                  {i === 0 ||
                  laborables[i - 1]?.fecha.slice(5, 7) !==
                    d.fecha.slice(5, 7) ? (
                    <span className="font-semibold"> {mesCorto(d.fecha)}</span>
                  ) : null}
                </span>
                <Marca ocupado={d.ocupado} />
              </li>
            ))}
          </ol>

          <p
            aria-hidden
            className="text-gris mt-4 flex flex-wrap gap-5 text-sm"
          >
            <span className="flex items-center gap-2">
              <Marca ocupado={false} />
              Libre
            </span>
            <span className="flex items-center gap-2">
              <Marca ocupado />
              Ocupado
            </span>
          </p>
        </div>
      ) : (
        // Nunca se enseña un calendario viejo como si fuera de hoy: si no se
        // pudo cargar, se dice y se da la información fija, que sí es cierta.
        <p className="text-tinta border-tinta/60 mt-8 rounded-[1.25rem] border border-dashed p-6 text-center">
          {disponibilidad.motivo === 'sin-configurar'
            ? 'El calendario todavía no está conectado.'
            : 'No pudimos cargar el calendario en este momento.'}{' '}
          {consejera ? 'Mientras tanto, este es el horario de siempre.' : null}
        </p>
      )}

      {consejera ? (
        <div className={`${SUPERFICIE} mt-6 p-6`}>
          <p className="font-titulo text-tinta text-xl font-bold">
            {consejera.nombre}
          </p>
          {consejera.contacto.oficina ? (
            <p className="text-tinta mt-2">{consejera.contacto.oficina}</p>
          ) : null}
          {consejera.contacto.horario ? (
            <p className="text-tinta">{consejera.contacto.horario}</p>
          ) : null}
          <p className="text-gris mt-3 text-sm">
            Si vienes de lejos, confirma antes de venir.
          </p>
          <Link
            href={`/consejered/${consejera.slug}`}
            className={`${CHAPA} mt-4`}
          >
            Ver cómo contactar
          </Link>
        </div>
      ) : null}
    </div>
  );
}
