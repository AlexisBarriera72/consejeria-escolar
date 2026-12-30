import 'server-only';
import sanitizar from 'sanitize-html';

/**
 * Deja pasar SOLO lo que el editor de seis botones sabe producir.
 *
 * El HTML de guías, anuncios y perfiles acaba en `dangerouslySetInnerHTML`.
 * Mientras lo escribíamos nosotros daba igual; desde que lo escribe el panel
 * (o cualquiera que consiga la contraseña, o quien edite un JSON a mano en
 * GitHub), un `<img onerror>` se ejecutaría en el navegador de un estudiante.
 *
 * Se aplica en los DOS lados: al guardar, para que en el repositorio no quede
 * nada raro, y al leer (lib/contenido.ts), por lo que ya estuviera guardado.
 *
 * `javascript:` no necesita una regla propia: `allowedSchemes` es una lista
 * de lo permitido, así que todo lo demás desaparece.
 */
export function sanear(html: string): string {
  return sanitizar(html, {
    allowedTags: ['p', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'br'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      b: 'strong',
      i: 'em',
      // Quien abre una pestaña nueva no debe poder manejar la nuestra.
      a: (etiqueta, atributos) => ({
        tagName: etiqueta,
        attribs:
          atributos.target === '_blank'
            ? { ...atributos, rel: 'noopener noreferrer' }
            : atributos,
      }),
    },
  });
}
