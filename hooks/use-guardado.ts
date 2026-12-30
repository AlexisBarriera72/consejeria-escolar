'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

type Resultado = { ok: true } | { ok: false; error: string };

/**
 * Lo que comparten los tres editores: guardar, contar cómo fue y no dejar que
 * nadie pierda lo escrito.
 *
 * `firma` es el contenido del formulario en una cadena. Compararla con la
 * última guardada dice si hay cambios pendientes sin llevar la cuenta campo a
 * campo, que es la clase de cuenta que se rompe al añadir el siguiente campo.
 */
export function useGuardado(firma: string) {
  const router = useRouter();
  const [pendiente, empezar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [ultima, setUltima] = useState({ firma, mensaje: '' });
  const sucio = firma !== ultima.firma;

  // El navegador pone su propio texto; aquí solo se pide que pregunte.
  useEffect(() => {
    if (!sucio) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [sucio]);

  const guardar = useCallback(
    (accion: () => Promise<Resultado>, mensaje: string) => {
      setError(null);
      empezar(async () => {
        // Sin red, la acción no devuelve un error: se rechaza. Sin este
        // `catch` eso desmontaría el editor con el texto dentro.
        const r = await accion().catch(() => ({
          ok: false as const,
          error:
            'No hubo respuesta. Revisa tu conexión y vuelve a intentarlo: lo que escribiste sigue aquí.',
        }));
        if (r.ok) {
          setUltima({ firma, mensaje });
          router.refresh();
        } else {
          setError(r.error);
        }
      });
    },
    [firma, router],
  );

  return { pendiente, error, sucio, mensaje: ultima.mensaje, guardar };
}
