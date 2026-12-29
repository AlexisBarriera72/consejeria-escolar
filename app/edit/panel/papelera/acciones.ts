'use server';

import { exigirPanel } from '@/lib/guardia';
import {
  crudo,
  guardarNoticias,
  guardarPerfiles,
  guardarPreguntas,
} from '@/lib/contenido';
import { guardarYRefrescar, type Resultado } from '@/lib/guardado';

export type Tipo = 'pregunta' | 'anuncio' | 'perfil';

/**
 * Recuperar de la papelera.
 *
 * Es literalmente poner `eliminadoEn` a null. Que sea así de simple es la
 * razón de haber hecho el borrado suave desde el modelo de datos (doc 02) en
 * vez de borrar filas de verdad: recuperar no tiene que reconstruir nada.
 */
export async function recuperar(tipo: Tipo, id: string): Promise<Resultado> {
  const sesion = await exigirPanel();
  const nota = `${sesion.usuario} recuperó un elemento de la papelera`;
  const limpiar = <T extends { id: string; eliminadoEn: string | null }>(
    xs: T[],
  ) => xs.map((x) => (x.id === id ? { ...x, eliminadoEn: null } : x));

  return guardarYRefrescar(async () => {
    if (tipo === 'pregunta') {
      const { datos, version } = await crudo.preguntas();
      await guardarPreguntas(limpiar(datos), nota, version);
    } else if (tipo === 'anuncio') {
      const { datos, version } = await crudo.noticias();
      await guardarNoticias(limpiar(datos), nota, version);
    } else {
      const { datos, version } = await crudo.perfiles();
      await guardarPerfiles(limpiar(datos), nota, version);
    }
  });
}
