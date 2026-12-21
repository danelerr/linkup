# Marca e interfaz

Identidad tomada del tablero de marca de septiembre de 2026 (D-026). Los valores viven en `app/globals.css`; si cambian, se cambian primero aquí.

## Nombre y logotipo

Se escribe **LinkUp**. No `LinkUP`, `Link UP` ni `Link - Up`.

| Archivo | Uso |
|---|---|
| `public/marca/simbolo.svg` | Símbolo a color sobre fondos claros y favicon vectorial |
| `public/marca/simbolo-blanco.svg` | Símbolo sobre azul oscuro |

El lockup es el símbolo más el wordmark en Raleway 800 (el único uso de Raleway), armado con texto real en `components/brand.tsx`: `Link` en azul oscuro y `Up` en celeste intenso (sobre azul oscuro: blanco y cian). Derivados: `public/favicon.png` (64 px), `public/apple-touch-icon.png` (180 px) y `public/og.png` (1200 × 630).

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

Las páginas se arman con campos de color, como un afiche, y una textura de grano muy suave encima (`grain`, sin modo de mezcla para que no pese en teléfonos modestos).

| Token | Valor | Uso |
|---|---:|---|
| `mint` | `#CDEEE9` | Campo de la búsqueda y de publicar |
| `sun` | `#FFD23F` | Stickers de la frase y campo de organizaciones |
| `hot` | `#C23B22` | Solo lo que cierra esta semana |

Cada tipo de oportunidad tiene un color para el texto y un fondo claro para su tarjeta (`--color-beca` y `--color-beca-tint`, y así con `curso`, `inter`, `volun`, `lider`, `conc`, `pas` y `emp`). La relación entre tipo, sticker y palabras vive en `lib/kinds.ts`.

El degradado azul → celeste → cian se reserva al símbolo y a la barra de búsqueda mientras carga. Nunca en botones, texto ni fondos de página.

### Cuaderno y collage (D-036)

LinkUp se ve como el cuaderno de un estudiante, el mismo lenguaje del Instagram (@linkup.bo): hojas cuadriculadas, recortes pegados con cinta, sellos, resaltador y apuntes a mano. Cada pieza dice algo; ninguna es adorno suelto. Las utilidades viven en `app/globals.css`.

| Pieza | Utilidad | Qué dice |
|---|---|---|
| Hoja cuadriculada | `grid-paper` | El fondo de toda página: un cuaderno de colegio |
| Recorte con cinta | `taped` (`--tape-x`, `--tape-r`, `--tape-color`) | Un contenido pegado a la hoja: tarjetas, fichas, formularios |
| Sello | `stamp` | Una fecha o un estado. Rojo solo si cierra esta semana |
| Resaltador | `highlighted` | Lo que urge: el título "Cierran esta semana" |
| Subrayado a lapicero | `scribbled` | Dónde estás en el menú |
| Apunte a mano | `hand`, `components/hand-note.tsx` | Una nota corta que explica una acción o un dato al margen ("2 abiertas") |
| Borde rasgado | `torn-edge` | Dónde termina una hoja y empieza la de abajo |

Reglas:

- **Lo que se toca es redondo; lo que se lee es papel.** Botones, campos, menús y diálogos son redondeados, como stickers. Tarjetas, fichas y paneles son papel recortado, de esquinas casi rectas (5 px) y con sombra de papel (`shadow-paper`).
- **El amarillo marca lo elegido:** los stickers de la frase, la opción activa de un menú, el filtro elegido y la sección actual.
- **Un apunte por sección, como mucho.** Si no explica nada, se quita.
- "Cómo funciona" es una hoja de cuaderno con tres pasos, no tres cajas.

## Tipografía

- **Bricolage Grotesque:** títulos de página, sección y detalle, la frase de búsqueda y el texto de los stickers. Ancho 88–92 en títulos grandes.
- **Raleway 800:** solo el wordmark.
- **Lato 400/700:** cuerpo, controles, datos y metadatos. 900 solo en casos excepcionales.
- **Shantell Sans:** solo apuntes a mano de pocas palabras y los títulos de la hoja "Cómo funciona". Nunca texto de lectura.

El cuerpo no baja de 16 px en formularios.

## Layout y forma

- Contenedor de 1120 px con márgenes de 24 px (16 px en móvil). El directorio usa el ancho completo para alinearse con la cabecera. Formularios y textos largos van en una columna centrada más estrecha.
- Tarjetas en vez de listas (D-033). Una oportunidad es un recorte de papel del color de su tipo, levemente inclinado y pegado con cinta, con su sticker en la esquina y la fecha de cierre sellada (`components/opportunity-card.tsx`); una organización del directorio es un recorte blanco con sus oportunidades como tiras de color. Las tablas del panel y de administración siguen siendo listas.
- Radios: 14 px en campos, 5 px en papel (paneles, tarjetas y fichas); botones en píldora.
- Campos y selectores con borde de 2 px. Ningún selector usa el menú del navegador: todos abren la lista de `components/ui/select.tsx`, donde la opción elegida va en amarillo, como en la frase de la portada. En la frase, cada hueco es un sticker amarillo; mientras no tiene respuesta («¿cuántos?») es un espacio punteado. En los filtros, el tipo de oportunidad se elige por su sticker. Los estados vacíos son un espacio con borde punteado, esperando que se llene.
- Sombra de papel (`shadow-paper`) en recortes y fichas; sombra de popover en menús y diálogos. Botones sin sombra.
- Paneles sin borde: papel blanco sobre la cuadrícula. El borde queda para campos de formulario, logos con imagen y zonas para soltar archivos.
- El botón principal es una píldora azul marino, como "Ingresar" y "Publicar una oportunidad". Los secundarios, píldora con fondo `surface` y sin borde; los de peligro, con `danger-soft`.
- Pills solo para filtros o estados cortos.
- Controles táctiles de al menos 44 × 44 px.

## Stickers

Un sticker por tipo de oportunidad (`components/stickers.tsx`): arte plano con borde blanco troquelado. Viven sobre la `U` de la portada, donde tocar uno elige ese tipo, y en la esquina de cada tarjeta. Para ti tiene cuatro propios: guardados, postulaciones, alertas y perfil. Las organizaciones se muestran como stickers con su nombre hasta que suban su logo. Los stickers se inclinan entre 2 y 12 grados y se enderezan al pasar el mouse.

## Logos de startups

Un logo real se muestra en contenedor blanco neutro, sin recorte circular. Sin logo se muestran las iniciales sobre uno de cuatro tonos de la paleta, elegido a partir del nombre para que cada startup se distinga y conserve siempre el mismo.

## Movimiento

Transiciones de 120–160 ms; diálogos hasta 200 ms. Sin animaciones ambientales ni scroll reveal. Con `prefers-reduced-motion` se eliminan los desplazamientos.

En la portada hay un solo momento al cargar: la frase se asienta, la `U` se dibuja, aparece su flecha y los stickers se pegan uno por uno. Todo lo demás responde a una acción: la palabra elegida sube a su hueco, las tarjetas se reacomodan cuando cambia la búsqueda (View Transitions de React, `::view-transition-*` en `globals.css`) y la `U` se apaga cuando no hay resultados. Todo es CSS: nada mide posiciones ni encadena temporizadores, y nada se mueve en bucle (D-037).

## Voz

Español claro y latinoamericano, voz activa, frases cortas. Nada de grandilocuencia en la interfaz.

- Los títulos nombran la página o el estado ("Cómo verificamos", "Perfil"), sin punto final ni frases de póster.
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
| `cyan` sobre `navy` | 5,61:1 | Lema y `Up` invertido |
| `on-navy-muted` sobre `navy` | 6,16:1 | Enlaces del pie |
| `teal` sobre `canvas` | 3,49:1 | Solo texto grande o no textual |
| `cyan` sobre `canvas` | 2,17:1 | Solo decorativo |

Ningún estado se comunica solo con color.
