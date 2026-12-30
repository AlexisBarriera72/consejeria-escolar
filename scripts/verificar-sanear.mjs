#!/usr/bin/env node
/**
 * Pruebas del saneador de HTML — Consejería Escolar
 *
 *   npm run verificar:sanear
 *
 * Lo que se escribe en el panel acaba en el navegador de un estudiante. Esto
 * comprueba las dos mitades: que lo peligroso no pasa, y que lo que hace el
 * editor de verdad (negrita, listas, enlaces) sale intacto.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sanear } from '../lib/sanear.ts';

let pasadas = 0;
const prueba = (nombre, fn) => {
  try {
    fn();
    pasadas++;
    console.log(`  ✓ ${nombre}`);
  } catch (e) {
    console.log(`  ✗ ${nombre}\n      ${e.message}`);
    process.exitCode = 1;
  }
};

console.log('\n  Saneador de HTML\n');

prueba('quita scripts, con su contenido', () => {
  assert.equal(sanear('<p>hola</p><script>alert(1)</script>'), '<p>hola</p>');
});
prueba('quita etiquetas y atributos que ejecutan código', () => {
  assert.equal(sanear('<img src=x onerror=alert(1)>'), '');
  assert.equal(sanear('<p onclick="alert(1)">hola</p>'), '<p>hola</p>');
  assert.equal(sanear('<iframe src="https://x.test"></iframe>'), '');
});
prueba('quita los enlaces javascript: y data:, disfrazados o no', () => {
  for (const href of [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' java\tscript:alert(1)',
    'data:text/html,<b>x</b>',
  ]) {
    assert.ok(!/href/.test(sanear(`<a href="${href}">x</a>`)), href);
  }
});
prueba('conserva lo que produce el editor', () => {
  const bueno =
    '<p>Trae <strong>tu</strong> <em>copia</em>.<br />Gracias</p><ul><li><p>uno</p></li></ul><ol><li><p>dos</p></li></ol><p><a href="https://www.upr.edu">UPR</a> <a href="mailto:a@b.test">correo</a> <a href="/guias">guías</a></p>';
  assert.equal(sanear(bueno), bueno);
});
prueba('protege los enlaces que abren otra pestaña', () => {
  assert.match(
    sanear('<a target="_blank" href="https://a.test">x</a>'),
    /rel="noopener noreferrer"/,
  );
});
prueba('sanear dos veces da lo mismo que una', () => {
  const x = sanear('<p>5 &lt; 6 &amp; más</p>');
  assert.equal(sanear(x), x);
});
prueba('el contenido que ya hay pasa sin cambiar', () => {
  const leer = (n) => JSON.parse(readFileSync(`contenido/${n}.json`, 'utf8'));
  for (const h of [
    ...leer('preguntas').map((p) => p.respuesta),
    ...leer('noticias').map((a) => a.cuerpo),
    ...leer('perfiles').map((p) => p.bio),
  ])
    assert.equal(sanear(h), h);
});

console.log(`\n  ${pasadas} prueba(s) pasadas.\n`);
