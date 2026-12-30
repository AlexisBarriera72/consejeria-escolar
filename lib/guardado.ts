import 'server-only';
import { revalidatePath } from 'next/cache';
import { ConflictoDeEdicion } from './fuente/tipos';

export type Resultado = { ok: true } | { ok: false; error: string };

/**
 * Guarda, y si falla lo CUENTA en vez de reventar.
 *
 * Un error lanzado dentro de una acción de servidor sube hasta la pantalla de
 * error de React y desmonta el editor, con todo lo escrito dentro. Que GitHub
 * tarde o que el token caduque no puede costarle a nadie media hora de texto:
 * el fallo vuelve como un mensaje y el editor se queda donde estaba.
 *
 * Al terminar se refresca el sitio ENTERO, no una página. El nombre de una
 * persona sale en su perfil, en el tablón, en cada guía que responde y en
 * cada anuncio que firma; el de la escuela sale en el pie de todas. Llevar a
 * mano la lista de qué toca a qué era una lista que ya estaba incompleta: un
 * anuncio publicado no aparecía ni en la portada ni en su propia dirección.
 * Son unas cincuenta páginas pequeñas y se rehacen según se visitan.
 */
export async function guardarYRefrescar(
  guardar: () => Promise<void>,
): Promise<Resultado> {
  try {
    await guardar();
  } catch (error) {
    if (error instanceof ConflictoDeEdicion) {
      return { ok: false, error: error.message };
    }
    console.error('No se pudo guardar:', error);
    return {
      ok: false,
      error:
        'No se pudo guardar. Lo que escribiste sigue aquí: espera un momento y vuelve a intentarlo.',
    };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}
