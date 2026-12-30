import ICAL from 'ical.js';
import { diaEnPuertoRico } from './fechas.ts';

/**
 * De un calendario iCal a «qué días hay algo». Sin red y sin `server-only`,
 * para poder probarlo: scripts/verificar-calendario.mjs.
 *
 * Los días se manejan como texto «AAAA-MM-DD» de principio a fin. Un día no
 * es un instante: pasarlo a `Date` y volver es donde se cuelan los errores de
 * zona horaria.
 */

export type Dia = { fecha: string; ocupado: boolean };

/** Suma días a «AAAA-MM-DD». Mediodía UTC: lejos de cualquier medianoche. */
export function sumarDias(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado. */
export const diaDeLaSemana = (dia: string) =>
  new Date(`${dia}T12:00:00Z`).getUTCDay();

/** El día que marca un `ICAL.Time`, visto desde Puerto Rico. */
function diaDe(t: ICAL.Time): string {
  // Un evento de día entero, o sin zona, ya ES un día: no hay nada que
  // convertir. Convertirlo lo movería.
  if (t.isDate || t.zone === ICAL.Timezone.localTimezone) {
    return t.toString().slice(0, 10);
  }
  return diaEnPuertoRico(t.toJSDate());
}

/** Tope de seguridad: una serie diaria de más de cincuenta años. */
const MAX_REPETICIONES = 20_000;

export function diasOcupados(ics: string, hoy: string, cuantos: number): Dia[] {
  const calendario = new ICAL.Component(ICAL.parse(ics));
  const eventos = calendario
    .getAllSubcomponents('vevent')
    .map((v) => new ICAL.Event(v));

  const fin = sumarDias(hoy, cuantos); // el primer día que ya no se enseña
  const ocupados = new Set<string>();

  /** Marca TODOS los días que toca, no solo el primero: tres días de
   *  adiestramiento son tres días sin nadie en la oficina. */
  const marcar = (desde: ICAL.Time, hasta: ICAL.Time | null) => {
    const primero = diaDe(desde);
    let ultimo = primero;
    if (hasta && hasta.compare(desde) > 0) {
      // El final no cuenta: un evento de día entero «termina» al empezar el
      // día siguiente, y uno que acaba a medianoche no ocupa el día nuevo.
      const casi = hasta.clone();
      casi.adjust(casi.isDate ? -1 : 0, 0, 0, casi.isDate ? 0 : -1);
      ultimo = diaDe(casi);
    }
    let d = primero < hoy ? hoy : primero;
    for (; d <= ultimo && d < fin; d = sumarDias(d, 1)) ocupados.add(d);
  };

  for (const evento of eventos) {
    const cancelado =
      evento.component.getFirstPropertyValue('status') === 'CANCELLED';

    if (!evento.isRecurring()) {
      // También entran aquí las citas de una serie que se movieron de día:
      // vienen como eventos sueltos con su fecha nueva.
      if (!cancelado) marcar(evento.startDate, evento.endDate);
      continue;
    }
    if (cancelado) continue;

    // Expandir una repetición a mano es donde se rompen las implementaciones
    // caseras. Para esto está la librería.
    const repeticiones = evento.iterator();
    for (let i = 0; i < MAX_REPETICIONES; i++) {
      const cuando = repeticiones.next();
      if (!cuando || diaDe(cuando) >= fin) break;
      const { item, startDate, endDate } = evento.getOccurrenceDetails(cuando);
      // Si `item` es otro evento, esta cita se movió o se canceló: ya se
      // cuenta (o no) en su propia vuelta del bucle de arriba.
      if (item === evento) marcar(startDate, endDate);
    }
  }

  return Array.from({ length: cuantos }, (_, i) => {
    const fecha = sumarDias(hoy, i);
    return { fecha, ocupado: ocupados.has(fecha) };
  });
}
