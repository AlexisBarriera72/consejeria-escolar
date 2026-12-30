import type { MetadataRoute } from 'next';
import {
  obtenerNoticias,
  obtenerPerfiles,
  obtenerPreguntas,
} from '@/lib/contenido';
import { URL_SITIO } from '@/lib/sitio';

export const revalidate = 3600;

const FIJAS = [
  '',
  '/guias',
  '/noticias',
  '/noticias/archivo',
  '/consejered',
  '/calendario',
  '/accesibilidad',
  '/creditos',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Los anuncios vencidos no entran: su página sigue abriendo para quien
  // guardó el enlace, pero no hay por qué ofrecérsela a quien busca.
  const [guias, noticias, perfiles] = await Promise.all([
    obtenerPreguntas(),
    obtenerNoticias(),
    obtenerPerfiles(),
  ]);
  const de = (
    seccion: string,
    lista: { slug: string; actualizadoEn: string }[],
  ) =>
    lista.map((x) => ({
      url: `${URL_SITIO}/${seccion}/${x.slug}`,
      lastModified: x.actualizadoEn,
    }));

  return [
    ...FIJAS.map((ruta) => ({ url: `${URL_SITIO}${ruta}` })),
    ...de('guias', guias),
    ...de('noticias', noticias),
    ...de('consejered', perfiles),
  ];
}
