# Decisiones y asuntos abiertos

Una decisión aceptada rige hasta que otra la reemplace. No se borra: se marca como reemplazada. Si este registro contradice otro documento, prevalece el registro, y el cambio actualiza los documentos afectados.

La evidencia de investigación (encuesta heredada, análisis competitivo y fuentes) sigue en el historial: `git show 49afd4c:docs/09-research-decisions.md`.

## Decisiones

| ID | Decisión | Estado |
|---|---|---|
| D-001 | LinkUp es directorio y sistema de trayectoria a la vez. El MVP debe probar al menos un resultado, no solo búsquedas. | Aceptada |
| D-002 | Posición pública: dónde descubrir quién está construyendo y dónde sumarse. Sin etiqueta geográfica ni "LinkedIn killer". | Aceptada |
| D-003 | Segmento: talento de 18 a 28 años y startups con roles de entrada o necesidades acotadas. 18 es la puerta del flujo laboral; 28 no limita la navegación. | Aceptada |
| D-004 | La operación se concentra donde el equipo tiene relaciones; la marca sigue siendo neutra geográficamente. | Aceptada |
| D-005 | `/` es la aplicación, no una landing. | Aceptada |
| D-006 | Una sola colección: la startup es la unidad y sus oportunidades van en la misma fila. Industria, área, tipo y modalidad son filtros. | Aceptada |
| D-007 | Explorar no exige cuenta; guardar, alertar, registrar seguimiento o postular dentro de LinkUp sí. | Aceptada |
| D-008 | Dos modos de postulación, externa y nativa, siempre distinguibles en la interfaz. | Aceptada |
| D-009 | Oferta: empleo, pasantía, trainee, proyecto pagado, fellowship y programas con evidencia. Sin eventos ni voluntariado en el MVP. | Aceptada |
| D-010 | LinkUp también ayuda a diseñar pasantías y proyectos pagados, con condiciones y compensación explícitas. | Aceptada |
| D-011 | Conservar el símbolo de eslabón y flecha y evolucionar a un producto sobrio. | Reemplazada en lo visual por D-026 |
| D-012 | Listas continuas, divisores finos, casi sin sombras y un solo gesto con degradado. Sin grillas de tarjetas, paneles de estadísticas ni patrones de nodos. | Aceptada |
| D-013 | Next.js App Router y TypeScript, no una SPA con Vite. | Aceptada |
| D-014 | Supabase (PostgreSQL, Auth, Storage, RLS), Trigger.dev y Vercel. | Reemplazada por D-024 y D-028: PostgreSQL y Vercel sí, sin Supabase ni RLS |
| D-015 | Búsqueda con PostgreSQL FTS y `pg_trgm`, reglas explicables y curación humana. | Pendiente: hoy la búsqueda es SQL con `LIKE` sobre texto normalizado (D-028) |
| D-016 | La IA extrae, normaliza, sugiere y explica; no rechaza personas ni publica sin control. | Aceptada |
| D-017 | Perfil público opcional, consentimiento por postulación, datos mínimos, exportación y eliminación. | Aceptada |
| D-018 | Flujo laboral solo para mayores de 18. Una línea para menores sería otro producto con revisión legal. | Aceptada |
| D-019 | El talento no paga. Ingresos de startups e instituciones: campañas, shortlists, espacio de selección, proyectos y cohortes. Sin venta de datos ni ranking oculto. | Hipótesis |
| D-020 | Métrica norte: resultados de oportunidad verificados por mes, desglosados por tipo. | Aceptada |
| D-021 | Matching, verificación, reclamaciones y proyectos se operan a mano durante el piloto. | Aceptada |
| D-022 | Se escribe `LinkUp`. Puede cambiar si la búsqueda de marca lo exige. | Provisional |
| D-023 | Alfa sobre Vinext, Cloudflare D1 y acceso provisto por Sites. | Reemplazada por D-024 |
| D-024 | Next.js estándar, Tailwind, Better Auth y SQLite con Drizzle para una instancia con disco persistente. Sin acceso con ChatGPT ni Sites. No se despliega ni se conectan servicios externos sin instrucción expresa. | Reemplazada en la base de datos por D-028 |
| D-025 | Proponer información en `/agregar` requiere cuenta; hasta 5 propuestas por día y cuenta. Al conectar correo, exigir correo verificado. | Implementada (25 sep 2026) |
| D-026 | Identidad nueva: monograma `lU`, paleta `#0F3151` / `#11909D` / `#47B9B2` / `#F3F5F7`, Lato y Raleway. Acciones en `#0D7680` para cumplir contraste. | Implementada (27 sep 2026) |
| D-027 | Correo con Resend (API REST, sin SDK). Se ingresa con contraseña o con un código de 6 dígitos por correo; el código también crea la cuenta y permite restablecer o crear la contraseña, cerrando las sesiones abiertas. Con correo configurado, toda cuenta prueba su correo con un código, lo que cumple la condición de D-025 (desde D-029, toda cuenta nace de un código). Contraseña mínima de 4 caracteres, por decisión de producto. | Implementada (16 oct 2026) |
| D-028 | PostgreSQL en Neon (São Paulo) desde el Marketplace de Vercel, con `pg` y Drizzle; las funciones de Vercel en la misma región (`gru1`). Las tablas de Better Auth son parte del esquema y todo se migra en cada build. Sin capa de compatibilidad con SQLite ni migración de datos: no había usuarios. | Implementada (16 oct 2026) |
| D-029 | Ingreso en un solo camino: correo y después código. La primera vez el código crea la cuenta y se pide el nombre, que ven las startups al recibir una postulación. Sin pestañas de "Ingresar" y "Crear cuenta". La contraseña es un atajo opcional que se crea en el perfil; quien la olvida entra con un código. Con correo configurado no se registran cuentas con contraseña. | Implementada (16 oct 2026) |
| D-030 | El encabezado muestra siempre dos destinos, "Explorar" y "Para ti", con o sin sesión, como startupsargentina.com. "Para ti" (`/para-ti`) reemplaza a "Mi LinkUp": guardados, postulaciones, alertas y perfil; sin sesión explica qué hay y ofrece ingresar. Sin feed ni publicaciones. "Agregar" solo aparece en el encabezado con sesión; sin ella, queda en el pie. | Implementada (16 oct 2026) |
| D-031 | Proponer contenido gira en torno a "Publicar una oportunidad", como el "Subir una vacante" de startupsargentina.com: un solo formulario donde se busca la startup o se agrega como nueva, se elige el tipo y se deja el enlace. La casilla "Represento a esta startup" reemplaza al reclamo aparte: al publicar, quien revisa puede darle acceso de responsable. Agregar solo una startup sigue disponible; reclamar y corregir viven en la página de cada startup. Tipos de oportunidad: Empleo, Pasantía, Trainee, Proyecto, Programa y Beca. | Implementada (16 oct 2026) |
| D-033 | Rediseño para jóvenes, a partir de la observación de que la página se veía seria y formal: cada sección es un campo de color como un afiche de convocatoria, la U del logo lleva un sticker por tipo de oportunidad y la búsqueda se escribe como frase ("Tengo [edad] años, vivo en [ciudad] y busco [tipo]"). `/` muestra las oportunidades en tarjetas ordenadas por fecha de cierre; el directorio de organizaciones pasa a `/organizaciones` (D-035). Bricolage Grotesque reemplaza a Raleway en los títulos; Raleway queda solo para el wordmark. Referencias, plan y prototipo en el plan de mejora (O-016). | Implementada en parte (31 oct 2026): sistema visual, portada, tarjetas en vez de listas en todo el sitio público, organizaciones, Para ti, Ingresar y Publicar |
| D-034 | Tipos de oportunidad: Beca, Curso, Intercambio, Voluntariado, Liderazgo, Concurso, Pasantía y Empleo. Trainee pasa a Pasantía, Proyecto a Voluntariado y Programa a Curso (migración `0002_opportunity_types`); quien cura puede cambiar un Programa a Liderazgo desde el editor. Cada oportunidad puede indicar edad mínima y máxima. En la interfaz, Curso se llama «Curso o taller» y su grupo «Cursos y talleres», como en Instagram; el valor guardado sigue siendo `Curso`. | Implementada (31 oct 2026) |
| D-035 | Foco del producto: LinkUp es la puerta a lo que está abierto para jóvenes en Bolivia (becas, cursos, intercambios, voluntariados, liderazgo, concursos, pasantías y empleos) y el lugar donde siguen su camino hasta el resultado. La agenda atrae; la trayectoria (postular, seguir y registrar lo logrado) es lo que diferencia y lo que se mide. Quien publica es una organización de cualquier tipo, no solo una startup: el directorio pasa a `/organizaciones` (las direcciones `/startups` redirigen) y la interfaz dice "organización". La navegación tiene una sección por propósito: Oportunidades, Organizaciones, Acerca de LinkUp y Para ti; en el teléfono, un menú las reúne. Reemplaza la frase de producto anterior ("startups y sus oportunidades"). | Implementada (31 oct 2026) |
| D-036 | Cuaderno y collage: la web toma el lenguaje del Instagram (@linkup.bo) para que no parezca una plantilla. Hoja cuadriculada de fondo, recortes de papel pegados con cinta en vez de tarjetas redondeadas, fechas selladas, resaltador solo para lo que cierra esta semana, apuntes a mano cortos (Shantell Sans) y borde rasgado entre la búsqueda y la lista. Regla: lo que se toca es redondo, lo que se lee es papel. "Cómo funciona" pasa de tres cajas a una hoja de cuaderno; el pie cierra con la frase del Instagram ("Tu próxima oportunidad puede estar a un LinkUp de distancia") y enlaza a la cuenta. Detalle en `docs/marca.md`. | Implementada (12 nov 2026) |
| D-037 | La portada busca en la base y la dirección manda: edad, ciudad y tipo se filtran en PostgreSQL antes de paginar (24 por página), la URL guarda la frase y Atrás o Adelante restauran la búsqueda. La fecha de cierre se lee con el calendario de Bolivia. Los huecos de la frase abren el mismo menú propio que el resto del sitio (`components/ui/select.tsx`, variante `sticker`); en ningún lugar se usa el selector del navegador. El movimiento se limita a lo que comunica algo: la entrada de la portada, la palabra que sube a su hueco y las tarjetas que se reacomodan (View Transitions), todo en CSS y sin desplazamientos con `prefers-reduced-motion`. Los nombres de tipo y de columna anteriores (Trainee, Proyecto, Programa, `startup`, `vacantes`) dejan de aceptarse; las alertas guardadas se migran con `0003_saved_search_opportunity_types`. Respaldo: [View Transitions en Next.js](https://nextjs.org/docs/app/guides/view-transitions) y [`ViewTransition` de React](https://react.dev/reference/react/ViewTransition) para las tarjetas; [combobox de solo selección del W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/) y [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) para el menú. | Implementada (19 nov 2026) |
| D-038 | «Vivo en [ciudad]» dice desde dónde postula la persona, no dónde ocurre la oportunidad. Al elegir una ciudad solo se ocultan las que ocurren en otra ciudad de la lista; las que son en línea, en el exterior o en todo el país se muestran siempre. La comparación usa las [expresiones regulares de PostgreSQL](https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-POSIX-REGEXP) sobre la ubicación sin tildes. | Implementada (21 dic 2026) |
| D-032 | Los correos salen de `LinkUp <linkup@camba.tech>`: `camba.tech` está verificado en Resend (SPF, DKIM y DMARC con `p=none`). El remitente vive en la variable `LINKUP_EMAIL_FROM`, así que cambiarlo no toca el código. El sitio sigue en `linkup-gold-nine.vercel.app` hasta resolver O-012. | Implementada (29 oct 2026) |

## Asuntos abiertos

| ID | Asunto | Se cierra con | Antes de |
|---|---|---|---|
| O-001 | Acuerdo de cofundadores, vesting, IP y autoridad | Documento firmado | Invertir o contratar |
| O-002 | Disponibilidad del nombre LinkUp | Búsqueda legal, dominios y redes | Identidad pública final |
| O-003 | Archivo maestro del logo | Vector original y titularidad | Identidad pública final |
| O-004 | Primera familia de roles | Oferta comprometida y entrevistas | Piloto |
| O-005 | Startups y cohorte del piloto | Acuerdos con responsables y fechas | Piloto |
| O-006 | Primera oferta pagada | 15 entrevistas de precio y 3 cobros | Durante el piloto |
| O-007 | Fuentes autorizadas para recopilar | Revisión de términos o acuerdos | Ampliar la recopilación |
| O-008 | ¿Es intermediación laboral? | Opinión jurídica y requisitos del Ministerio de Trabajo | Piloto |
| O-009 | Tratamiento y transferencia de datos | Análisis legal de Bolivia y proveedores | Producción |
| O-010 | Estructura legal, facturación e impuestos | Asesoría contable y jurídica | Cobrar |
| O-011 | Política de compensación visible | Pruebas con oferta y revisión legal | Publicar oferta propia |
| O-012 | Dominio y URL canónica | Disponibilidad y marca | Sitemap de producción |
| O-013 | Variante regional del español | Pruebas en Bolivia y en el siguiente país | Expandir |
| O-014 | Cuándo un perfil es utilizable | Relación con tasa de respuesta | Durante el piloto |
| O-015 | Cómo se verifica un resultado | Tasa de confirmación y fraude | Durante el piloto |
| O-016 | Fases restantes del rediseño (D-033): filtros y fechas, fichas, eventos, avisos por correo, organizaciones y comunidad, contenido real | Decisiones del plan de mejora | Antes del lanzamiento |
