# Base de datos

PostgreSQL 18 en Neon (`linkup-db`, São Paulo), creada desde el Marketplace de Vercel (D-028). El esquema completo vive en `db/schema.ts` y las migraciones en `drizzle/`.

`npm run dev` no la usa: trabaja con una base propia en `.data/postgres` (D-042). `.env.local` sí apunta a **la base de producción**: lo que se cambie con `npm run dev:real`, con los scripts o desde el editor SQL cambia la app en vivo.

## Cómo entrar

- **Editor SQL en el navegador:** Vercel → proyecto `linkup` → Storage → `linkup-db` → Open in Neon → SQL Editor. Ahí también está Tables, para ver y editar filas sin SQL.
- **Drizzle Studio:** `npm run db:studio` abre las tablas en https://local.drizzle.studio.
- **Para probar algo riesgoso:** crea una rama de la base en Neon (Branches). Es una copia instantánea; lo que hagas ahí no toca producción.

No hace falta instalar un gestor de base de datos; DBeaver, TablePlus o `psql` son opcionales.

## Reglas

- **Los cambios de estructura no se hacen a mano.** Nada de `CREATE TABLE` ni `ALTER TABLE` en el editor: se cambia `db/schema.ts`, `npm run db:generate` escribe la migración y Vercel la aplica en cada despliegue (`npm run db:migrate` la aplica desde tu computadora). Si la base y el código se desincronizan, el siguiente despliegue puede fallar.
- **Publicar, aprobar y dar roles se hace desde `/admin`**, no con SQL: la app valida los datos y deja registro en `audit_events`. Un `UPDATE` a mano se salta ambas cosas.
- **Las columnas de rol y de estado solo aceptan sus valores válidos** (tabla de abajo). Un error de tipeo falla en vez de quitar un acceso o esconder un registro.

## Tablas

| Grupo | Tabla | Qué guarda |
|---|---|---|
| Ingreso (Better Auth) | `auth_user` | Una fila por cuenta: nombre, correo y si está verificado. Se crea al registrarse. |
| | `auth_session`, `auth_account`, `auth_verification`, `auth_rate_limit` | Sesiones abiertas, métodos de ingreso (contraseña), códigos de 6 dígitos y límites de intentos. |
| Personas | `users` | Los datos de LinkUp de cada cuenta, incluido el **rol**. `email_notices` dice si acepta avisos por correo. Comparte el `id` con `auth_user` y se crea la primera vez que la persona abre una página con sesión. |
| | `talent_profiles` | El perfil privado que se comparte al postular. |
| | `achievements` | Los logros que la persona agrega a su perfil. |
| Catálogo | `catalog_organizations` | Startups. `data` guarda el registro completo; las demás columnas repiten lo que usan la búsqueda y los filtros. |
| | `catalog_opportunities` | Oportunidades. Cada una pertenece a una startup (`organization_slug` → `catalog_organizations.slug`). |
| Actividad | `saved_opportunities`, `saved_searches`, `alert_notifications` | Guardados, alertas y sus avisos (`emailed_at`: cuándo salió por correo). |
| | `closing_reminders` | Qué fecha de cierre ya se avisó por correo a cada persona. |
| | `applications`, `application_events` | Postulaciones y cada cambio de estado. |
| | `result_checks` | Resultados externos que la persona pidió confirmar: `pending`, `confirmed` o `rejected`. |
| Medición | `step_counts` | Total por día, paso y tipo de oportunidad: búsquedas, fichas abiertas y salidas al sitio oficial. Sin ningún dato de quién. |
| Startups | `organization_members` | Quién gestiona cada startup y con qué rol. |
| Moderación | `submissions` | Lo que la gente propone desde `/agregar`. `payload` guarda lo que no tiene columna propia: la startup elegida (`organizationSlug`), qué hace una startup nueva, el tipo de oportunidad y si la persona dice representar a la startup (`represents`, `roleUrl`). |
| | `moderation_decisions`, `audit_events` | Decisiones sobre propuestas y registro de acciones sensibles. |

## Valores válidos

| Columna | Valores | ¿La base los exige? |
|---|---|---|
| `users.role` | `talent` (por defecto), `curator`, `admin` | Sí |
| `organization_members.member_role` | `owner` (Responsable), `recruiter` (Selección de personas), `viewer` (Solo lectura) | Sí |
| `catalog_organizations.status`, `catalog_opportunities.status` | `draft`, `published`, `closed` | Sí |
| `submissions.kind` | `opportunity` (publicar una oportunidad), `startup` (solo la startup), `claim` (gestionar una startup), `correction` | Sí |
| `submissions.status` | `pending`, `approved`, `rejected` | Sí |
| `applications.mode` | `native` (dentro de LinkUp), `external` (sitio oficial) | No |
| `applications.status` | `enviada`, `vista`, `contactada`, `entrevista`, `oferta`, `seleccionada`, `no_continua`, `retirada`, `sin_respuesta` | No |
| `saved_searches.frequency` | `diaria`, `semanal` | No |
| `talent_profiles.privacy` | `private`, `applications` | No |
| `catalog_opportunities.type` | `Beca`, `Curso`, `Intercambio`, `Voluntariado`, `Liderazgo`, `Concurso`, `Pasantía`, `Empleo` (D-034) | No (lo valida el editor) |

Qué puede hacer cada rol de `users.role`: `talent` guarda, postula y crea alertas; `curator` además revisa propuestas y edita el catálogo; `admin` además gestiona personas en `/admin/personas`.

## Consultas frecuentes

```sql
-- Cuentas con su rol (role vacío: todavía no abrió una página con sesión)
SELECT a.email, a.name, a.email_verified, a.created_at, u.role, u.last_seen_at
FROM auth_user a
LEFT JOIN users u ON u.id = a.id
ORDER BY a.created_at;

-- Catálogo por estado
SELECT 'startups' AS tipo, status, count(*) FROM catalog_organizations GROUP BY status
UNION ALL
SELECT 'oportunidades', status, count(*) FROM catalog_opportunities GROUP BY status;

-- Propuestas pendientes
SELECT id, kind, organization_name, source_url, contact_email, created_at
FROM submissions WHERE status = 'pending' ORDER BY created_at;

-- Equipos de cada startup
SELECT m.organization_slug, a.email, m.member_role
FROM organization_members m
JOIN auth_user a ON a.id = m.user_id
ORDER BY m.organization_slug;
```

## Scripts

Se corren con `npm run` y usan la base de `.env.local`, que es la real; lo avisan al empezar. Con `npm run local -- <script>` usan la base local, mientras `npm run dev` está abierto.

| Script | Para qué |
|---|---|
| `admin -- --email persona@correo.com` | Da el rol `admin`. Solo hace falta para el primer administrador; los demás se asignan en `/admin/personas`. |
| `password -- --email persona@correo.com` | Contraseña temporal, solo para cuando la app corre sin correo. |
| `importar -- archivo.csv` | Carga planillas de startups u oportunidades como borradores, sin el límite de 100 filas de `/admin/importar`. |
| `recopilar` | Captura curada de fuentes oficiales (`scripts/catalog-sources.ts`). Con `-- --importar` crea borradores. |
| `alerts` | Busca coincidencias nuevas para las alertas guardadas. |
| `db:generate`, `db:migrate`, `db:studio` | Escribir y aplicar migraciones, y abrir Drizzle Studio. |
