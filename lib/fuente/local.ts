import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { FuenteArchivos, FuenteContenido, NombreArchivo } from './tipos';

const CARPETA = join(process.cwd(), 'contenido');

/**
 * Fuente de contenido en disco.
 *
 * Se usa en desarrollo. Escribe los mismos archivos JSON que están en el
 * repositorio, así que lo que edites en el panel local aparece como un
 * cambio de git normal y se puede revisar antes de subirlo.
 *
 * No se usa en producción: en Vercel el sistema de archivos es de solo
 * lectura y además se descarta en cada despliegue, así que un `escribir`
 * fallaría o se perdería sin avisar. De eso se encarga github.ts.
 */
export const fuenteLocal: FuenteContenido = {
  nombre: 'local (contenido/*.json)',

  async leer<T>(archivo: NombreArchivo): Promise<T> {
    const crudo = await readFile(join(CARPETA, `${archivo}.json`), 'utf8');
    return JSON.parse(crudo) as T;
  },

  async leerFresco<T>(archivo: NombreArchivo) {
    return { datos: await this.leer<T>(archivo), version: undefined };
  },

  async escribir<T>(archivo: NombreArchivo, datos: T): Promise<void> {
    await writeFile(
      join(CARPETA, `${archivo}.json`),
      JSON.stringify(datos, null, 2) + '\n',
      'utf8',
    );
  },
};

const SUBIDAS = join(process.cwd(), 'public', 'subidas');

export const archivosLocal: FuenteArchivos = {
  async subir(ruta, bytes) {
    await mkdir(SUBIDAS, { recursive: true });
    await writeFile(join(SUBIDAS, ruta), bytes);
    return `/subidas/${ruta}`;
  },

  async bajar(ruta) {
    try {
      return new Uint8Array(await readFile(join(SUBIDAS, ruta)));
    } catch {
      return null;
    }
  },
};
