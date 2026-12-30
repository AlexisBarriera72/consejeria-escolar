import 'server-only';
import { diasOcupados, type Dia } from './dias-ocupados';
import { diaEnPuertoRico } from './fechas';

/**
 * Disponibilidad de la consejera, leída de un calendario iCal.
 *
 * ⚠ LA TRAMPA DE PRIVACIDAD (doc 09 §4) ⚠
 *
 * El calendario principal de una consejera escolar contiene títulos como
 * "Reunión con Juan Pérez — seguimiento". Publicar eso en una página web es
 * revelar información concreta sobre un estudiante concreto.
 *
 * Por eso esta función NUNCA devuelve el título de un evento. Solo devuelve,
 * por día, si hay algo ocupado o no. Los títulos ni siquiera salen de aquí,
 * así que no pueden acabar en el HTML por descuido — «ver código fuente» es
 * una tecla.
 *
 * Además, la configuración correcta es un calendario APARTE llamado
 * "Disponibilidad" con bloques genéricos, no el calendario de trabajo. Así,
 * aunque la URL secreta se filtrara, no hay nada sensible que filtrar.
 */

export type Disponibilidad =
  { ok: true; dias: Dia[] } | { ok: false; motivo: 'sin-configurar' | 'error' };

/** Seis semanas. */
const DIAS = 42;

export async function obtenerDisponibilidad(): Promise<Disponibilidad> {
  const url = process.env.CALENDARIO_ICS_URL;
  if (!url) return { ok: false, motivo: 'sin-configurar' };

  try {
    const res = await fetch(url, {
      // Media hora de caché: el calendario de una escuela no cambia por
      // minutos, y así no se golpea a Google en cada visita.
      next: { revalidate: 1800 },
    });
    if (!res.ok) return { ok: false, motivo: 'error' };
    const hoy = diaEnPuertoRico(new Date());
    return { ok: true, dias: diasOcupados(await res.text(), hoy, DIAS) };
  } catch (error) {
    // Sin el mensaje: la dirección del calendario es una contraseña, y los
    // errores de red la llevan dentro.
    console.error(
      'No se pudo leer el calendario:',
      error instanceof Error ? error.name : 'error desconocido',
    );
    return { ok: false, motivo: 'error' };
  }
}
