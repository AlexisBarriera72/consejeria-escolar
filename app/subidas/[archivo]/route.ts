import { archivos } from '@/lib/fuente';

/**
 * Las fotos subidas desde el panel, antes de que el sitio se reconstruya.
 *
 * Subir una foto es un commit en `public/subidas/`, y lo que hay en `public/`
 * se congela al construir: durante el par de minutos que tarda el despliegue,
 * el anuncio ya estaba publicado y su foto daba 404. Aquí se pide a GitHub.
 *
 * Next sirve primero los archivos de `public/`, así que en cuanto el
 * despliegue termina esta ruta deja de llamarse sola.
 */
const TIPOS = { webp: 'image/webp', jpg: 'image/jpeg' } as const;

export async function GET(
  _peticion: Request,
  { params }: { params: Promise<{ archivo: string }> },
) {
  const { archivo } = await params;
  // Solo los nombres que genera `subirFoto`. Con esto no hay ruta que
  // escapar ni archivo ajeno que pedir.
  const m = /^[0-9a-f-]{36}\.(webp|jpg)$/.exec(archivo);
  if (!m) return new Response(null, { status: 404 });

  const bytes = await archivos.bajar(archivo).catch(() => null);
  if (!bytes) return new Response(null, { status: 404 });

  return new Response(bytes, {
    headers: {
      'Content-Type': TIPOS[m[1] as keyof typeof TIPOS],
      // El nombre es un identificador único: su contenido no cambia nunca.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
