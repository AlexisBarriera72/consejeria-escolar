#!/usr/bin/env node
/**
 * Verificador de tildes — Consejería Escolar
 * ==========================================
 *
 *   node scripts/verificar-fuentes.mjs
 *
 * Abre los archivos de fuente que el sitio sirve DE VERDAD (los paquetes de
 * Fontsource que carga app/fuentes.ts) y les lee la tabla `cmap` para
 * comprobar, glifo por glifo, que traen todo lo que el español necesita.
 *
 * No basta con mirar los "subsets" declarados: una fuente puede decir `latin`
 * y no dibujar la Ñ mayúscula. Pasa mucho en las manuscritas, que se diseñan
 * en inglés y nunca se prueban en español.
 *
 * Antes las descargaba de Google. Eso comprobaba OTRO archivo, exigía red, e
 * incluía tres familias que el sitio nunca llegó a usar.
 */

import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

// La lista sale del propio código: añadir una fuente allí la añade aquí.
const ARCHIVOS = [
  ...readFileSync('app/fuentes.ts', 'utf8').matchAll(
    /node_modules\/(@fontsource-variable\/[^'"]+\.woff2)/g,
  ),
].map((m) => m[1]);
if (ARCHIVOS.length === 0) {
  console.error('  No se encontró ninguna fuente en app/fuentes.ts.');
  process.exit(1);
}

/** Todo lo que el español necesita y el inglés no. */
const REQUERIDOS = [
  ['á', 0x00e1],
  ['é', 0x00e9],
  ['í', 0x00ed],
  ['ó', 0x00f3],
  ['ú', 0x00fa],
  ['ü', 0x00fc],
  ['ñ', 0x00f1],
  ['Á', 0x00c1],
  ['É', 0x00c9],
  ['Í', 0x00cd],
  ['Ó', 0x00d3],
  ['Ú', 0x00da],
  ['Ü', 0x00dc],
  ['Ñ', 0x00d1],
  ['¿', 0x00bf],
  ['¡', 0x00a1],
];

/**
 * Saca la tabla `cmap` de un WOFF2.
 *
 * El formato es una cabecera, un índice de tablas y todas las tablas juntas
 * comprimidas con Brotli. `cmap` nunca lleva la transformación especial de
 * WOFF2 (esa es solo de los dibujos), así que basta con saber dónde cae.
 */
function cmapDe(woff2) {
  if (woff2.toString('latin1', 0, 4) !== 'wOF2') throw new Error('no es WOFF2');
  const numTablas = woff2.readUInt16BE(12);
  const comprimido = woff2.readUInt32BE(20);
  let p = 48;
  const base128 = () => {
    let n = 0;
    for (let i = 0; i < 5; i++) {
      const b = woff2[p++];
      n = n * 128 + (b & 0x7f);
      if (!(b & 0x80)) return n;
    }
    throw new Error('índice de tablas ilegible');
  };

  let desde = 0;
  let cmap = null;
  for (let i = 0; i < numTablas; i++) {
    const marca = woff2[p++];
    const tipo = marca & 0x3f;
    const version = marca >> 6;
    let etiqueta = null;
    if (tipo === 63) {
      etiqueta = woff2.toString('latin1', p, p + 4);
      p += 4;
    }
    const original = base128();
    // 10 y 11 son glyf y loca: para ellas, transformada es la versión 0.
    const transformada =
      tipo === 10 || tipo === 11 ? version !== 3 : version !== 0;
    const largo = transformada ? base128() : original;
    if (tipo === 0 || etiqueta === 'cmap') cmap = [desde, desde + largo];
    desde += largo;
  }
  if (!cmap) throw new Error('sin tabla cmap');
  return brotliDecompressSync(woff2.subarray(p, p + comprimido)).subarray(
    ...cmap,
  );
}

/** Lee la tabla cmap y devuelve el conjunto de codepoints con glifo real. */
function codepointsDe(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const cmapOff = 0;

  // Escoger la mejor subtabla: Unicode BMP (3,1) o Unicode completo (3,10).
  const numSub = dv.getUint16(cmapOff + 2);
  let mejor = null;
  let mejorPuntaje = -1;
  for (let i = 0; i < numSub; i++) {
    const rec = cmapOff + 4 + i * 8;
    const plataforma = dv.getUint16(rec);
    const encoding = dv.getUint16(rec + 2);
    const off = cmapOff + dv.getUint32(rec + 4);
    let puntaje = -1;
    if (plataforma === 3 && encoding === 10) puntaje = 3;
    else if (plataforma === 3 && encoding === 1) puntaje = 2;
    else if (plataforma === 0) puntaje = 1;
    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = off;
    }
  }
  if (mejor === null) throw new Error('sin subtabla unicode');

  const cps = new Set();
  const formato = dv.getUint16(mejor);

  if (formato === 4) {
    const segX2 = dv.getUint16(mejor + 6);
    const seg = segX2 / 2;
    const finOff = mejor + 14;
    const inicioOff = finOff + segX2 + 2;
    const deltaOff = inicioOff + segX2;
    const rangoOff = deltaOff + segX2;

    for (let s = 0; s < seg; s++) {
      const fin = dv.getUint16(finOff + s * 2);
      const inicio = dv.getUint16(inicioOff + s * 2);
      const delta = dv.getInt16(deltaOff + s * 2);
      const rango = dv.getUint16(rangoOff + s * 2);
      if (inicio === 0xffff) continue;

      for (let c = inicio; c <= fin && c !== 0x10000; c++) {
        let glifo;
        if (rango === 0) {
          glifo = (c + delta) & 0xffff;
        } else {
          const p = rangoOff + s * 2 + rango + (c - inicio) * 2;
          if (p + 1 >= buf.byteLength) continue;
          glifo = dv.getUint16(p);
          if (glifo !== 0) glifo = (glifo + delta) & 0xffff;
        }
        if (glifo !== 0) cps.add(c);
      }
    }
  } else if (formato === 12) {
    const nGrupos = dv.getUint32(mejor + 12);
    for (let g = 0; g < nGrupos; g++) {
      const rec = mejor + 16 + g * 12;
      const inicio = dv.getUint32(rec);
      const fin = dv.getUint32(rec + 4);
      const glifo = dv.getUint32(rec + 8);
      if (glifo === 0) continue;
      for (let c = inicio; c <= fin; c++) cps.add(c);
    }
  } else {
    throw new Error(`formato cmap ${formato} no soportado`);
  }

  return cps;
}

const resultados = [];

for (const archivo of ARCHIVOS) {
  const familia = archivo.split('/').pop().replace('-latin-wght', '');
  try {
    const cps = codepointsDe(cmapDe(readFileSync(`node_modules/${archivo}`)));
    const faltan = REQUERIDOS.filter(([, cp]) => !cps.has(cp)).map(
      ([ch]) => ch,
    );
    resultados.push({ familia, faltan, glifos: cps.size, error: null });
  } catch (e) {
    resultados.push({ familia, faltan: null, glifos: 0, error: e.message });
  }
}

console.log('\n  Verificación de tildes — ¿Cómo estás, Señor Núñez? ¡ÁÉÍÓÚ!\n');
console.log(
  '  ' + 'familia'.padEnd(34) + 'glifos'.padStart(7) + '   resultado',
);
console.log('  ' + '-'.repeat(62));

let fallos = 0;
for (const r of resultados) {
  let estado;
  if (r.error) {
    estado = `ERROR: ${r.error}`;
    fallos++;
  } else if (r.faltan.length === 0) {
    estado = 'completa';
  } else {
    estado = `FALTAN: ${r.faltan.join(' ')}`;
    fallos++;
  }
  console.log(
    '  ' + r.familia.padEnd(34) + String(r.glifos).padStart(7) + '   ' + estado,
  );
}

console.log('');
if (fallos > 0) {
  console.log(`  ${fallos} fuente(s) no sirven para español. No las uses.\n`);
  process.exit(1);
}
console.log('  Todas las fuentes cubren el español.\n');
