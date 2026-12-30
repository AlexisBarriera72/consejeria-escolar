'use server';

import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { exigirPanel } from '@/lib/guardia';
import { crudo, guardarNoticias } from '@/lib/contenido';
import { guardarYRefrescar, type Resultado } from '@/lib/guardado';
import { sanear } from '@/lib/sanear';
import { archivos } from '@/lib/fuente';
import { puedePublicar, revisar } from '@/lib/semaforo';
import type { Anuncio, PlantillaId } from '@/lib/tipos';

const PLANTILLAS = [
  'periodico',
  'blog',
  'notita',
  'corcho',
  'comunicado',
  'afiche',
  'pizarra',
  'urgente',
] as const;

const Entrada = z.object({
  id: z.string().min(1),
  plantilla: z.enum(PLANTILLAS),
  titulo: z.string().trim().min(1).max(200),
  bajada: z.string().trim().max(300).nullable(),
  cuerpo: z.string().max(50_000).transform(sanear),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones')
    .max(120),
  etiquetas: z.array(z.string().trim().max(40)).max(6),
  fechaEvento: z.string().nullable(),
  horaTexto: z.string().trim().max(80).nullable(),
  lugar: z.string().trim().max(120).nullable(),
  autorPerfilId: z.string().nullable(),
  destacado: z.boolean(),
  publicarEn: z.string(),
  expiraEn: z.string().nullable(),
  imagen: z
    .object({
      // Solo fotos nuestras. Una dirección de fuera haría que next/image
      // reventara la página pública al intentar pintarla.
      url: z.string().regex(/^\/[\w./-]+$/),
      alt: z.string().trim().max(300),
      ancho: z.number().int().positive().max(10_000),
      alto: z.number().int().positive().max(10_000),
    })
    .nullable(),
  publicar: z.boolean(),
});

export async function guardarNoticia(
  entrada: z.input<typeof Entrada>,
): Promise<Resultado> {
  const sesion = await exigirPanel();
  const datos = Entrada.safeParse(entrada);
  if (!datos.success) {
    return {
      ok: false,
      error: datos.error.issues[0]?.message ?? 'Revisa los datos.',
    };
  }
  const d = datos.data;

  if (d.publicar) {
    const hallazgos = revisar({
      titulo: d.titulo,
      cuerpoHtml: d.cuerpo,
      tieneImagen: d.imagen !== null,
      imagenAlt: d.imagen?.alt,
    });
    if (!puedePublicar(hallazgos)) {
      return {
        ok: false,
        error: hallazgos.find((h) => h.nivel === 'rojo')?.mensaje ?? '',
      };
    }
  }

  const { datos: todas, version } = await crudo.noticias();
  if (todas.some((a) => a.slug === d.slug && a.id !== d.id)) {
    return { ok: false, error: 'Ya hay otro anuncio con esa dirección.' };
  }

  const ahora = new Date().toISOString();
  const existente = todas.find((a) => a.id === d.id);

  // La fecha es la del día en que se PUBLICA, no la del día en que se abrió
  // el borrador. Sin esto, un anuncio preparado en octubre y publicado en
  // diciembre salía fechado en octubre y enterrado debajo de los demás. Una
  // fecha futura se respeta: eso es programar, no olvidarse.
  const seEstrena = d.publicar && existente?.estado !== 'publicado';
  const publicarEn = seEstrena && d.publicarEn < ahora ? ahora : d.publicarEn;

  // Una fecha de retirada anterior a la de publicación haría que el anuncio
  // no llegara a verse nunca.
  if (d.expiraEn && new Date(d.expiraEn) <= new Date(publicarEn)) {
    return {
      ok: false,
      error:
        'La fecha para retirarlo tiene que ser posterior a la de publicación.',
    };
  }

  const guardado: Anuncio = {
    id: d.id,
    estado: d.publicar ? 'publicado' : 'borrador',
    locale: 'es',
    creadoEn: existente?.creadoEn ?? ahora,
    actualizadoEn: ahora,
    actualizadoPor: sesion.usuario,
    eliminadoEn: existente?.eliminadoEn ?? null,
    slug: d.slug,
    plantilla: d.plantilla as PlantillaId,
    titulo: d.titulo,
    bajada: d.bajada || null,
    cuerpo: d.cuerpo,
    imagen: d.imagen ? { ...d.imagen, focoX: 0.5, focoY: 0.5 } : null,
    etiquetas: d.etiquetas,
    fechaEvento: d.fechaEvento,
    horaTexto: d.horaTexto || null,
    lugar: d.lugar || null,
    autorPerfilId: d.autorPerfilId,
    destacado: d.destacado,
    publicarEn,
    expiraEn: d.expiraEn,
  };

  // Solo puede haber un destacado: si este lo es, los demás dejan de serlo.
  const siguiente = (
    existente
      ? todas.map((a) => (a.id === d.id ? guardado : a))
      : [...todas, guardado]
  ).map((a) => (d.destacado && a.id !== d.id ? { ...a, destacado: false } : a));

  return guardarYRefrescar(() =>
    guardarNoticias(
      siguiente,
      `${sesion.usuario} ${existente ? 'actualizó' : 'creó'} el anuncio "${d.titulo}"`,
      version,
    ),
  );
}

export async function borrarNoticia(id: string): Promise<Resultado> {
  const sesion = await exigirPanel();
  return guardarYRefrescar(async () => {
    const { datos, version } = await crudo.noticias();
    await guardarNoticias(
      datos.map((a) =>
        a.id === id ? { ...a, eliminadoEn: new Date().toISOString() } : a,
      ),
      `${sesion.usuario} envió un anuncio a la papelera`,
      version,
    );
  });
}

/**
 * Qué es de verdad el archivo, mirando sus primeros bytes.
 *
 * Ni el nombre ni el `type` valen: los pone quien envía. Se aceptan los dos
 * formatos que produce el navegador al comprimir —Safari no sabe hacer WebP y
 * manda JPEG— y nada más. En particular no se acepta SVG, que puede llevar
 * código dentro.
 */
function extensionDe(b: Uint8Array): 'webp' | 'jpg' | null {
  const texto = (i: number, f: number) =>
    String.fromCharCode(...b.subarray(i, f));
  if (texto(0, 4) === 'RIFF' && texto(8, 12) === 'WEBP') return 'webp';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  return null;
}

/**
 * Recibe una foto YA comprimida por el navegador (doc 04 §7).
 *
 * La compresión ocurre en el cliente a propósito: si aceptáramos el archivo
 * original, una foto de teléfono de 8 MB viajaría entera por los datos
 * móviles de la maestra antes de que el servidor pudiera hacer nada.
 * Comprimir primero convierte esos 8 MB en unos 300 KB.
 */
export async function subirFoto(
  datos: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const sesion = await exigirPanel();
  const archivo = datos.get('foto');
  if (!(archivo instanceof File)) {
    return { ok: false, error: 'No llegó ninguna foto.' };
  }
  if (archivo.size > 2 * 1024 * 1024) {
    return { ok: false, error: 'La foto pesa demasiado, incluso comprimida.' };
  }
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const extension = extensionDe(bytes);
  if (!extension) {
    return { ok: false, error: 'Ese archivo no es una foto que podamos usar.' };
  }
  try {
    const url = await archivos.subir(
      `${randomUUID()}.${extension}`,
      bytes,
      `${sesion.usuario} subió una foto`,
    );
    return { ok: true, url };
  } catch (error) {
    console.error('No se pudo subir la foto:', error);
    return {
      ok: false,
      error: 'No se pudo subir la foto. Vuelve a intentarlo en un momento.',
    };
  }
}
