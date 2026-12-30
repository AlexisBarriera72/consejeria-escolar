# Consejería Escolar

Sitio de la oficina de consejería escolar: guías, noticias y perfiles del
personal. Next.js 16 · TypeScript · Tailwind 4.

Ve a **Desarrollo local** para arrancarlo. El diseño y las decisiones del
proyecto están en `docs/`; empieza por `docs/09-DECISIONES.md`.

**Language convention:** these docs are dev-facing and written in English so the
implementation is unambiguous. Every string that a student, parent, or teacher
will ever see is quoted in Spanish and marked `ES:`. The shipped site is 100%
Spanish. Body copy is Lorem Ipsum until the district supplies real text.

## Read in this order

> **Start at [`docs/09-DECISIONES.md`](docs/09-DECISIONES.md).** It records the
> answers given on 2026-09-01 and **supersedes docs 00–08 wherever they
> conflict** — including a withdrawn database recommendation and a corrected
> legal analysis.

| Doc | What it settles |
|---|---|
| **`docs/09-DECISIONES.md`** | **Locked answers. Read first.** |
| **`docs/10-PLAN-DE-ENTREGAS.md`** | **17 sections, ~110 commits, ~18 weeks** |
| `demo/magic-link/` | Runnable auth demo — `node demo/magic-link/servidor.mjs` |
| `docs/00-PREGUNTAS.md` | ~100 open questions. **Answer the 9 BLOCKERS before any code.** |
| `docs/01-arquitectura.md` | Stack, hosting, auth, how `/edit` is actually secured |
| `docs/02-contenido.md` | Content models for Guías, Noticias, Perfiles |
| `docs/03-diseno.md` | "La Oficina" concept, palette w/ measured contrast, type, motion |
| `docs/04-panel-admin.md` | The hidden editor: draft → preview → publish |
| `docs/05-prompts-claude-design.md` | Copy-paste prompts for Claude Design |
| `docs/06-ideas.md` | The unusual suggestions — read this one for fun |
| `docs/07-accesibilidad-legal.md` | ADA Title II, PR Ley 229, FERPA/COPPA, captions |
| `docs/08-roadmap.md` | Build order, 8 phases |
| **`docs/11-GUIA-PARA-EL-PERSONAL.md`** | **Hoja para imprimir y dar al personal** |

## Three things worth knowing before you open any other file

1. **The entry gate collects nothing.** The goal was a monthly count of
   students vs. parents. That's a number, not an identity — so the name and
   email fields are gone and an anonymous counter replaces them. Full
   reporting, zero personal data. Doc 09 §1.

2. **Supabase is out.** It **pauses free projects after 7 days of inactivity**
   and needs a manual click to wake up. This site goes quiet every summer. The
   content now lives as JSON in this repo, written through the GitHub API —
   free forever, never pauses, and `git log` gives you version history for
   nothing. Doc 09 §2.

3. **The legal weight is lighter than doc 07 implies.** That doc was written
   assuming district ownership. This is a personal project, so ADA Title II,
   PR Ley 229, COPPA and FERPA don't bind it. Doc 07's checklist stays anyway —
   because blind and dyslexic students use this site, and because the day the
   school adopts it, every obligation lands at once. Doc 09 §3.

---

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # opcional hasta la Sección 11
npm run dev                  # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (falla si hay errores de tipo) |
| `npm run lint` | ESLint |
| `npm run verificar` | contraste + contenido + pruebas + fuentes + lint + tipos + build + axe. **Antes de cada commit**; GitHub lo repite en cada cambio. |
| `npm run verificar:fuentes` | Comprueba glifo a glifo que las fuentes cubren el español |
| `npm run verificar:busqueda` | Pruebas de la búsqueda sin tildes |
| `npm run verificar:calendario` | Pruebas de los días libres y ocupados (zona horaria, series, citas movidas) |
| `npm run verificar:sanear` | Pruebas del saneador de HTML |
| `npm run verificar:a11y` | axe-core sobre cada página construida |
| `npm run verificar:semaforo` | Pruebas del semáforo de accesibilidad |
| `npm run semilla` | Regenera contenido/preguntas.json y noticias.json |
| `npm run format` | Prettier sobre todo el proyecto |
| `npm run demo:acceso` | El demo de enlace mágico, en el puerto 4321 |

### Stack

Next.js 16 (App Router) · React 19 · TypeScript 6 · Tailwind 4 · Node 24

Tailwind 4 configura el tema **en CSS**, dentro de `@theme` en
`app/globals.css`. No hay `tailwind.config.js` y no debe haberlo.

En Next 16 `next lint` ya no existe y la clave `eslint` de `next.config.ts`
tampoco: el build **no** corre ESLint. Por eso `npm run verificar` los
encadena a mano — es fácil creer que el build te cubre cuando no lo hace.

### Estado

| Sección | Estado |
|---|---|
| 0 · Documentos de planificación | ✅ `v0.1.0` |
| 1 · Andamiaje | ✅ |
| 2 · Sistema de diseño | ✅ |
| 3 · Tipos y datos de prueba | ✅ `v0.2.0` |
| 4 · Portal de entrada | ✅ |
| 5 · Página principal | ✅ |
| 6 · ConsejeRed | ✅ `v0.3.0` |
| 7 · Preguntas y Guías | ✅ |
| 8 · Noticias | ✅ |
| 9 · Las ocho plantillas | ✅ `v0.4.0` |
| 10 · Accesibilidad, pase 1 | ✅ |
| 11 · Contenido y acceso | ✅ |
| 12 · Panel: Guías | ✅ |
| 13 · Panel: Noticias | ✅ |
| 14 · Panel: Perfiles, papelera, estadísticas | ✅ |
| 15 · Calendario (el Modo Calma se retiró) | ✅ |
| 16 · PWA y lanzamiento | ✅ `v1.0.0` |
