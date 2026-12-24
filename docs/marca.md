# Marca e interfaz

Identidad tomada del tablero de marca de septiembre de 2026 (D-026). Los valores viven en `app/globals.css`; si cambian, se cambian primero aquí.

## Nombre y logotipo

Se escribe **LinkUp**. No `LinkUP`, `Link UP` ni `Link - Up`.

| Archivo | Uso |
|---|---|
| `public/marca/simbolo.svg` | Símbolo a color sobre fondos claros y favicon vectorial |
| `public/marca/simbolo-blanco.svg` | Símbolo sobre azul oscuro |

El lockup es el símbolo más el wordmark en Raleway 800 (el único uso de Raleway), armado con texto real en `components/brand.tsx`: `Link` en azul oscuro y `Up` en celeste intenso (sobre azul oscuro: blanco y cian). Derivados: `public/favicon.png` (64 px), `public/apple-touch-icon.png` (180 px) y `public/og.png` (1200 × 630, la imagen al compartir LinkUp: campo menta, la `U` con sus stickers y "Oportunidades para jóvenes en Bolivia").

- La flecha de la `U` siempre apunta hacia arriba. No rotar, deformar, recolorear ni aplicar sombra.
- Sobre azul oscuro se usa la versión blanca.
- El lema `Connect · Grow · Succeed` no se usa en la app ni en `public/og.png`.
- El símbolo actual es un redibujo fiel; se reemplaza cuando llegue el vector original (O-003).

## Paleta

| Token | Valor | Uso |
|---|---:|---|
| `navy` | `#0F3151` | Texto principal, títulos, pie |
| `teal` | `#11909D` | `Up` del wordmark y elementos no textuales |
| `cyan` | `#47B9B2` | Final de la línea Link; texto solo sobre azul oscuro |
| `canvas` | `#F3F5F7` | Fondo |
| `action` | `#0D7680` | Enlaces y foco (el botón principal es azul marino desde D-033) |

`action` es el celeste intenso oscurecido: blanco sobre `teal` da 3,82:1 y no cumple AA. El resto de tokens (superficies, líneas, texto secundario, éxito, aviso, error) está en `globals.css`.

### Afiche de convocatoria (D-033)

Las páginas se arman con campos de color, como un afiche. El grano (`grain`) es una imagen de fondo muy suave que va solo en esos campos y detrás del texto: el papel blanco y la hoja cuadriculada quedan limpios. La cabecera continúa el color del campo con el que abre la página (`field` en `SiteShell`).

| Token | Valor | Uso |
|---|---:|---|
| `mint` | `#BFEBE4` | Campo de la búsqueda, de publicar y de Para ti sin sesión |
| `sun` | `#FFD23F` | Lo elegido y campo de organizaciones |
| `hot` | `#C23B22` | Solo lo que cierra esta semana |

Cada tipo de oportunidad tiene un color para el texto y un fondo claro para su tarjeta (`--color-beca` y `--color-beca-tint`, y así con `curso`, `inter`, `volun`, `lider`, `conc`, `pas` y `emp`). La relación entre tipo, sticker y palabras vive en `lib/kinds.ts`. La ficha de una oportunidad abre con el campo de su tipo.

| Tipo | Texto | Papel |
|---|---:|---:|
| `beca` | `#7D5100` | `#FFE68F` |
| `curso` | `#4F30B5` | `#DDD4FF` |
| `inter` | `#1A50A6` | `#CDDFFF` |
| `volun` | `#17663A` | `#C6EED4` |
| `lider` | `#9C4012` | `#FFD6BE` |
| `conc` | `#A02456` | `#FFCFE1` |
| `pas` | `#0A6068` | `#BDE8E4` |
| `emp` | `#0F3151` | `#D5DFEA` |

La imagen para compartir (`app/oportunidades/[slug]/opengraph-image.tsx`) repite estos valores porque no puede leer el CSS: si cambia uno, se cambia también ahí.

El degradado azul → celeste → cian se reserva al símbolo y a la barra de búsqueda mientras carga. Nunca en botones, texto ni fondos de página.

### Cuaderno y collage (D-036)

LinkUp se ve como el cuaderno de un estudiante, el mismo lenguaje del Instagram (@linkup.bo): hojas cuadriculadas, recortes, hojas de calendario, stickers, resaltador y apuntes a mano. Cada pieza dice algo; ninguna es adorno suelto. Las utilidades viven en `app/globals.css`.

| Pieza | Utilidad | Qué dice |
|---|---|---|
| Hoja cuadriculada | `grid-paper` | El fondo de toda página: un cuaderno de colegio |
| Recorte con cinta | `taped` (`--tape-x`, `--tape-r`, `--tape-color`) | Un contenido pegado a la hoja: tarjetas, fichas, formularios |
| Hoja de calendario | `components/calendar-leaf.tsx` | El día que algo cierra. La franja lleva el color del tipo; roja solo si cierra esta semana, gris y tachada si ya cerró, ∞ si no tiene fecha |
| Calendario de pared | `components/closing-calendar.tsx` | Qué cierra cada día: un sticker por oportunidad, los días pasados tachados y hoy marcado con un círculo |
| Línea que sube | `components/application-progress.tsx`, `components/how-it-works.tsx` | El camino hasta el resultado: la `U` del logo, un escalón por etapa, termina en su flecha |
| Lista para marcar | `components/requirement-checklist.tsx` | Lo que piden, para ver qué falta |
| Resaltador | `highlighted` | Lo que urge: el título "Cierran esta semana" |
| Subrayado a lapicero | `scribbled` | Dónde estás en el menú |
| Apunte a mano | `hand`, `components/hand-note.tsx` | Una nota corta que explica una acción o un dato al margen ("2 abiertas") |
| Borde rasgado | `components/torn.tsx` | Dónde termina una hoja y empieza la de abajo: siempre entre dos campos de color y antes del pie |

Reglas:

- **Lo que se toca es redondo; lo que se lee es papel.** Botones, campos, menús y diálogos son redondeados, como stickers. Tarjetas, fichas y paneles son papel recortado, de esquinas casi rectas (6 px) y con sombra de papel (`shadow-paper`).
- **El amarillo marca lo elegido:** los stickers de la frase, la opción activa de un menú, el filtro elegido y la sección actual.
- **Un apunte por sección, como mucho.** Si no explica nada, se quita.
- "Cómo funciona" son tres pasos que suben por la línea del logo, no tres cajas.
- **La fecha manda.** En tarjetas, ficha, calendario e imagen para compartir, el cierre es lo primero que se ve, y siempre está escrito además de dibujado.

## Tipografía

- **Bricolage Grotesque:** títulos de página, sección y detalle, la frase de búsqueda y el texto de los stickers. Ancho 88–92 en títulos grandes.
- **Raleway 800:** solo el wordmark.
- **Lato 400/700:** cuerpo, controles, datos y metadatos. 900 solo en casos excepcionales.
- **Shantell Sans:** solo apuntes a mano de pocas palabras. Nunca texto de lectura.

El cuerpo no baja de 16 px en formularios.

## Layout y forma

- Contenedor de 1120 px con márgenes de 24 px (16 px en móvil). El directorio usa el ancho completo para alinearse con la cabecera. Formularios y textos largos van en una columna centrada más estrecha.
- Tarjetas en vez de listas (D-033). Una oportunidad es un recorte de papel del color de su tipo, levemente inclinado, con la hoja de calendario de su cierre, su sticker en la esquina y, bajo la línea de corte, dónde es, para qué edad y si cuesta (`components/opportunity-card.tsx`). «Gratis» solo aparece cuando la ficha lo dice. Si las tarjetas no llenan la última fila, la primera, que es la que cierra antes, crece y ocupa el hueco; una organización del directorio es un recorte blanco con sus oportunidades como tiras de color. Las tablas del panel y de administración siguen siendo listas.
- Radios: 14 px en campos, 6 px en papel (paneles, tarjetas y fichas); botones en píldora.
- Campos y selectores con borde de 2 px. Ningún selector usa el menú del navegador: todos abren la lista de `components/ui/select.tsx`, donde la opción elegida va en amarillo, como en la frase de la portada. En la frase, cada hueco es un sticker amarillo; mientras no tiene respuesta («¿cuántos?») es un espacio punteado. En los filtros, el tipo de oportunidad se elige por su sticker. Los estados vacíos son un espacio con borde punteado, esperando que se llene.
- Sombra de papel (`shadow-paper`) en recortes y fichas; sombra de popover en menús y diálogos. Botones sin sombra.
- Paneles sin borde: papel blanco sobre la cuadrícula. El borde queda para campos de formulario, logos con imagen y zonas para soltar archivos.
- El botón principal es una píldora azul marino, como "Ingresar" y "Publicar una oportunidad". Los secundarios, píldora con fondo `surface` y sin borde; los de peligro, con `danger-soft`.
- Pills solo para filtros o estados cortos.
- Controles táctiles de al menos 44 × 44 px.

## Stickers

Un sticker por tipo de oportunidad (`components/stickers.tsx`): arte plano con borde blanco troquelado. Viven sobre la `U` de la portada, donde tocar uno elige ese tipo, y en la esquina de cada tarjeta. Para ti tiene cuatro propios: guardados, postulaciones, alertas y perfil, que en los logros también marca un proyecto propio. Las organizaciones se muestran como stickers con su nombre hasta que suban su logo. Los stickers se inclinan entre 2 y 12 grados y se enderezan al pasar el mouse.

## Logos de startups

Un logo real se muestra en contenedor blanco neutro, sin recorte circular. Sin logo se muestran las iniciales sobre uno de cuatro tonos de la paleta, elegido a partir del nombre para que cada startup se distinga y conserve siempre el mismo.

## Movimiento

Transiciones de 120–160 ms; diálogos hasta 200 ms. Sin animaciones ambientales ni scroll reveal. Con `prefers-reduced-motion` se eliminan los desplazamientos.

En la portada hay un solo momento al cargar: la frase se asienta, la `U` se dibuja, aparece su flecha y los stickers se pegan uno por uno. Todo lo demás responde a una acción: la palabra elegida sube a su hueco, las tarjetas se reacomodan cuando cambia la búsqueda (View Transitions de React, `::view-transition-*` en `globals.css`) y la `U` se apaga cuando no hay resultados. Todo es CSS: nada mide posiciones ni encadena temporizadores, y nada se mueve en bucle (D-037).

## Voz

Español claro y latinoamericano, voz activa, frases cortas. Nada de grandilocuencia en la interfaz.

- Los títulos nombran la página o el estado ("Cómo verificamos", "Perfil"), sin punto final ni frases de póster.
- Cada página pública cierra con una pregunta útil y un solo botón que la responde, según lo que se acaba de leer (`closing` en `SiteShell`): "¿Viste una convocatoria que no está aquí?" → "Mándanosla".
- Decimos para quién es: "jóvenes en Bolivia" en la portada, las descripciones y la imagen para compartir. El logo no lleva país.
- Etiquetas en texto normal: nunca en mayúsculas ni con espaciado ancho, y sin numeración decorativa (01, 02…).
- La interfaz no justifica cada decisión: dice qué pasa y qué hacer.

| Usar | Evitar |
|---|---|
| Buscar | Descubrir el futuro |
| Postular | Aplicar ahora mismo |
| Ver fuente oficial | Saber más |
| Crear alerta | Activar inteligencia |
| No encontramos resultados | Ups, parece que aquí no hay nada |

`Aplicar` se reserva a filtros; para una oportunidad se dice `Postular`. No usar `Verificada` sin decir qué se verificó.

## Contraste

| Par | Relación | Uso |
|---|---:|---|
| `ink` sobre `canvas` | 12,17:1 | Todo texto |
| `body` sobre `canvas` | 7,21:1 | Párrafos |
| `action` sobre `canvas` | 4,90:1 | Enlaces y texto normal |
| blanco sobre `action` | 5,36:1 | Botón principal |
| `muted` sobre `canvas` | 5,02:1 | Texto secundario |
| `muted` sobre `surface` | 4,69:1 | Texto secundario sobre superficies |
| `body` sobre `mint` | 6,08:1 | Párrafos en un campo de color |
| `body` sobre `sun` | 5,45:1 | Párrafos en el campo de organizaciones |
| color de cada tipo sobre su papel | 4,95:1 o más | "Una beca", "Un concurso"… |
| `cyan` sobre `navy` | 5,61:1 | Lema y `Up` invertido |
| `on-navy-muted` sobre `navy` | 6,16:1 | Enlaces del pie |
| `teal` sobre `canvas` | 3,49:1 | Solo texto grande o no textual |
| `cyan` sobre `canvas` | 2,17:1 | Solo decorativo |

Sobre `mint`, `sun` y los papeles de color no se usan `muted`, `action` ni `hot` en texto normal: no llegan a 4,5:1. Ahí van `body`, `navy` o el color del tipo, y los enlaces usan `fieldLinkClass`; lo que cierra esta semana va en rojo sobre un papelito blanco.

Ningún estado se comunica solo con color.
