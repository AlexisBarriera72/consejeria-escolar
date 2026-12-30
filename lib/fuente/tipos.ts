/**
 * De dónde sale (y a dónde va) el contenido.
 *
 * Una sola interfaz con dos implementaciones:
 *
 *   local.ts    lee y escribe contenido/*.json en el disco. Es lo que corre
 *               en desarrollo, y permite probar el panel entero sin tener
 *               ninguna credencial.
 *   github.ts   lee y escribe por la API de GitHub. Es lo que corre en
 *               producción (doc 09 §2): el repositorio ES la base de datos,
 *               no se pausa nunca, es gratis para siempre, y `git log` da
 *               el historial de versiones sin escribir una línea.
 *
 * Que sean intercambiables no es elegancia por gusto: significa que pasar de
 * una a otra es cambiar una variable de entorno, y que el panel se puede
 * construir y probar hoy, sin esperar a tener tokens.
 */

export type NombreArchivo =
  'categorias' | 'preguntas' | 'noticias' | 'perfiles' | 'aviso' | 'portada';

/**
 * Un archivo tal como está AHORA, con la marca de su versión.
 *
 * `version` es el sha de GitHub. En disco no hay, y es `undefined`: en
 * desarrollo solo escribe una persona.
 */
export type Fresco<T> = { datos: T; version: string | undefined };

/** Alguien guardó entre que se leyó el archivo y que se quiso escribir. */
export class ConflictoDeEdicion extends Error {
  constructor() {
    super(
      'Alguien más guardó cambios hace un momento. Copia lo que escribiste, recarga la página y vuelve a intentarlo.',
    );
    this.name = 'ConflictoDeEdicion';
  }
}

export interface FuenteContenido {
  /** Nombre para los mensajes de diagnóstico. */
  readonly nombre: string;

  /** Para enseñar: puede venir de la caché. */
  leer<T>(archivo: NombreArchivo): Promise<T>;

  /** Para editar: siempre del origen, y con su versión. */
  leerFresco<T>(archivo: NombreArchivo): Promise<Fresco<T>>;

  /**
   * @param mensaje queda como mensaje del commit en GitHub. Se escribe
   *   pensando en quien lo lea dentro de dos años en `git log`, no en la
   *   máquina: "Sra. Rivera actualizó el anuncio sobre becas".
   * @param version la que devolvió `leerFresco`. Si ya no es la actual, lanza
   *   `ConflictoDeEdicion` en vez de pisar el cambio de otra persona.
   */
  escribir<T>(
    archivo: NombreArchivo,
    datos: T,
    mensaje: string,
    version: string | undefined,
  ): Promise<void>;
}

/**
 * Subida de archivos binarios (fotos).
 *
 * Va aparte de `escribir` porque el contenido es JSON y esto no: aquí llegan
 * bytes ya comprimidos por el navegador.
 */
export interface FuenteArchivos {
  subir(ruta: string, bytes: Uint8Array, mensaje: string): Promise<string>;

  /** Los bytes de una foto ya subida, o null si no existe. */
  bajar(ruta: string): Promise<Uint8Array<ArrayBuffer> | null>;
}
