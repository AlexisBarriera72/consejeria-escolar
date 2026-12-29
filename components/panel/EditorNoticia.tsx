'use client';

import { useMemo, useState } from 'react';
import { useGuardado } from '@/hooks/use-guardado';
import { fechaLarga } from '@/lib/fechas';
import { BarraGuardado } from './BarraGuardado';
import { EditorTexto } from './EditorTexto';
import { Semaforo } from './Semaforo';
import { VistaPrevia } from './VistaPrevia';
import { SelectorPlantilla } from './SelectorPlantilla';
import { SubidorImagen, type Foto } from './SubidorImagen';
import { PlantillaAnuncio } from '@/components/plantillas/Plantillas';
import { puedePublicar, revisar } from '@/lib/semaforo';
import { guardarNoticia } from '@/app/edit/panel/noticias/acciones';
import type { Anuncio, Perfil, PlantillaId } from '@/lib/tipos';

function aDireccion(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
}

const soloFecha = (iso: string | null) => (iso ? iso.slice(0, 10) : '');
const aIso = (f: string) =>
  f ? new Date(`${f}T12:00:00`).toISOString() : null;

/** Por defecto, los anuncios se retiran solos a los 60 días (doc 02).
 *  Es el campo que impide que el sitio parezca abandonado en marzo. */
function expiraPorDefecto(): string {
  const d = new Date();
  d.setDate(d.getDate() + 60);
  return d.toISOString().slice(0, 10);
}

export function EditorNoticia({
  inicial,
  perfiles,
  escuela,
  esNuevo,
}: {
  inicial: Anuncio;
  perfiles: Perfil[];
  escuela: string;
  esNuevo: boolean;
}) {
  const [plantilla, setPlantilla] = useState<PlantillaId>(inicial.plantilla);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [bajada, setBajada] = useState(inicial.bajada ?? '');
  const [cuerpo, setCuerpo] = useState(inicial.cuerpo);
  const [direccion, setDireccion] = useState(inicial.slug);
  const [tocoDireccion, setTocoDireccion] = useState(!esNuevo);
  const [autor, setAutor] = useState(inicial.autorPerfilId ?? '');
  const [destacado, setDestacado] = useState(inicial.destacado);
  const [etiquetas, setEtiquetas] = useState(inicial.etiquetas.join(', '));
  const [esEvento, setEsEvento] = useState(Boolean(inicial.fechaEvento));
  const [fechaEvento, setFechaEvento] = useState(
    soloFecha(inicial.fechaEvento),
  );
  const [horaTexto, setHoraTexto] = useState(inicial.horaTexto ?? '');
  const [lugar, setLugar] = useState(inicial.lugar ?? '');
  const [expira, setExpira] = useState(
    esNuevo ? expiraPorDefecto() : soloFecha(inicial.expiraEn),
  );
  const [foto, setFoto] = useState<Foto | null>(inicial.imagen);
  const [imagenAlt, setImagenAlt] = useState(inicial.imagen?.alt ?? '');

  const hallazgos = useMemo(
    () =>
      revisar({
        titulo,
        cuerpoHtml: cuerpo,
        tieneImagen: foto !== null,
        imagenAlt,
      }),
    [titulo, cuerpo, foto, imagenAlt],
  );
  const listo = puedePublicar(hallazgos);

  const borrador: Anuncio = {
    ...inicial,
    plantilla,
    titulo: titulo || 'Tu título aquí',
    bajada: bajada || null,
    cuerpo,
    fechaEvento: esEvento ? aIso(fechaEvento) : null,
    horaTexto: esEvento ? horaTexto || null : null,
    lugar: esEvento ? lugar || null : null,
    etiquetas: etiquetas
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean),
    imagen: foto
      ? {
          url: foto.url,
          ancho: foto.ancho,
          alto: foto.alto,
          alt: imagenAlt,
          focoX: 0.5,
          focoY: 0.5,
        }
      : null,
  };

  const contenido = {
    id: inicial.id,
    plantilla,
    titulo,
    bajada: bajada || null,
    cuerpo,
    slug: direccion,
    etiquetas: borrador.etiquetas,
    fechaEvento: borrador.fechaEvento,
    horaTexto: borrador.horaTexto,
    lugar: borrador.lugar,
    autorPerfilId: autor || null,
    destacado,
    publicarEn: inicial.publicarEn,
    expiraEn: aIso(expira),
    imagen: foto
      ? { url: foto.url, ancho: foto.ancho, alto: foto.alto, alt: imagenAlt }
      : null,
  };
  const estado = useGuardado(JSON.stringify(contenido));
  const guardar = (publicar: boolean) =>
    estado.guardar(
      () => guardarNoticia({ ...contenido, publicar }),
      publicar ? 'Publicado. Ya se ve en el sitio.' : 'Borrador guardado.',
    );

  const campo =
    'bg-crema border-borde focus:border-azul-700 mt-2 w-full rounded-xl border-2 px-4 py-3';

  return (
    <div className="grid gap-8 lg:grid-cols-[45fr_55fr]">
      <div className="space-y-6">
        <div>
          <label htmlFor="titulo" className="text-tinta block font-semibold">
            Título
          </label>
          <input
            id="titulo"
            value={titulo}
            onChange={(e) => {
              setTitulo(e.target.value);
              if (!tocoDireccion) setDireccion(aDireccion(e.target.value));
            }}
            className={`${campo} text-[17px]`}
          />
        </div>

        <div>
          <label htmlFor="bajada" className="text-tinta block font-semibold">
            Resumen en una línea
          </label>
          <input
            id="bajada"
            value={bajada}
            onChange={(e) => setBajada(e.target.value)}
            className={campo}
          />
        </div>

        <div>
          <span className="text-tinta block font-semibold">El mensaje</span>
          <div className="mt-2">
            <EditorTexto
              valor={inicial.cuerpo}
              alCambiar={setCuerpo}
              etiqueta="El mensaje"
            />
          </div>
        </div>

        <SelectorPlantilla
          valor={plantilla}
          titulo={titulo}
          alCambiar={setPlantilla}
        />

        <SubidorImagen
          foto={foto}
          alt={imagenAlt}
          alCambiarFoto={setFoto}
          alCambiarAlt={setImagenAlt}
        />

        <div>
          <label htmlFor="autor" className="text-tinta block font-semibold">
            ¿Quién lo publica?
          </label>
          <select
            id="autor"
            value={autor}
            onChange={(e) => setAutor(e.target.value)}
            className={`${campo} bg-crema`}
          >
            <option value="">Sin firmar</option>
            {perfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="etiquetas" className="text-tinta block font-semibold">
            Etiquetas
          </label>
          <input
            id="etiquetas"
            value={etiquetas}
            onChange={(e) => setEtiquetas(e.target.value)}
            placeholder="Becas, Eventos"
            className={campo}
          />
        </div>

        <div className="border-borde bg-crema rounded-xl border p-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={esEvento}
              onChange={(e) => setEsEvento(e.target.checked)}
              className="h-6 w-6"
            />
            <span className="text-tinta font-semibold">Es un evento</span>
          </label>

          {esEvento ? (
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="fecha"
                  className="text-tinta block text-sm font-medium"
                >
                  ¿Qué día?
                </label>
                <input
                  id="fecha"
                  type="date"
                  value={fechaEvento}
                  onChange={(e) => setFechaEvento(e.target.value)}
                  className={campo}
                />
              </div>
              <div>
                <label
                  htmlFor="hora"
                  className="text-tinta block text-sm font-medium"
                >
                  ¿A qué hora?
                </label>
                {/* Texto libre, no selector de hora: los selectores en
                    teléfono son horribles y la respuesta real muchas veces
                    es "después del almuerzo". */}
                <input
                  id="hora"
                  value={horaTexto}
                  onChange={(e) => setHoraTexto(e.target.value)}
                  placeholder="3:00 pm, o «después del almuerzo»"
                  className={campo}
                />
              </div>
              <div>
                <label
                  htmlFor="lugar"
                  className="text-tinta block text-sm font-medium"
                >
                  ¿Dónde?
                </label>
                <input
                  id="lugar"
                  value={lugar}
                  onChange={(e) => setLugar(e.target.value)}
                  className={campo}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div>
          <label htmlFor="expira" className="text-tinta block font-semibold">
            Quitar de la página el:
          </label>
          <p className="text-gris mt-1 text-sm">
            Se retira solo ese día. Sigue en el archivo para quien tenga el
            enlace. Déjalo vacío si no debe caducar nunca.
          </p>
          <input
            id="expira"
            type="date"
            value={expira}
            onChange={(e) => setExpira(e.target.value)}
            className={campo}
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={destacado}
            onChange={(e) => setDestacado(e.target.checked)}
            className="h-6 w-6"
          />
          <span className="text-tinta font-semibold">
            Ponerlo primero en Noticias
          </span>
        </label>

        <details className="border-borde bg-crema rounded-xl border px-4 py-3">
          <summary className="text-gris cursor-pointer text-sm">
            Dirección de la página (avanzado)
          </summary>
          <input
            value={direccion}
            onChange={(e) => {
              setTocoDireccion(true);
              setDireccion(aDireccion(e.target.value));
            }}
            className="bg-crema border-borde mt-3 w-full rounded-lg border px-3 py-2 font-mono text-sm"
          />
        </details>

        <Semaforo hallazgos={hallazgos} />
      </div>

      <VistaPrevia>
        <div className="p-4">
          <PlantillaAnuncio
            anuncio={borrador}
            autor={perfiles.find((p) => p.id === autor) ?? null}
            fecha={fechaLarga(inicial.publicarEn)}
            escuela={escuela}
          />
        </div>
      </VistaPrevia>

      <BarraGuardado
        estado={estado}
        puedePublicar={listo}
        alGuardar={guardar}
      />
    </div>
  );
}
