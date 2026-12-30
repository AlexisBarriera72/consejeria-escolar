'use client';

import { CHAPA } from './ui/Tarjeta';

/**
 * Imprimir una guía o un anuncio.
 *
 * No es un adorno. Una parte real de los encargados no va a leer esto en una
 * pantalla: lo va a recibir impreso en la mochila de un estudiante. Las guías
 * de requisitos, becas y graduación se fotocopian y se reparten. Que la
 * versión en papel salga bien es parte del trabajo, no un extra.
 */
export function BotonImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`not-print ${CHAPA}`}
    >
      Imprimir
    </button>
  );
}
