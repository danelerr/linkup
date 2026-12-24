# Producto

Reúne lo vigente de la definición de producto, los requisitos del MVP y el modelo de negocio de agosto de 2026. Las versiones largas siguen en el historial de git (`git show 49afd4c:docs/01-product-definition.md`).

## Qué es

LinkUp es la puerta a lo que está abierto para jóvenes en Bolivia (becas, cursos, intercambios, voluntariados, liderazgo, concursos, pasantías y empleos) y el lugar donde siguen su camino hasta el resultado (D-035).

Son dos partes que deben funcionar juntas:

1. **Agenda:** oportunidades vigentes de organizaciones de cualquier tipo, revisadas, con fuente y fecha de cierre visibles.
2. **Trayectoria:** guardar, postular, seguir cada proceso y registrar el resultado, para que lo logrado sirva para la siguiente oportunidad.

La agenda trae visitas y hábito. Lo que diferencia a LinkUp es la trayectoria; sin ella es un agregador de enlaces más.

Navegación, una sección por propósito: **Oportunidades** (`/`, la búsqueda escrita como frase y los resultados en tarjetas ordenadas por fecha de cierre o en un calendario, D-033 y D-039), **Organizaciones** (`/organizaciones`, quién publica), **Acerca de LinkUp** (`/acerca`) y **Para ti** (la trayectoria). No hay landing: la portada explica qué es LinkUp en la respuesta de la búsqueda y en "Cómo funciona".

## Para quién

- **Talento:** jóvenes, también menores de edad (D-044), que buscan su primera o segunda experiencia relevante, con proyectos, estudios o voluntariados para mostrar en lugar de años de experiencia. 28 no es un límite. Los 18 solo importan para postular dentro de LinkUp, que entrega datos a una organización.
- **Organizaciones:** fundaciones, universidades, empresas, startups, colectivos e instituciones con algo para jóvenes. Las startups siguen siendo un segmento clave para primeras experiencias: equipos sin área de recruiting que pueden definir un rol, pasantía o proyecto con responsable y condiciones, y que se comprometen a responder.
- **Aliados:** universidades, aceleradoras, comunidades y programas que quieren llevar a sus participantes a oportunidades y conocer el resultado.

La operación empieza en Bolivia, con oportunidades locales y remotas abiertas a Latinoamérica. La interfaz dice para quién es: "jóvenes en Bolivia" (D-040). El nombre y el logo no llevan país.

## Qué se publica

**Startup:** organización activa con producto o modelo repetible, identidad pública comprobable y una señal de operación reciente (producto accesible, sitio actualizado, equipo identificable, clientes o contratación). No necesita inversión ni aceleradora. Agencias, consultoras, ONG o universidades pueden publicar oportunidades, pero no se listan como startups.

**Oportunidad:** beca, curso, intercambio, voluntariado, programa de liderazgo, concurso, pasantía o empleo de entrada (D-034, D-035), con edad mínima y máxima cuando corresponde. Los eventos llegan en una fase posterior del plan de mejora (O-016).

Cada oportunidad muestra fuente, fecha de revisión, modalidad, dedicación y compensación. Si no hay monto, se dice (`monto no informado`); nunca se deja el espacio vacío.

## Postulación

- **Externa:** LinkUp lleva a la fuente oficial y la persona puede registrar cómo avanza.
- **Nativa:** la persona envía perfil y respuestas dentro de LinkUp y la startup actualiza el estado.

La interfaz siempre distingue ambos modos. `Gestionada por LinkUp` solo aparece cuando el equipo participa de verdad bajo un acuerdo.

## Métrica norte

**Pares persona–oportunidad que alcanzan un resultado verificado en el mes**, siempre desglosados en: entrevista; selección u oferta; empleo, pasantía o trainee iniciado; proyecto pagado completado; programa completado con evidencia.

Cada par cuenta una vez por mes, con su hito más alto. Visitas, perfiles y clics son embudo, no resultado.

## Estado frente a esta definición

Funciona en la alfa: directorio con búsqueda y filtros, fichas, cuentas, guardados, alertas dentro de la app, perfil, postulación externa y nativa, panel de candidatos para la startup, roles, curaduría, importación y exportación o borrado de cuenta.

Falta para probar la tesis:

- **Evidencia:** el perfil reúne logros: los que la persona consigue con LinkUp aparecen solos y los demás los agrega, con un enlace si lo tiene. No se suben archivos.
- **Resultado verificado:** `/admin/resultados` calcula la métrica norte del mes con lo que confirmó la organización o comprobó el equipo (D-045) y muestra aparte lo que solo anotó la persona (D-043). Todavía no se registra si una pasantía empezó o un programa se terminó.
- **Infraestructura:** PostgreSQL en Neon y Vercel, en São Paulo (D-028). Desarrollo usa su propia base (D-042).
- **Correo:** el ingreso con código funciona para cualquier correo, con Resend y el dominio `camba.tech` (D-027, D-032). Los avisos de cierres, alertas y cambios de estado también salen por correo (D-041).
- **Embudo:** se cuentan búsquedas, fichas abiertas y salidas al sitio oficial como totales por día, sin saber de quién son (D-043). No permite seguir a una persona de un paso al otro.
- **Oferta:** el catálogo curado tiene 14 startups y 2 vacantes, ninguna de entrada.

## Alcance del MVP

**Incluido:** directorio y búsqueda públicos; páginas indexables; carga manual, CSV y recopilación revisada; propuestas moderadas; cuentas; perfil con evidencia por enlaces; guardados y alertas; seguimiento externo; postulación nativa; panel de la startup; curaduría con auditoría.

**Operado a mano durante el piloto:** reclamación y verificación de startups, shortlists, diseño de proyectos pagados, confirmación de resultados y soporte.

**Fuera:** feed, likes y conexiones; mensajería; videoentrevistas; dictar cursos propios; CV o cartas con IA; app móvil; ranking público de personas; ATS completo; pagos o contratos dentro de LinkUp; postulaciones de menores dentro de LinkUp (D-044: todo lo demás sí pueden usarlo).

## Reglas que no se negocian

- Buscar y abrir una oportunidad no exige cuenta. Guardar, alertar, registrar seguimiento, postular dentro de LinkUp o proponer información sí.
- La fuente de una oferta nunca se oculta.
- La persona no paga por postular.
- La IA puede extraer, normalizar y explicar; no rechaza candidatos ni publica sin revisión.
- Una startup solo ve postulaciones propias y consentidas.
- El éxito se mide por resultados, no por inventario ni visitas.

## Negocio

El talento usa LinkUp gratis. Paga quien obtiene valor al contratar, operar un programa o medir resultados.

| Oferta | Unidad | Rango a explorar |
|---|---|---:|
| Publicación básica | Por oportunidad | Gratis |
| Campaña o shortlist gestionada | Por rol | USD 250–750 |
| Espacio de selección (más miembros, etapas, plantillas) | Por startup al mes | USD 39–199 |
| Diseño y operación de proyecto pagado | Por proyecto, sin la paga del talento | USD 500–2.000 |
| Cohorte institucional | Por cohorte | USD 1.000–5.000 |

Son hipótesis para entrevistas, no precios públicos. Se revisan tras 15 conversaciones con compradores y 3 cobros reales.

No se monetiza: cobro a candidatos, venta de datos o CV, publicidad conductual, ranking pagado oculto ni comisión sobre el sueldo del talento sin revisión legal.

## Piloto

**Pregunta:** ¿puede LinkUp producir resultados verificables para talento emergente y ahorrarle trabajo a una startup al encontrarlo?

**Preparación:** 10–15 startups comprometidas (no solo interesadas), 75–100 personas invitadas, 20–30 oportunidades vigentes con 3–5 primeras experiencias diseñadas. Seis semanas de operación, sin contar la construcción.

| Señal | Para continuar |
|---|---:|
| Oportunidades vigentes al revisarlas | ≥ 90 % |
| Invitados con perfil utilizable | ≥ 60 % |
| Activados que guardan, postulan o responden | ≥ 50 % |
| Postulaciones nativas con respuesta en 7 días | ≥ 60 % |
| Entrevistas o conversaciones de selección | ≥ 10 |
| Contrataciones o proyectos pagados completados | ≥ 3 |
| Startups que repetirían | ≥ 40 % de las que recibieron candidatos |
| Compradores que pagan o firman piloto pagado | ≥ 3 |

Pausar o cambiar si las startups publican pero no responden, si las oportunidades ya están en un canal mejor, si los resultados dependen solo de relaciones personales o si nadie paga tras recibir valor.

## Competencia

| Producto | Fortaleza | Lo que LinkUp intenta distinto |
|---|---|---|
| [Startups Argentina](https://www.startupsargentina.com/) | Directorio local simple | Cerrar el ciclo hasta el resultado |
| [Work at a Startup (YC)](https://www.ycombinator.com/jobs) | Oferta concentrada, perfil único | Red abierta y primeras experiencias |
| LinkedIn | Identidad y red global | Ayudar a construir la primera trayectoria, no solo mostrarla |
| Portales de empleo | Volumen y hábito | Startups, vigencia y evidencia |
| Grupos y hojas compartidas | Confianza local | Datos que no vencen ni se pierden |
