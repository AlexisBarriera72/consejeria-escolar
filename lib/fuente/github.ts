import { revalidateTag } from 'next/cache';
import {
  ConflictoDeEdicion,
  type FuenteArchivos,
  type FuenteContenido,
  type NombreArchivo,
} from './tipos';

/**
 * El repositorio de GitHub como base de datos (doc 09 §2).
 *
 * Lectura: la API de Contents, con caché etiquetada por archivo.
 * Escritura: un commit por guardado.
 *
 * Lo bueno de esto, que no es poco:
 *  · No hay base de datos que se pause, caduque o haya que mantener.
 *  · `git log` ES el historial de versiones. La función "restaurar" de la
 *    Sección 12 sale gratis.
 *  · Si algún día Vercel desaparece, el contenido sigue estando entero en
 *    un repositorio de git. Nada se pierde.
 *
 * El publicar NO espera a que Vercel reconstruya el sitio: se escribe el
 * archivo y se invalida la etiqueta de caché, así que el cambio se ve en
 * dos o tres segundos. Sin esto habría que esperar un despliegue completo, y
 * cuarenta segundos de espera sin explicación se leen como "está roto".
 */

const API = 'https://api.github.com';

function config() {
  // Los nombres llevan prefijo del proyecto a propósito — ver la nota en
  // lib/fuente/index.ts. Y NO hay respaldo a `GITHUB_TOKEN` a secas: si otro
  // proyecto comparte una variable con ese nombre, heredarla en silencio
  // significaría escribir el contenido de la consejería en el repositorio
  // equivocado. Mejor fallar y decirlo.
  const token = process.env.CONSEJERIA_GITHUB_TOKEN;
  const repo = process.env.CONSEJERIA_GITHUB_REPO;
  const rama = process.env.CONSEJERIA_GITHUB_BRANCH ?? 'main';
  if (!token || !repo) {
    throw new Error(
      'Faltan CONSEJERIA_GITHUB_TOKEN o CONSEJERIA_GITHUB_REPO. ' +
        'Revisa .env.example.',
    );
  }
  return { token, repo, rama };
}

const ruta = (archivo: NombreArchivo) => `contenido/${archivo}.json`;

async function pedir(url: string, token: string, init?: RequestInit) {
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init?.headers ?? {}),
    },
  });
}

/** La respuesta de la API de Contents, con el archivo en base64. */
type Contenido = { content: string; sha: string };

const descifrar = <T>(c: Contenido): T =>
  JSON.parse(Buffer.from(c.content, 'base64').toString('utf8')) as T;

export const fuenteGitHub: FuenteContenido = {
  nombre: 'github (contenido/*.json)',

  async leer<T>(archivo: NombreArchivo): Promise<T> {
    const { token, repo, rama } = config();
    const res = await pedir(
      `${API}/repos/${repo}/contents/${ruta(archivo)}?ref=${rama}`,
      token,
      {
        // La etiqueta permite invalidar SOLO este archivo al guardarlo,
        // en vez de tirar la caché entera del sitio.
        next: { tags: [`contenido:${archivo}`], revalidate: 300 },
      },
    );
    if (!res.ok) throw new Error(`GitHub ${res.status} al leer ${archivo}`);
    return descifrar<T>((await res.json()) as Contenido);
  },

  /**
   * El contenido y su sha salen de la MISMA petición, sin caché.
   *
   * Antes se editaba sobre la copia en caché (hasta cinco minutos vieja) y el
   * sha se pedía aparte justo antes de escribir. El sha siempre cuadraba
   * —era de hacía un instante— así que GitHub aceptaba el guardado y lo que
   * otra persona hubiera cambiado en esos minutos desaparecía sin aviso. El
   * bloqueo solo protege si el sha es el de lo que se LEYÓ.
   */
  async leerFresco<T>(archivo: NombreArchivo) {
    const { token, repo, rama } = config();
    const res = await pedir(
      `${API}/repos/${repo}/contents/${ruta(archivo)}?ref=${rama}`,
      token,
      { cache: 'no-store' },
    );
    if (!res.ok) throw new Error(`GitHub ${res.status} al leer ${archivo}`);
    const cuerpo = (await res.json()) as Contenido;
    return { datos: descifrar<T>(cuerpo), version: cuerpo.sha };
  },

  async escribir<T>(
    archivo: NombreArchivo,
    datos: T,
    mensaje: string,
    version: string | undefined,
  ): Promise<void> {
    const { token, repo, rama } = config();

    const res = await pedir(
      `${API}/repos/${repo}/contents/${ruta(archivo)}`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({
          message: mensaje,
          content: Buffer.from(
            JSON.stringify(datos, null, 2) + '\n',
            'utf8',
          ).toString('base64'),
          branch: rama,
          sha: version,
        }),
      },
    );

    if (res.status === 409) throw new ConflictoDeEdicion();
    if (!res.ok) {
      throw new Error(`GitHub ${res.status} al guardar ${archivo}`);
    }

    // `{ expire: 0 }` a propósito, en contra de la recomendación de Next.
    //
    // El valor recomendado, "max", sirve contenido viejo durante un año
    // mientras revalida por detrás. Para un blog eso está bien. Aquí no:
    // la maestra pulsa "Publicar", entra a la página pública a comprobar, y
    // vería la versión ANTERIOR. Eso se lee como "no funcionó", y lo que
    // hace a continuación es volver a pulsar Publicar.
    //
    // Con expire 0 la siguiente petición espera a que se revalide. Cuesta
    // unas décimas de segundo en una petición. A cambio, lo que se ve es
    // siempre lo que se acaba de guardar — y cuando lo publicado es "mañana
    // no hay clases", que sea correcto importa más que que sea rápido.
    revalidateTag(`contenido:${archivo}`, { expire: 0 });
  },
};

/**
 * Subir una foto = un commit con el binario.
 *
 * Las fotos van en el repositorio junto al contenido. Ya vienen comprimidas
 * a WebP por el navegador (doc 04 §7), así que pesan cientos de KB y no
 * megas: un repositorio de git aguanta eso sin despeinarse durante años.
 */
export const archivosGitHub: FuenteArchivos = {
  async subir(ruta, bytes, mensaje) {
    const { token, repo, rama } = config();
    const destino = `public/subidas/${ruta}`;
    const res = await pedir(`${API}/repos/${repo}/contents/${destino}`, token, {
      method: 'PUT',
      body: JSON.stringify({
        message: mensaje,
        content: Buffer.from(bytes).toString('base64'),
        branch: rama,
      }),
    });
    if (!res.ok) throw new Error(`GitHub ${res.status} al subir la foto`);
    return `/subidas/${ruta}`;
  },

  async bajar(ruta) {
    const { token, repo, rama } = config();
    const res = await pedir(
      `${API}/repos/${repo}/contents/public/subidas/${ruta}?ref=${rama}`,
      token,
      {
        // `raw` y no JSON: en JSON, GitHub deja vacío el contenido de los
        // archivos de más de 1 MB.
        headers: { Accept: 'application/vnd.github.raw+json' },
        cache: 'no-store',
      },
    );
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub ${res.status} al leer la foto`);
    return new Uint8Array(await res.arrayBuffer());
  },
};
