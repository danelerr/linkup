# Confianza y privacidad

Lo que significa cada etiqueta pública, qué protege hoy la alfa y qué falta antes de operar con datos reales. Nada de esto sustituye una revisión jurídica (O-008, O-009).

## Etiquetas

No existe una insignia genérica `Verificado`. Cada etiqueta dice qué se comprobó y cuándo.

| Etiqueta | Significa | No significa |
|---|---|---|
| Fuente comprobada | La fuente oficial mostraba la oportunidad en la fecha indicada | Que siga abierta después |
| Startup reclamada | Una persona vinculada obtuvo control de la ficha tras revisión humana | Que LinkUp avale todo lo que hace |
| Publicada por la startup | Un miembro autorizado creó o confirmó la oferta | Que LinkUp sea empleador |
| Gestionada por LinkUp | El equipo participa bajo un acuerdo de servicio | Selección garantizada |
| Resultado verificado | Dos partes o una evidencia confiable confirmaron el resultado | Una evaluación absoluta de la persona |

Hoy la interfaz muestra la fuente con su fecha de comprobación y, cuando corresponde, `Gestionada por LinkUp`. Un resultado dice quién lo confirma: «Confirmado por LinkUp» o «Confirmado por» la organización, solo en el perfil de la persona y en lo que comparte al postular. `Startup reclamada` y `Publicada por la startup` todavía no se muestran.

Reclamar una startup exige cuenta y aprobación explícita de una persona administradora. Tener un correo del dominio no acredita representación. Con correo configurado (D-027, D-029), toda cuenta nace de un código de 6 dígitos enviado a su dirección, así que prueba que la controla; sin correo, una cuenta no prueba nada.

## Lo que la alfa ya hace

- Perfil privado por defecto.
- Al postular dentro de LinkUp, la persona ve qué datos se envían y da consentimiento para esa postulación. Se guarda una copia del perfil en ese momento; cambiar el perfil después no reescribe lo enviado.
- Una startup solo ve postulaciones nativas a sus propias oportunidades. Ver candidatos y cambiar estados queda auditado.
- Roles separados: administración, curaduría y, por startup, responsable, selección de personas y solo lectura. Nadie cambia su propio rol y cada startup conserva al menos una persona responsable.
- Exportación de datos y eliminación de cuenta. Al eliminar, se borran perfil, logros, guardados, alertas y postulaciones, y el historial de auditoría queda seudonimizado.
- Avisos por correo solo a direcciones confirmadas y con un tope de un resumen al día. Cada uno se apaga con un enlace firmado que no pide iniciar sesión y solo sirve para esa cuenta. El correo de un cambio de estado no incluye las notas internas de la organización.
- La medición propia guarda solo totales por día (cuántas búsquedas, fichas y salidas al sitio oficial). No usa cookies, no guarda dirección IP ni dispositivo y no envía nada a terceros.
- Mutaciones con cookie solo desde el mismo origen; límite de 2 MB por envío; límite de intentos de acceso.
- Códigos de 6 dígitos que vencen en 10 minutos, admiten 3 intentos y se guardan como hash, nunca en claro. Pedir un código no revela si el correo tiene cuenta. Con correo configurado no se registran cuentas con contraseña, así que nadie puede ocupar el correo de otra persona.

## Menores de edad

LinkUp también es para menores (D-044). Lo que los protege hoy:

- Su perfil y sus logros son privados y no hay perfiles públicos ni mensajes entre personas.
- Ninguna organización recibe sus datos por LinkUp: postular dentro de la app exige declarar 18 años o más, y la API lo comprueba. Con menos edad se postula en el sitio oficial, con las reglas de cada organización.
- No se pide fecha de nacimiento, carnet ni otros documentos, tampoco para confirmar un resultado.
- Pueden apagar los correos, descargar sus datos y eliminar la cuenta sin ayuda de nadie.

Lo que falta antes de difundir LinkUp en colegios es legal, no técnico (O-017): desde qué edad se puede crear una cuenta y cuándo hace falta el permiso de madre, padre o tutor. Una línea laboral para menores sigue siendo otro producto, con revisión jurídica (Constitución, arts. 59–61; Ley 548) y controles reforzados. No se habilita bajando la edad mínima.

## Base normativa a confirmar

Revisión preliminar de agosto de 2026, pendiente de asesoría local:

- [Constitución Política del Estado](https://www.gacetaoficialdebolivia.gob.bo/app/webroot/archivos/constitucion.pdf): privacidad (art. 21.2) y Acción de Protección de Privacidad (arts. 130–131).
- Decreto Supremo 1793: tratamiento de datos, consentimiento y finalidad; confirmar su aplicación exacta.
- PL 538/2025-2026, *Protección de Datos Personales*: [en tratamiento](https://diputados.gob.bo/proyectos-de-ley-en-tratamiento/), no promulgado.
- Normativa laboral y de pasantías: confirmar con el [Ministerio de Trabajo](https://mintrabajo.gob.bo/) para cada formato. Llamar `pasantía` o `proyecto` a una relación no define su naturaleza jurídica.

## Antes del piloto

- Términos para talento y para startups, con política de uso de candidatos.
- Política de privacidad por flujo y, si hay analítica, de cookies.
- Política de fuentes, atribución y retiro.
- Estándar de oportunidades y contenido prohibido.
- Acuerdo y plantilla para proyectos pagados o campañas gestionadas.
- Canal de reportes, moderación y apelación.
- Registro de proveedores de datos y plan de incidentes.
