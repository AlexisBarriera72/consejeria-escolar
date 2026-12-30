#!/usr/bin/env node
/**
 * Pruebas del calendario — Consejería Escolar
 *
 *   node scripts/verificar-calendario.mjs
 *
 * Un error aquí manda a alguien a una oficina cerrada. Todos los casos son
 * cosas que Google Calendar produce de verdad.
 */
import assert from 'node:assert/strict';
import { diasOcupados } from '../lib/dias-ocupados.ts';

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

const PR = `BEGIN:VTIMEZONE
TZID:America/Puerto_Rico
BEGIN:STANDARD
TZOFFSETFROM:-0400
TZOFFSETTO:-0400
TZNAME:AST
DTSTART:19700101T000000
END:STANDARD
END:VTIMEZONE`;

const ics = (...eventos) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//prueba//ES',
    PR,
    ...eventos.map(
      (e, i) =>
        `BEGIN:VEVENT\n${/^UID:/m.test(e) ? '' : `UID:${i}\n`}${e}\nEND:VEVENT`,
    ),
    'END:VCALENDAR',
  ]
    .join('\n')
    .replace(/\n/g, '\r\n');

// Un lunes.
const HOY = '2026-09-14';
const ocupados = (...eventos) =>
  diasOcupados(ics(...eventos), HOY, 14)
    .filter((d) => d.ocupado)
    .map((d) => d.fecha.slice(5));

console.log('\n  Calendario\n');

prueba('devuelve los días pedidos, empezando por hoy', () => {
  const dias = diasOcupados(ics(), HOY, 42);
  assert.equal(dias.length, 42);
  assert.equal(dias[0].fecha, HOY);
  assert.ok(dias.every((d) => !d.ocupado));
});

prueba('un evento de noche cae en su día, no en el siguiente', () => {
  // Las 9 p. m. del 15 en la isla son la 1 a. m. del 16 en UTC.
  assert.deepEqual(
    ocupados('DTSTART:20260916T010000Z\nDTEND:20260916T020000Z'),
    ['09-15'],
  );
  assert.deepEqual(
    ocupados(
      'DTSTART;TZID=America/Puerto_Rico:20260915T210000\nDTEND;TZID=America/Puerto_Rico:20260915T220000',
    ),
    ['09-15'],
  );
});

prueba('un evento de día entero ocupa su día y no el de después', () => {
  assert.deepEqual(
    ocupados('DTSTART;VALUE=DATE:20260917\nDTEND;VALUE=DATE:20260918'),
    ['09-17'],
  );
});

prueba('tres días seguidos son tres días ocupados', () => {
  assert.deepEqual(
    ocupados('DTSTART;VALUE=DATE:20260915\nDTEND;VALUE=DATE:20260918'),
    ['09-15', '09-16', '09-17'],
  );
});

prueba('lo que empezó antes de hoy y sigue, cuenta', () => {
  assert.deepEqual(
    ocupados('DTSTART;VALUE=DATE:20260910\nDTEND;VALUE=DATE:20260916'),
    ['09-14', '09-15'],
  );
});

prueba('una serie semanal se repite', () => {
  assert.deepEqual(
    ocupados(
      'DTSTART;TZID=America/Puerto_Rico:20260901T090000\nDTEND;TZID=America/Puerto_Rico:20260901T100000\nRRULE:FREQ=WEEKLY;BYDAY=TU',
    ),
    ['09-15', '09-22'],
  );
});

prueba('una serie diaria de hace años sigue contando', () => {
  // Con el tope antiguo de 500 repeticiones, desaparecía a los dos cursos.
  assert.equal(
    ocupados(
      'DTSTART;VALUE=DATE:20200101\nDTEND;VALUE=DATE:20200102\nRRULE:FREQ=DAILY',
    ).length,
    14,
  );
});

prueba('una cita movida cuenta en su día nuevo y no en el viejo', () => {
  assert.deepEqual(
    ocupados(
      'UID:s\nDTSTART;TZID=America/Puerto_Rico:20260901T090000\nDTEND;TZID=America/Puerto_Rico:20260901T100000\nRRULE:FREQ=WEEKLY;BYDAY=TU',
      'UID:s\nRECURRENCE-ID;TZID=America/Puerto_Rico:20260915T090000\nDTSTART;TZID=America/Puerto_Rico:20260917T090000\nDTEND;TZID=America/Puerto_Rico:20260917T100000',
    ),
    ['09-17', '09-22'],
  );
});

prueba('una cita cancelada no cuenta', () => {
  assert.deepEqual(
    ocupados(
      'UID:s\nDTSTART;TZID=America/Puerto_Rico:20260901T090000\nDTEND;TZID=America/Puerto_Rico:20260901T100000\nRRULE:FREQ=WEEKLY;BYDAY=TU',
      'UID:s\nSTATUS:CANCELLED\nRECURRENCE-ID;TZID=America/Puerto_Rico:20260915T090000\nDTSTART;TZID=America/Puerto_Rico:20260915T090000\nDTEND;TZID=America/Puerto_Rico:20260915T100000',
      'STATUS:CANCELLED\nDTSTART;VALUE=DATE:20260918\nDTEND;VALUE=DATE:20260919',
    ),
    ['09-22'],
  );
});

prueba('un título nunca sale de aquí', () => {
  const dias = diasOcupados(
    ics('SUMMARY:Reunión privada\nDTSTART;VALUE=DATE:20260915'),
    HOY,
    14,
  );
  assert.ok(!JSON.stringify(dias).includes('privada'));
});

console.log(`\n  ${pasadas} prueba(s) pasadas.\n`);
