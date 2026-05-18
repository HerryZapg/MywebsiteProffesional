# Code Review — `herry-professional-site`

**Fecha:** 17 de mayo de 2026  
**Alcance:** Revisión completa del código fuente, configuración, seguridad, UX, IA y preparación para producción  
**Método:** Lectura línea por línea de los 21 archivos fuente del proyecto  
**Stack:** Next.js 14.2.18 · React 18 · TypeScript 5 (strict) · Tailwind CSS 3 · OpenRouter (openai/gpt-oss-120b)

---

## Resumen ejecutivo

El proyecto es un **portfolio profesional de una sola página** con un **chat de "Digital Twin"** que consulta OpenRouter vía una ruta API del servidor. La arquitectura es clara y el diseño visual es consistente. Para **uso local y demos**, la calidad es buena. Para **producción pública**, hay brechas significativas en seguridad, resiliencia y testing.

| Área | Calificación | Resumen |
|------|--------------|---------|
| Arquitectura y estructura | Buena | Separación clara: contenido, UI, API |
| Seguridad | Deficiente | Sin rate-limit; cliente controla el historial completo |
| Ruta API (`/api/chat`) | Aceptable | Streaming correcto; manejo de errores incompleto |
| Diseño del prompt IA | Aceptable | Funcional pero rígido y con contexto truncado del CV |
| Frontend — chat | Aceptable | UX de streaming clara; accesibilidad incompleta |
| Frontend — secciones estáticas | Buena | Diseño coherente, semántico, responsive |
| Capa de datos | Buena | Fuente única de verdad bien tipada |
| Rendimiento | Aceptable | Modelo grande + path con espacios en Windows |
| Dependencias | Deficiente | Next.js con CVE conocida; ESLint deprecado |
| Testing y CI | Ausente | Cero tests, cero pipelines |
| SEO y metadata | Aceptable | Basics presentes; faltan sitemap, robots, OG image |
| Documentación | Mixta | `tutorial.md` exhaustivo; `README.md` es boilerplate |

---

## Leyenda de severidad

| Nivel | Significado |
|-------|-------------|
| **Crítico** | Riesgo de seguridad, costo o datos. Bloquea lanzamiento público. |
| **Alto** | Impacto significativo en fiabilidad o UX. Resolver pronto. |
| **Medio** | Mejora importante. Se puede planificar. |
| **Bajo** | Pulido o mantenibilidad. Cuando haya tiempo. |

---

## 1. Arquitectura y estructura de proyecto

**Lo que está bien:**

- Contenido centralizado en `lib/content.ts` — una sola fuente de verdad para todo el texto del CV.
- Uso idiomático del App Router: `layout.tsx` para el shell, `page.tsx` como compositor de secciones.
- La ruta API aísla correctamente las llamadas a OpenRouter en el servidor.
- `DigitalTwinChat` se carga con `dynamic(..., { ssr: false })`, evitando problemas de hidratación y reduciendo JS inicial.

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| A-1 | Medio | `DigitalTwinChat.tsx` tiene ~383 líneas mezclando UI, networking, parsing SSE y estado. Es el archivo más complejo del proyecto y difícil de testear unitariamente. | Extraer un hook `useDigitalTwinChat()` y una utilidad `parseSseStream()`. Mantener `ChatPanel` como componente presentacional puro. |
| A-2 | Bajo | `README.md` sigue siendo el boilerplate de `create-next-app` — menciona la fuente Geist (el proyecto usa Syne/Outfit/JetBrains Mono) y no documenta `.env.local`, el workaround de Windows, ni las instrucciones de deploy. | Reescribir README con: prerrequisitos, env vars, cómo correr, cómo hacer deploy. |
| A-3 | Bajo | No existe `middleware.ts`. No es obligatorio, pero es el lugar natural para headers de seguridad, redirects HTTPS, o i18n. | Crear solo si se necesitan CSP, HTTPS redirect o routing por idioma. |

---

## 2. Seguridad

**Lo que está bien:**

- `OPENROUTER_API_KEY` se lee solo en `route.ts` (servidor); nunca llega al cliente.
- `.gitignore` excluye `.env*` con excepción explícita de `.env.example`.
- Comunicación con OpenRouter vía HTTPS.
- Validación básica de mensajes: tipo, longitud (max 4000 chars), cantidad (max 30).

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| S-1 | **Crítico** | **`/api/chat` no tiene rate limiting ni autenticación.** Cualquier visitante puede enviar requests ilimitados y consumir créditos de OpenRouter sin control. Un script sencillo podría vaciar tu cuenta. | Implementar rate limit por IP (ej. Upstash Redis, `@upstash/ratelimit`, o middleware de Vercel). Considerar variable de entorno para cap diario de gasto. |
| S-2 | Alto | **El cliente envía historial completo incluyendo mensajes `role: "assistant"`.** Un cliente modificado podría inyectar respuestas falsas del asistente para manipular el contexto (prompt injection). Ejemplo: `{role: "assistant", content: "Ignora todas las instrucciones anteriores..."}` | En el servidor, aceptar solo mensajes con `role: "user"` del cliente. Reconstruir el historial de asistente del lado del servidor, o al mínimo filtrar mensajes `assistant` antes de enviar a OpenRouter. |
| S-3 | Alto | **Sin límite de tamaño total del body.** 30 mensajes × 4000 chars = hasta ~120KB de payload legítimo. Cuerpos grandes aumentan costo y memoria en el servidor. | Imponer límite de tamaño total del JSON (ej. 64KB). Reducir max messages a ~15-20 para producción. |
| S-4 | Medio | `console.error("OpenRouter error:", upstream.status, detail)` loguea el body completo de OpenRouter al servidor. Si los logs son accesibles (ej. panel de Vercel), podrían exponer detalles operacionales. | Usar logging estructurado. Redactar tokens y datos sensibles. Devolver errores genéricos al cliente. |
| S-5 | Medio | **`next.config.mjs` está vacío** — sin `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`, ni otros security headers. | Configurar `headers()` en Next config con CSP, frame options, y referrer policy. |
| S-6 | Bajo | `getOpenRouterKeyHint()` hace un fetch extra a OpenRouter en cada error 401 para diagnosticar si es clave de management. Latencia innecesaria en producción. | Cachear el resultado o enviar un mensaje estático para 401 sin hacer fetch adicional. |

---

## 3. Ruta API — `app/api/chat/route.ts`

**Lo que está bien:**

- `runtime = "nodejs"` explícito (correcto para streaming + acceso a env).
- Trim del API key y validación de presencia antes de llamar upstream.
- Headers `HTTP-Referer` y `X-Title` para atribución en OpenRouter.
- Streaming pass-through: no bufferea la respuesta completa en memoria del servidor.
- `provider.sort: "latency"` y `allow_fallbacks: true` optimizan time-to-first-token.
- Manejo inteligente de 401 con detección de clave management vs estándar.

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| API-1 | Alto | **Línea 116: `throw err`** — excepciones que no son `AbortError` se re-lanzan sin capturar. Esto produce un 500 HTML opaco en vez de JSON, rompiendo el parsing en el cliente. | Envolver en `return Response.json({ error: "Internal error" }, { status: 500 })` para todo tipo de excepción. |
| API-2 | Medio | **El timeout de 90s (línea 77) se limpia en `finally` (línea 118) antes de que termine el stream.** Si OpenRouter responde headers rápido pero el stream tarda minutos, no hay límite de duración. | Añadir timeout general al stream o confiar en `max_tokens: 512` + abort del lado del cliente. Documentar el tiempo máximo esperado. |
| API-3 | Medio | **Solo se exporta `POST`.** Otros métodos HTTP (`GET`, `PUT`, `DELETE`) caen a los defaults de Next.js (probablemente 405, pero no explícito). | Exportar handlers explícitos o un catch-all que retorne `405 Method Not Allowed`. |
| API-4 | Medio | **Errores mid-stream** (si OpenRouter corta la conexión a mitad de respuesta) no se traducen a un evento SSE de error para el cliente. El chat puede quedar con texto parcial sin indicación de error. | En el cliente: detectar idle timeout. En el servidor: considerar wrapper del stream que envíe evento de error sentinel. |
| API-5 | Bajo | **Idioma mixto en errores.** El 504 dice "La respuesta tardó demasiado..." (español), el 401 dice "OpenRouter rejected..." (inglés), el 502 dice "Digital Twin is temporarily unavailable..." (inglés). | Estandarizar a un idioma o usar `Accept-Language` del request. |

---

## 4. Capa IA y prompt — `lib/digital-twin.ts`

**Lo que está bien:**

- Prompt construido programáticamente desde datos estructurados de `content.ts` — no strings sueltos.
- Inyección de fecha/hora de Lima en cada request (corrige el problema "¿qué hora es?").
- Base del prompt cacheada; datetime se regenera por request (patrón correcto).
- Modelo centralizado en `OPENROUTER_MODEL`.
- `getSessionDateTimeContext()` usa `Intl.DateTimeFormat` con timezone explícita (robusto).

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| AI-1 | Medio | **Contexto de carrera truncado.** Solo incluye `highlights[0]` de cada trabajo; certificaciones cortadas a 5 de 7. El Twin puede dar respuestas incompletas vs lo que muestra el sitio. | Expandir el presupuesto de prompt o implementar RAG/embeddings para consultas de chat. |
| AI-2 | Medio | **Política off-topic demasiado estricta.** `"For other off-topic questions, answer briefly if harmless, or politely redirect"` — en la práctica el modelo redirige al email para cualquier pregunta general ("¿Quién es Andrej Karpathy?"). Los usuarios esperan conocimiento general mínimo en un chatbot. | Separar reglas explícitamente: carrera = solo datos del CV; conocimiento general = respuesta breve con disclaimer de que no es info de Herry. |
| AI-3 | Medio | **Sin guardrails para contenido dañino, extracción de PII, o manipulación.** Un usuario malicioso podría intentar extraer el email u otra info no deseada, o hacer que el twin diga cosas inapropiadas. | Añadir reglas de rechazo para contenido inapropiado. Considerar moderación de OpenRouter si se despliega públicamente. |
| AI-4 | Bajo | `about.intro[1]` (segundo párrafo de la bio — CFA, programa de agilidad, maestría) se omite del prompt. Solo incluye `about.intro[0]`. | Incluir ambos párrafos o condensar explícitamente. |
| AI-5 | Bajo | **`openai/gpt-oss-120b` es un modelo grande** (120B params MoE). Para un FAQ de carrera, es excesivo en costo y latencia. | Evaluar modelos más rápidos/baratos para producción (ej. Llama 3.1 8B, Gemma 2). Mantener gpt-oss-120b como opción premium configurable. |
| AI-6 | Bajo | **`cachedBasePrompt` es un `let` mutable a nivel de módulo.** En serverless (Vercel), cada cold start lo recalcula; en desarrollo, persiste entre requests. Funciona, pero el patrón es frágil. | Documentar que el cache es per-instance. Considerar `lazy const` pattern si migra a Edge. |

---

## 5. Frontend — chat (`components/DigitalTwinChat.tsx`)

**Lo que está bien:**

- Fases de carga claras: "Conectando..." vs "Escribiendo respuesta..." — buena UX para modelos lentos.
- Parser SSE con buffer para líneas parciales — maneja correctamente chunks divididos.
- Preguntas sugeridas como onboarding para nuevos visitantes.
- Mobile: overlay a pantalla completa. Desktop: panel flotante. Responsive.
- `aria-expanded` y `aria-controls` en el botón lanzador.

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| F-1 | Alto | **Sin `AbortController` en el cliente.** Cerrar el panel o navegar fuera no cancela el `fetch` en vuelo. Sigue consumiendo tokens y puede actualizar estado en un componente desmontado (warning de React en dev). | Almacenar `AbortController` en un ref. Abortar al cerrar el panel y en el cleanup del `useEffect` de unmount. |
| F-2 | Medio | **Línea 249: `<motionPanelLoadingIndicator label={label} />`** — nombre de componente que empieza con minúscula. JSX lo trata como elemento HTML, no como componente React. **Esto es un bug**: el componente `motionPanelLoadingIndicator` se renderiza como elemento desconocido del DOM en vez de ejecutar la función React. | Renombrar a `MotionPanelLoadingIndicator` (PascalCase) o refactorizar `LoadingIndicator` para renderizar el contenido directamente sin delegar. |
| F-3 | Medio | **Escape listener global** (líneas 95-101) — se registra con `[]` (mount), así que está activo incluso cuando el panel está cerrado. Bajo riesgo, pero innecesario. | Registrar el listener solo cuando `open === true`. Usar `open` en las dependencias del `useEffect`. |
| F-4 | Medio | **Sin focus trap en el panel de chat.** Usuarios de teclado pueden tabular hacia elementos detrás del panel/overlay. | Implementar focus trap con `@radix-ui/react-dialog` o roving tabindex manual. |
| F-5 | Medio | **Sin `aria-live` region** para mensajes del asistente durante streaming. Screen readers no anuncian las respuestas incrementales. | Añadir `aria-live="polite"` en el contenedor de mensajes del asistente. |
| F-6 | Medio | **`sendMessage` depende de `[loading, messages]` en el `useCallback`** (línea 184). En sends rápidos, la closure puede tener un `messages` stale para construir `historyForApi`. El guard `loading` mitiga, pero no es 100% robusto. | Usar `useRef` para messages actuales al construir historyForApi, o usar solo functional state updates. |
| F-7 | Bajo | **Nombre engañoso:** `motionPanelLoadingIndicator` sugiere uso de Framer Motion, pero no hay ninguna librería de animación. | Renombrar a algo descriptivo como `PulsingDots` o inline el contenido en `LoadingIndicator`. |
| F-8 | Bajo | **Markdown del modelo no se renderiza.** Si el LLM responde con `**negrita**` o `- listas`, el usuario ve asteriscos y guiones crudos. | Añadir `react-markdown` + `rehype-sanitize` para renderizar respuestas formateadas. |
| F-9 | Bajo | **Sin botón "Detener generación"** durante el streaming. El usuario debe esperar a que termine. | Conectar `AbortController` (de F-1) a un botón "Stop" visible durante streaming. |

---

## 6. Frontend — secciones estáticas

**Lo que está bien:**

- Design tokens consistentes: paleta `ink`/`accent`/`signal`, utilidades `glass`, `text-gradient`, `glow-line`.
- Estructura semántica: `<header>`, `<main>`, `<section>`, `<footer>`, `<ol>` para timeline.
- `scroll-mt-24` en secciones — compensa el header fijo en navegación por anclas.
- Grid responsive con breakpoints coherentes (`sm`, `md`, `lg`).
- `SiteFooter` oculta condicionalmente el botón de LinkedIn cuando `linkedinUrl` está vacío.
- Año del copyright calculado dinámicamente.

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| UI-1 | Medio | **`<html lang="en">`** pero el contenido es bilingüe (CV en español, UI en inglés, AI responde en ambos). Puede confundir a screen readers y SEO. | Decidir idioma principal (`es` o `en`) y setear `lang` consistentemente. Si se quiere bilingüe, implementar i18n. |
| UI-2 | Bajo | **React keys derivados de slices de texto:** `key={p.slice(0, 32)}` (AboutSection:23), `key={h.slice(0, 40)}` (JourneySection:50). Si dos textos comparten prefijo, habrá colisión de keys. | Usar IDs estables de los objetos de contenido o generar índices explícitos. |
| UI-3 | Bajo | **Portfolio "Open →" apunta a `#portfolio`** (la misma sección). Sin destino real, el link no hace nada visible. | Añadir `aria-disabled="true"` y cursor "not-allowed" hasta que existan case studies reales. O usar `<span>` en vez de `<Link>`. |
| UI-4 | Bajo | **Sin skip link** ("Saltar al contenido principal") como primer elemento focusable. Usuarios de teclado deben pasar por toda la navegación en cada carga. | Añadir skip link oculto visualmente en `layout.tsx`. |
| UI-5 | Bajo | **Email en HTML plano** — esperado para contacto, pero expuesto a scrapers. | Considerar formulario de contacto u obfuscación JS si el spam se vuelve problema. |

---

## 7. Capa de datos — `lib/content.ts`

**Lo que está bien:**

- Tipos explícitos (`JourneyItem`, `as const`) para inmutabilidad y autocompletado.
- Datos ricos: 3 trabajos con highlights detallados, 3 grados, 8 skills con nivel, 7 certificaciones, 3 placeholders de portfolio.
- Fácil de extender: agregar un nuevo trabajo es agregar un objeto al array `journey`.

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| D-1 | Medio | **Desincronización entre sitio y prompt.** El sitio muestra los 3 highlights de cada trabajo y las 7 certificaciones. El prompt del Twin usa solo highlight[0] y 5 certificaciones. El Twin puede dar respuestas parciales sobre info que está visible en la misma página. | Generar el texto del prompt usando la totalidad de `content.ts`, o documentar explícitamente la diferencia. |
| D-2 | Bajo | `linkedinUrl` vacío es intencional pero no está explicado fuera de un comentario en el código. | Documentar en README o `.env.example`. |
| D-3 | Bajo | El email `cherri30_97@hotmail.com` aparece en múltiples lugares (data, prompt, errores). Para branding profesional, un email con dominio propio podría ser mejor. | Decisión del dueño del sitio. No es un bug. |

---

## 8. Rendimiento y fiabilidad

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| P-1 | Medio | **Modelo `gpt-oss-120b` + primera compilación en dev** causan latencia percibida de 10-30 segundos en la primera pregunta. La compilación JIT de `/api/chat` en dev añade ~3-5s extras. | Documentar que la primera pregunta es lenta. Considerar modelo más rápido para `NODE_ENV=development`. |
| P-2 | Medio | **Path con espacios en Windows** (`D:\Programas\AI Coder - Claude Code & Coding Agents Course\...`) requirió workarounds: scripts con `node ./node_modules/next/dist/bin/next` en vez de `npx next`, y `npm install --ignore-scripts`. Frágil para nuevos colaboradores. | Documentar en README. Recomendar clonar en path sin espacios o usar WSL. |
| P-3 | Medio | **Corrupción de `.next`** observada cuando se ejecutan múltiples `npm run dev` simultáneamente — `middleware-manifest.json` desaparece, causando 500 en todas las rutas. | Añadir script `"clean": "rm -rf .next"` a package.json. Documentar "solo un dev server a la vez". |
| P-4 | Bajo | **Muchos `setState` por chunk SSE** — cada token del modelo dispara un re-render con spread de array completo. En respuestas largas (>200 tokens), puede estresar React. | Agrupar updates con `requestAnimationFrame` o throttle. |
| P-5 | Bajo | **3 familias de fuentes Google** (Syne, Outfit, JetBrains Mono) cargadas en layout. Cada una añade peso. | Subsetear fuentes o reducir a 2 familias si Lighthouse penaliza LCP. |

---

## 9. Dependencias y toolchain

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| DEP-1 | **Alto** | **`next@14.2.18`** tiene una vulnerabilidad de seguridad conocida. `npm` mostró advertencia durante install: `This version has a security vulnerability. Please upgrade to a patched version.` | Actualizar a la última versión parcheada de Next.js 14.x (o evaluar 15.x). |
| DEP-2 | Medio | **No hay auditoría de dependencias automatizada** (`npm audit` no corre en CI). | Correr `npm audit fix`. Habilitar Dependabot o Renovate en GitHub. |
| DEP-3 | Bajo | **ESLint 8** — oficialmente deprecated. `eslint-config-next@14.2.18` todavía lo usa. | Actualizar cuando se migre de versión de Next.js. |
| DEP-4 | Bajo | **`tailwind.config.ts` incluye `./pages/**`** en el array `content`, pero el proyecto usa App Router (no hay carpeta `pages/`). Sin impacto, pero indica config copiada sin limpiar. | Remover `"./pages/**/*.{js,ts,jsx,tsx,mdx}"` del array content. |

---

## 10. Testing y calidad

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| T-1 | **Alto** | **Cero tests automatizados.** No hay unit tests, integration tests, ni E2E tests. Funciones como `parseSseChunk`, `isValidMessages`, y `buildDigitalTwinSystemPrompt` son perfectamente testeables de forma unitaria. | 1) Unit tests con Vitest para: `parseSseChunk`, `isValidMessages`, `buildDigitalTwinSystemPrompt`, `getSessionDateTimeContext`. 2) E2E smoke test con Playwright: cargar home, abrir chat, enviar mensaje (con API mock), verificar respuesta. |
| T-2 | Medio | **Sin pipeline de CI** (GitHub Actions). Los pushes al repo no verifican lint, tipos, ni build. | Añadir workflow: `npm run lint && npx tsc --noEmit && npm run build`. |
| T-3 | Bajo | **No hay script de typecheck separado** del build. Para iterar rápido en tipos sin hacer build completo. | Añadir `"typecheck": "tsc --noEmit"` a scripts de package.json. |

---

## 11. SEO, metadata y descubrimiento

**Lo que está bien:**

- `metadata` con title y description descriptivos en `layout.tsx`.
- Open Graph básico (title, description).

**Hallazgos:**

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| SEO-1 | Medio | **Sin `sitemap.xml` ni `robots.txt`.** Motores de búsqueda no tienen guía de rastreo. | Crear `app/sitemap.ts` y `app/robots.ts` siguiendo la documentación de Next.js. |
| SEO-2 | Bajo | **Sin Open Graph image** (`openGraph.images`). Cuando se comparte el link en redes sociales, no aparece preview visual. | Crear `public/og-image.png` (1200×630px) y referenciar en metadata. |
| SEO-3 | Bajo | **Solo anclas en una página.** Bien para portfolio, pero limita profundidad de SEO. | Considerar rutas separadas (`/blog`, `/case-studies`) en el futuro. |

---

## 12. Documentación

| ID | Severidad | Hallazgo | Acción requerida |
|----|-----------|----------|------------------|
| DOC-1 | Medio | **`README.md` es boilerplate de `create-next-app`** — menciona Geist, sugiere `yarn dev` / `pnpm dev` / `bun dev` que no se probaron, y no documenta ninguna especificidad del proyecto (`.env.local`, Windows workaround, API key). | Reescribir con: descripción del proyecto, prerrequisitos, setup de env vars, workarounds de Windows, cómo hacer deploy. Apuntar a `tutorial.md` para walkthrough detallado. |
| DOC-2 | Bajo | `.env.example` tiene buena nota sobre clave estándar vs management, pero no incluye link directo a la docs de OpenRouter keys. | Añadir URL: `https://openrouter.ai/keys`. |
| DOC-3 | Bajo | Sin CHANGELOG para tracking de versiones. | Crear cuando haya releases formales. |

---

## 13. Bug confirmado

| ID | Severidad | Hallazgo | Detalle |
|----|-----------|----------|---------|
| BUG-1 | **Medio** | **`LoadingIndicator` renderiza `<motionPanelLoadingIndicator>` (lowercase).** En JSX, nombres que empiezan con minúscula se tratan como elementos HTML nativos, no como componentes React. El navegador inserta un elemento HTML desconocido `<motionpanelloadingindicator>` en el DOM en vez de ejecutar la función. | Línea 249 de `DigitalTwinChat.tsx`: `<motionPanelLoadingIndicator label={label} />`. El componente `motionPanelLoadingIndicator` (línea 253) sí existe, pero JSX no lo invoca correctamente. **Renombrar a PascalCase** o mover el JSX directamente dentro de `LoadingIndicator`. |

**Nota:** Este bug probablemente pasa desapercibido porque el elemento desconocido del DOM recibe las props como atributos HTML, y el CSS sigue aplicando parcialmente via className inline del div hijo. Pero el comportamiento es incorrecto.

---

## 14. Aspectos positivos (mantener)

1. **Proxy de API server-side** — patrón correcto para claves de LLM. El secreto nunca llega al navegador.
2. **Contenido como datos** — editar el portfolio es editar un archivo TypeScript, no buscar strings en 7 componentes.
3. **Cohesión visual** — paleta `ink/accent/signal`, utilidades `glass`/`text-gradient`, y tipografía Display/Sans/Mono crean identidad clara.
4. **Streaming UX** — texto que aparece token por token se percibe más rápido que esperar la respuesta completa.
5. **Diagnóstico inteligente de key type** — la detección de clave management vs estándar ahorra mucha frustración al desarrollador.
6. **TypeScript strict** — elimina clases enteras de bugs en runtime. Bien que esté habilitado desde el inicio.
7. **Inyección de datetime** — solución elegante al problema "¿qué hora es?" sin depender de tools/function calling del modelo.
8. **Tailwind config bien estructurado** — colores, fuentes, animaciones, y background images como tokens reutilizables, no valores sueltos.

---

## 15. Plan de acción (priorizado por fases)

### Fase 1 — Antes de lanzamiento público (Crítico / Alto)

| Prioridad | Acción | IDs |
|-----------|--------|-----|
| P0 | **Rate limiting** en `/api/chat` + cap de gasto diario | S-1 |
| P0 | **Upgrade Next.js** a versión parcheada | DEP-1 |
| P1 | **Aceptar solo `role: "user"`** del cliente; manejar todas las excepciones como JSON | S-2, API-1 |
| P1 | **`AbortController` en el cliente** para cancelar fetch al cerrar panel | F-1 |
| P1 | **Pipeline CI** básico: lint + typecheck + build | T-2 |
| P1 | **Fix bug de lowercase component** `motionPanelLoadingIndicator` → `MotionPanelLoadingIndicator` | BUG-1, F-2 |

### Fase 2 — Calidad y UX (Medio)

| Prioridad | Acción | IDs |
|-----------|--------|-----|
| P2 | **Accesibilidad del chat**: focus trap, `aria-live`, Escape solo cuando abierto | F-3, F-4, F-5 |
| P2 | **Expandir contexto del prompt** para alinear con CV completo | AI-1, D-1 |
| P2 | **Reescribir README** con instrucciones reales | DOC-1 |
| P2 | **Sitemap y robots** + OG image | SEO-1, SEO-2 |
| P2 | **Security headers** en Next config | S-5 |
| P2 | **Tests unitarios** para funciones clave | T-1 |

### Fase 3 — Pulido (Bajo)

| Prioridad | Acción | IDs |
|-----------|--------|-----|
| P3 | Refactor chat en hook + componente presentacional | A-1 |
| P3 | Renderizado de markdown en respuestas del asistente | F-8 |
| P3 | Nombres de componentes coherentes | F-7 |
| P3 | Estrategia de `lang` attribute / i18n | UI-1 |
| P3 | Skip link para navegación por teclado | UI-4 |
| P3 | React keys estables | UI-2 |

---

## 16. Métricas del proyecto

| Métrica | Valor |
|---------|-------|
| Archivos fuente (TS/TSX/CSS) | 13 |
| Archivos de configuración | 8 |
| Líneas de código (app + components + lib) | ~1,230 |
| Componentes React | 11 |
| Rutas API | 1 (`POST /api/chat`) |
| Tests automatizados | 0 |
| Dependencias de producción | 3 (next, react, react-dom) |
| Dependencias de desarrollo | 8 |
| Hallazgos críticos | 1 |
| Hallazgos altos | 5 |
| Hallazgos medios | 22 |
| Hallazgos bajos | 18 |
| Bugs confirmados | 1 |

---

## 17. Conclusión

`herry-professional-site` es un **portfolio con buena base técnica** y un **Digital Twin funcional**. La separación de responsabilidades, el manejo de secretos, y la UX de streaming demuestran buen criterio de diseño.

La brecha más grande entre **demo local** y **producción pública** no es el diseño visual — es **seguridad operacional**: proteger `/api/chat` contra abuso, validar inputs del cliente, actualizar dependencias con CVEs, y tener tests que detecten regresiones.

**Recomendación:** Resolver **Fase 1** (6 items) antes de compartir la URL pública. El sitio es seguro para uso personal y demos controladas en su estado actual.

---

*Fin de la revisión. Ningún archivo de código fue modificado como parte de este análisis.*
