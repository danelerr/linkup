# LinkUp

Estado: alfa local con catálogo editable, autenticación propia y pruebas de integración. No es un lanzamiento público. El catálogo comienza vacío; los ejemplos son una opción explícita de desarrollo.

LinkUp es la puerta a lo que está abierto para jóvenes en Bolivia (becas, cursos, intercambios, voluntariados, concursos, pasantías y empleos) y el lugar donde siguen su camino hasta el resultado (D-035). `/` abre las oportunidades; quién publica está en `/organizaciones` y qué es LinkUp en `/acerca`.

Hecho con Next.js, React, TypeScript, Tailwind CSS, Better Auth y PostgreSQL (Neon) con Drizzle, desplegado en Vercel (D-028).

## Documentación

- [Producto](docs/producto.md): qué es, para quién, alcance del MVP, métrica norte, negocio y piloto.
- [Marca e interfaz](docs/marca.md): logotipo, paleta, tipografía, layout, voz y contraste.
- [Confianza y privacidad](docs/confianza-y-privacidad.md): qué significa cada etiqueta, qué protege la alfa y qué falta antes del piloto.
- [Decisiones y asuntos abiertos](docs/decisiones.md): registro D-001 a D-045 y O-001 a O-016. Prevalece si otro documento lo contradice.
- [Infraestructura y costos](docs/infraestructura-y-costos.md): opciones de alojamiento, base de datos y correo.
- [Base de datos](docs/base-de-datos.md): cómo entrar, tablas, roles y valores válidos, consultas frecuentes y scripts.

## Ejecutar la alfa

Requisitos: Node.js 22.13 o posterior.

```bash
npm ci
npm run dev
```

`npm run dev` levanta su propia base en tu computadora (`.data/postgres`, el mismo PostgreSQL de Neon), con las tablas al día y el catálogo de `datos/catalogo` ya publicado. Nada de lo que hagas ahí llega a la página publicada (D-042). No envía correos: se ingresa con contraseña. Para otro puerto: `npm run dev -- --port 3100`. Para empezar de cero, cierra la app y borra `.data/postgres`.

Los demás scripts usan esa base si les antepones `npm run local --`, con `npm run dev` abierto: `npm run local -- admin --email tu@correo.com`.

Para trabajar con los datos reales hacen falta las variables del proyecto: `vercel env pull .env.local` y después `npm run dev:real`.

`vercel env pull` reemplaza `.env.local`: guarda antes cualquier variable que solo tengas ahí, o agrégala también en Vercel.

Next.js envía telemetría anónima de uso. Para desactivarla en tu equipo, una sola vez: `npx next telemetry disable`.

Comprobaciones:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
npm run test:integration
```

Abre `http://localhost:3000`. Las variables están explicadas en `.env.example`. Si cambias el puerto o el dominio, ajusta `BETTER_AUTH_URL` al origen exacto. Los scripts de `npm run` (admin, password, importar, alerts, recopilar, db:migrate, db:studio) también leen `.env.local`; una variable ya definida en la terminal tiene prioridad.

**`.env.local` apunta a la base real de Neon.** `npm run dev:real` y los scripts sin `npm run local --` trabajan sobre ella y lo avisan al empezar.

El esquema vive en `db/schema.ts`, incluidas las tablas de Better Auth. Tras cambiarlo: `npm run db:generate` escribe la migración en `drizzle/` y `npm run db:migrate` la aplica. `npm run db:studio` abre las tablas en el navegador (https://local.drizzle.studio) para verlas y editarlas; con el `.env.local` actual es la base de producción. En Vercel, cada build aplica las migraciones antes de `next build` (`vercel.json`), con la conexión directa que recomienda Neon. Las contraseñas se procesan con Better Auth; no se guardan en texto plano. En local, sin `BETTER_AUTH_SECRET`, se genera `.data/auth-secret`; en Vercel es obligatorio definirlo. No subas `.data` ni secretos a git.

Las fichas ficticias (`LINKUP_SEED_DEMO=true`) solo deben usarse con un `DATABASE_URL` aparte, nunca con la base de producción; en producción se ignoran. Las fechas originales se conservan: una oportunidad demostrativa vencida no aparece como activa.

### Operar el catálogo

1. Crea una cuenta en `/ingresar`.
2. Concede administración localmente a esa cuenta: `npm run admin -- --email tu@correo.com`. No hay autoasignación por email ni contraseña de administrador predefinida.

   Si alguien olvida su contraseña, con correo configurado entra con un código desde «¿Olvidaste tu contraseña?» y elige otra en Para ti → Perfil. Sin correo: `npm run password -- --email persona@correo.com` genera una contraseña temporal, cierra sus sesiones y deja registro. Compártela por un canal privado; la persona la cambia en Para ti → Perfil.
3. Abre `/admin/catalogo` para agregar organizaciones y oportunidades, editar condiciones y revisar borradores. Puedes filtrar por tipo de registro, estado y fuentes revisadas hace 30 días o más. Cada oportunidad muestra su fecha de cierre.
4. Los envíos de `/agregar` (requieren cuenta; hasta 5 por día y cuenta) y las importaciones CSV/JSON de `/admin/importar` llegan a `/admin`. Se publican desde el editor, después de revisar la fuente. Aprobar y publicar son una sola transacción. Si una oportunidad llega con una startup nueva, «Crear la startup y seguir» crea primero la startup y lleva a la oportunidad; si quien la envió dice representar a la startup, al publicar se le puede dar acceso de responsable.
5. Una corrección se aplica al registro existente. Reclamar una startup requiere cuenta y aprobación explícita de una persona administradora; tener un correo no acredita representación.
6. Roles: la primera administración se concede por terminal (paso 2). Después, en `/admin/personas` una persona administradora nombra curaduría (revisa envíos y edita el catálogo) u otra administración; nadie cambia su propio rol. Cada startup gestiona su equipo en `/organizacion/<startup>/equipo`: su responsable suma cuentas existentes como responsable, selección de personas (ve y actualiza candidatos) o solo lectura, y siempre queda al menos una persona responsable.

Si eres la última persona responsable de una startup, asigna otra cuenta activa como Responsable en su equipo antes de eliminar tu cuenta. El cierre se bloquea sin borrar tus datos mientras alguna startup quede sin responsable; no se conceden permisos automáticamente a otros miembros.

Para cargar datos reales, `/admin/importar` → **Fichas completas** ofrece plantillas CSV de organizaciones y oportunidades. Acepta títulos de columna en español con o sin tildes y fechas como `25/09/2026` o `2026-09-25`. Sube primero las organizaciones. La columna `organizacion` de oportunidades acepta un nombre o un enlace permanente. Las fichas se crean como borradores y se publican desde el editor después de revisar la fuente.

Los cortes editoriales del [21](datos/catalogo/2026-12-21/LEEME.md) y del [24 de diciembre de 2026](datos/catalogo/2026-12-24/LEEME.md) contienen fichas listas para importar y los casos que quedaron pendientes de confirmación.

Las mismas plantillas se cargan desde la terminal, sin límite de filas: `npm run importar -- datos/catalogo/startups.csv datos/catalogo/vacantes.csv`. Crea borradores atribuidos a `system`, pone primero las organizaciones y no duplica si se repite. La columna que nombra la organización de una oportunidad se llama `organizacion`. `datos/catalogo/` contiene el catálogo inicial curado (startups bolivianas y vacantes remotas que aceptan Bolivia, con fuentes y notas de revisión en la columna `notas`, que el importador ignora).

Para recopilar fuentes oficiales: `npm run recopilar` genera JSON con fichas, fuentes, hashes y avisos pendientes sin tocar la base. `npm run recopilar -- --importar` además crea borradores, sin sobrescribir ni publicar registros. Usa una selección editorial de páginas oficiales y la API pública de Ashby; no es un crawler general ni una actualización automática de avisos existentes. Véase [recopilación y límites](datos/recopilaciones/LEEME.md).

La lista de propuestas admite hasta 100 filas / 1 MB. Columnas: `kind` (startup u opportunity), `organizationName`, `sourceUrl`; las oportunidades también necesitan `opportunityTitle`. Opcionales: `websiteUrl`, `notes`, `contactEmail`. Hay vista previa y resultados por fila. La interfaz no visita los enlaces de propuestas y no hay publicación automática. Los slugs, sitios y fuentes canónicas previenen duplicados; una edición desactualizada se rechaza para no pisar cambios ajenos.

### Alcance que funciona y límites

- **Logros y menores de edad** (D-044, D-045): cualquier persona arma su perfil con lo que logró; lo que consigue con LinkUp aparece solo. Un resultado conseguido en el sitio de una organización se puede enviar a confirmar, y el equipo lo revisa en `/admin/resultados`. Postular dentro de LinkUp sigue siendo para mayores de 18.
- **Resultados** (`/admin/resultados`, D-043): la métrica norte del mes, el camino desde la búsqueda hasta la postulación y el detalle por tipo. Los conteos son totales anónimos y aproximados: cuentan veces, no personas, y no distinguen al equipo de LinkUp.
- La portada filtra las oportunidades en la base por tipo, edad y ciudad antes de paginar. La fecha de cierre se interpreta según el calendario de Bolivia. `?vista=calendario` muestra los mismos resultados en un calendario, hasta 300.
- Cada oportunidad con fecha tiene su archivo de calendario en `/oportunidades/<slug>/cierre.ics` y una imagen para compartir. La imagen pide las tipografías a Google Fonts una vez por instancia del servidor; si no responde, usa la que trae Next.js. Los requisitos marcados quedan en el navegador (`localStorage`) y no se envían.
- Directorio único con búsqueda en títulos, descripciones, requisitos y responsabilidades; filtros en URL y paginación SQL de 12 startups. Se envía al navegador solo la página actual y hasta 3 oportunidades por startup, primero las que cierran antes.
- Las oportunidades similares requieren la misma área y nivel de experiencia, y priorizan tipo y modalidad coincidentes. No se recomiendan roles de otra área solo por ser empleos; si no hay afinidad suficiente, la ficha muestra otras del mismo tipo, y el título lo dice ("Más en becas").
- Guardados, perfil, postulaciones nativas con consentimiento y copia del perfil, seguimiento externo, roles de organización, revisión de candidatos, exportación y eliminación de cuenta/sesiones.
- Alertas con todos los filtros, máximo 20 por cuenta, sin duplicados. Las coincidencias nuevas se generan al entrar en Alertas según la frecuencia. `npm run alerts` las genera a mano, en lotes de hasta 200 búsquedas vencidas por ejecución, sin enviar correos.
- **Correo con Resend** (D-027, D-029): con `RESEND_API_KEY` en `.env.local`, se ingresa escribiendo el correo y un código de 6 dígitos que llega por correo. La primera vez, ese código crea la cuenta y LinkUp pide el nombre; no se crean cuentas con contraseña. La contraseña es opcional: se crea en Para ti → Perfil con otro código y desde entonces sirve como atajo. Restablecer la contraseña con un código cierra todas las sesiones abiertas. Sin la clave no se envía nada y solo hay contraseña.
- **Correo desde `camba.tech`** (D-032): los códigos salen de `LinkUp <linkup@camba.tech>`, un dominio verificado en Resend, así que llegan a cualquier correo. El remitente se define con `LINKUP_EMAIL_FROM` (en Vercel y en `.env.local`); sin esa variable se usa `onboarding@resend.dev`, que solo entrega al dueño de la cuenta de Resend. Si Resend rechaza un correo, la terminal del servidor muestra el motivo.
- **Avisos por correo** (D-041): cada día a las 9:00 de Bolivia, Vercel llama a `/api/cron/avisos` y cada persona recibe, como mucho, un resumen con lo que guardó y cierra en tres días o menos, y lo nuevo para sus alertas. No se repite una fecha ya avisada ni se recuerda algo a lo que ya se postuló. Cuando una organización cambia una postulación, la persona recibe un correo en el momento. Se apagan en Para ti → Perfil o con el enlace de cada correo, sin iniciar sesión. **El resumen diario necesita `CRON_SECRET` en Vercel** (texto al azar de 16 caracteres o más); sin esa variable no se envía y la interfaz no lo promete. Salen 60 avisos al día como máximo, para no gastar el límite gratuito de Resend (100) que usan los códigos de ingreso.
- Las reclamaciones de startups siguen requiriendo comprobación humana.
- La base es PostgreSQL en Neon (São Paulo) y las funciones de Vercel corren en la misma región (`gru1`). Los límites de intentos de Better Auth se guardan en la base, así valen entre todas las instancias de Vercel.
- La búsqueda usa campos normalizados y filtros indexados, no IA ni ranking semántico. A gran volumen, evaluar la búsqueda de texto completo de PostgreSQL y medir latencia. El catálogo y los campos públicos no se recopilan ni verifican solos.
- El override de `esbuild` actualiza una dependencia transitiva antigua de la herramienta de migraciones. Se comprueba con `npm run db:generate`, además del build y tests.

Para una ejecución local de producción: `npm run build` y `npm run start`.

Las pruebas levantan su propio PostgreSQL 18 local y desechable (`embedded-postgres`, la misma versión que Neon), sin Docker ni internet, y nunca tocan la base de `.env.local`.

## Antes de publicar

Deben cerrarse cuatro asuntos empresariales que la documentación técnica no puede resolver:

- Acuerdo de cofundadores, vesting, propiedad intelectual y autoridad de decisión.
- Disponibilidad legal y comercial del nombre LinkUp, marca, dominio y cuentas.
- Archivo vectorial original del logotipo; el símbolo actual es un redibujo fiel del tablero de marca.
- Compromisos reales de startups y aliados para el piloto.

Estos asuntos no bloquearon la alfa o la investigación, pero sí un lanzamiento público con inversión significativa.
