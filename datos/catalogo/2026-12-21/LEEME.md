# Convocatorias para jóvenes en Bolivia · 21 de diciembre de 2026

Este corte reúne **12 fichas de 10 organizaciones**: diez con fecha de cierre entre el 10 de enero y el 12 de marzo de 2027 y dos de acceso continuo. Reemplaza al del 18 de noviembre: se quitaron las 10 convocatorias que ya cerraron, siguen 6 y se suman 6 nuevas. El corte anterior está en el historial de git.

- **2 convocatorias para Bolivia.** Asistentes de español en Francia, la primera ficha de intercambio, y la beca France Excellence.
- **3 concursos para estudiantes de colegio.** Blue Ocean, Technovation Challenge y Beamline for Schools. Son gratuitos y se participa en línea.
- **7 opciones internacionales o en línea** abiertas a personas de Bolivia.

## Convocatorias para revisar primero

| Cierre | Convocatoria | Qué debe verificar curaduría |
| --- | --- | --- |
| 10 ene | [Asistentes de español en Francia](https://www.bolivie.campusfrance.org/convocatoria-programa-de-asistentes-linguisticos) | Exige francés B1 certificado. La preinscripción se hace en ADELE y además en el formulario de Campus France. |
| 10 ene | [Aspire](https://www.aspireleaders.org/program/aspire-leaders-program/) | La página, leída en el navegador, confirma el 10 de enero y el rango de 18 a 29 años. |
| 15 ene | [Stipendium Hungaricum](https://stipendiumhungaricum.hu/news/apply-for-the-2027-2028-stipendium-hungaricum-scholarship-programme/) | Bolivia figura en las [bases 2027–2028](https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf) dentro de la Secretaría General Iberoamericana, que debe nominar a cada postulante. Falta confirmar si fija un plazo anterior. |
| 17 ene | [France Excellence Bolivia](https://www.bolivie.campusfrance.org/convocatoria-becas-france-excellence-bolivia) | La página escribe «17 de enero del 2026» por error; la convocatoria en PDF confirma el 17/01/2027. |
| 21 ene | [CERN openlab](https://careers.cern/jobs/cern-openlab-summer-student-programme-2027/) | La dirección del aviso cambió; la ficha ya usa la nueva. |
| 31 ene | [Global Youth Climate Summit](https://gylc.org/summit2027/) y [GLODEP](https://glodep.eu/admission/criteria-and-requirements/) | La ficha de la cumbre es para la modalidad virtual gratuita. GLODEP no garantiza financiamiento. |
| 21 feb | [Blue Ocean](https://blueoceancompetition.org/faqs/) | Exige estar en secundaria al inscribirse; no fija una edad, salvo para quienes estudian en casa. |
| 11 mar | [Technovation Challenge](https://technovationchallenge.org/competition/) | Es el cierre de inscripciones; el proyecto se entrega hasta el 5 de mayo. Desde 2027 hay una categoría mixta, además de la de niñas. |
| 12 mar | [Beamline for Schools](https://beamlineforschools.cern/faqs/) | De 16 a 19 años. Hacen falta al menos cinco integrantes para poder ganar. |
| Continuo | [IBM SkillsBuild](https://www.skillsbuild.org/es/digital-credentials) y [Voluntariado ONU en línea](https://www.unv.org/become-online-volunteer) | El voluntariado se revisó de nuevo. De IBM solo se comprobó que la página responde: conserva el 18 de noviembre como fecha de revisión. |

## Seguimiento editorial

| Fuente revisada | Estado al hacer el corte |
| --- | --- |
| [Voluntariado de la Defensoría del Pueblo](https://www.defensoria.gob.bo/contenido/programa-de-defensores-voluntarios-pdv) | Es la mejor opción local de voluntariado, pero el formulario de la versión 2026 ya no acepta respuestas. Revisar cuando abra la de 2027. |
| [Comunidad Juvenil de WWF Bolivia](https://www.wwf.org.bo/nuestro_trabajo/jovenes/) | Suma voluntarios con una convocatoria anual en redes. No hay una abierta. |
| [Becas internas UCB Cochabamba](https://cba.ucb.edu.bo/convocatoria-de-becas-internas-y-apoyos-institucionales-1-2027/) | Hasta el 8 de enero, solo para estudiantes inscritos en esa universidad. |
| Türkiye Bursları | Suele recibir postulaciones del 10 de enero al 20 de febrero. Todavía no hay anuncio oficial para 2027. |
| [YDL Fellows Bolivia](https://cba.ucb.edu.bo/postula-a-las-becas-ydl-fellows-2026-2027/) | Cerró el 13 de diciembre. |
| [UWC Bolivia](https://bo.uwc.org/como-aplicar/) | Cerró el 1 de septiembre. En 2026 abrió el 1 de julio. |
| [Impact Startup Competition 2027](https://impactstartupcompetition.com/) | Para universitarios de Latinoamérica. Anunciada, sin fecha de inscripción. |
| [Becas andinas IFEA](https://www.ifea.org.pe/becas/convocatoria-2027/) | Para investigación. En Bolivia admite a quienes terminan su tesis de licenciatura. Reunión informativa el 11 de enero. |
| Curso de robótica de la USFX (Sucre) | Un buscador indica inscripciones hasta el 15 de enero, pero la página oficial daba error. |

Faltan sobre todo voluntariados, cursos y primeros empleos en ciudades de Bolivia: casi todo lo local que apareció ya había cerrado.

## Cargar y mantener el lote

En **Administración → Importar → Fichas completas**, sube primero [organizaciones.csv](organizaciones.csv) y después [oportunidades.csv](oportunidades.csv). La columna `organizacion` usa el enlace permanente de la organización. Para cargar desde la terminal, apunta primero a la base del entorno elegido.

```bash
npm run importar -- datos/catalogo/2026-12-21/organizaciones.csv datos/catalogo/2026-12-21/oportunidades.csv
```

La carga crea borradores y omite duplicados. Comprueba que el enlace siga recibiendo postulaciones y publica la organización antes que sus oportunidades. El estado automático usa el día de cierre en Bolivia; si una convocatoria fija una hora, está en su descripción. Revisa las fichas de acceso continuo con el filtro **Sin revisar en 30 días**.
