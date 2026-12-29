'use client';

/** La barra de abajo de los tres editores: qué pasó y los dos botones. */
export function BarraGuardado({
  estado,
  puedePublicar,
  alGuardar,
}: {
  estado: {
    pendiente: boolean;
    error: string | null;
    sucio: boolean;
    mensaje: string;
  };
  puedePublicar: boolean;
  alGuardar: (publicar: boolean) => void;
}) {
  const { pendiente, error, sucio, mensaje } = estado;

  return (
    <div className="border-borde bg-papel sticky bottom-0 z-10 -mx-5 mt-2 flex flex-wrap items-center justify-between gap-4 border-t px-5 py-4 lg:col-span-2">
      <p role="status" className="text-gris text-sm">
        {error ? (
          <span className="text-rosa-700 font-medium">{error}</span>
        ) : sucio ? (
          'Tienes cambios sin guardar.'
        ) : (
          mensaje || 'Nada se ve en el sitio hasta que pulses Publicar.'
        )}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => alGuardar(false)}
          disabled={pendiente}
          className="border-azul-700 text-azul-700 hover:bg-azul-100 rounded-xl border-2 px-5 py-2.5 font-semibold disabled:opacity-50"
        >
          Guardar borrador
        </button>
        <button
          type="button"
          onClick={() => alGuardar(true)}
          disabled={pendiente || !puedePublicar}
          title={puedePublicar ? undefined : 'Arregla lo que falta'}
          className="bg-azul-700 hover:bg-azul-900 rounded-xl px-6 py-2.5 font-semibold text-white disabled:opacity-40"
        >
          {pendiente ? 'Guardando…' : 'Publicar'}
        </button>
      </div>
    </div>
  );
}
