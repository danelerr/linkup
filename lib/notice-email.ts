import { dateParts, daysBetween } from "@/lib/dates";
import type { Email } from "@/lib/email";
import { kindColors } from "@/lib/kind-colors";
import { kindOf } from "@/lib/kinds";

// The emails LinkUp sends on its own (D-041). Each one is written once and
// comes out as plain text and as HTML; both say the same.

export type NoticeItem = {
  slug: string;
  title: string;
  type: string;
  organization: string;
  closesAt: string | null;
};

type Recipient = {
  email: string;
  /** Empty until the person writes their name. */
  name: string;
  /** Page with the button that turns these emails off. */
  offUrl: string;
  /** Address mail apps call for one-click unsubscribe (RFC 8058). */
  offRequestUrl: string;
};

type Section = { title: string; items: NoticeItem[] };

const colors = {
  navy: "#0f3151",
  body: "#3d5468",
  muted: "#5b6b7a",
  canvas: "#f3f5f7",
  mint: "#bfebe4",
  line: "#d6dee4",
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const clip = (value: string, length: number) =>
  value.length > length ? `${value.slice(0, length - 1).trimEnd()}…` : value;

/** "hoy", "mañana" or "el domingo 10 de enero". */
export function closingDay(closesAt: string, today: string) {
  const days = daysBetween(today, closesAt);
  if (days === 0) return "hoy";
  const { weekday, day, month } = dateParts(closesAt);
  const date = `${weekday} ${day} de ${month}`;
  return days === 1 ? `mañana, ${date}` : `el ${date}`;
}

const capitalize = (value: string) => value[0].toUpperCase() + value.slice(1);

const origin = (item: NoticeItem) =>
  `${capitalize(kindOf(item.type).article)} de ${item.organization}`;

const closing = (item: NoticeItem, today: string) =>
  item.closesAt ? `Cierra ${closingDay(item.closesAt, today)}` : "Sin fecha de cierre";

/** The calendar leaf of the site, drawn with a table so every app shows it. */
function leafHtml(item: NoticeItem) {
  const color = kindColors[kindOf(item.type).key];
  const date = item.closesAt ? dateParts(item.closesAt) : null;
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="60" style="border-collapse:separate;background:#ffffff;border-radius:6px;overflow:hidden">
<tr><td align="center" style="background:${color.strip};color:${color.onStrip};font-size:12px;line-height:20px;font-weight:bold">${date ? date.month : "abierta"}</td></tr>
<tr><td align="center" style="color:${colors.navy};font-size:28px;line-height:38px;font-weight:bold">${date ? date.day : "∞"}</td></tr></table>`;
}

function itemHtml(item: NoticeItem, today: string, site: string) {
  const color = kindColors[kindOf(item.type).key];
  const url = `${site}/oportunidades/${item.slug}`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 12px;background:${color.tint};border-radius:6px"><tr>
<td width="60" valign="top" style="padding:16px 0 16px 16px">${leafHtml(item)}</td>
<td valign="top" style="padding:16px">
<a href="${url}" style="color:${colors.navy};font-size:18px;line-height:24px;font-weight:bold;text-decoration:none">${escapeHtml(item.title)}</a>
<div style="margin-top:4px;color:${colors.body};font-size:15px;line-height:22px">${escapeHtml(origin(item))}</div>
<div style="margin-top:2px;color:${colors.navy};font-size:15px;line-height:22px;font-weight:bold">${closing(item, today)}</div>
</td></tr></table>`;
}

function compose({
  to,
  subject,
  site,
  intro,
  sections = [],
  today,
  action,
  outro,
}: {
  to: Recipient;
  subject: string;
  site: string;
  intro: string[];
  sections?: Section[];
  today: string;
  action: { label: string; url: string };
  outro?: string;
}): Email {
  const hello = to.name ? `Hola, ${to.name.split(/\s+/)[0]}:` : "Hola:";
  const why = "Te escribimos porque tienes una cuenta en LinkUp.";
  const text = [
    hello,
    ...intro,
    ...sections.map((section) =>
      [
        section.title,
        ...section.items.map(
          (item) =>
            `- ${item.title}\n  ${origin(item)}. ${closing(item, today)}.\n  ${site}/oportunidades/${item.slug}`,
        ),
      ].join("\n\n"),
    ),
    `${action.label}: ${action.url}`,
    ...(outro ? [outro] : []),
    `—\n${why}\nDejar de recibir estos correos: ${to.offUrl}`,
  ].join("\n\n");
  const paragraph = (value: string) =>
    `<p style="margin:0 0 16px;color:${colors.body};font-size:16px;line-height:26px">${escapeHtml(value)}</p>`;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${colors.canvas};font-family:Lato,Helvetica,Arial,sans-serif">
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${colors.canvas}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;background:#ffffff;border-radius:6px;overflow:hidden">
<tr><td style="background:${colors.mint};padding:18px 24px;color:${colors.navy};font-size:22px;font-weight:bold">Link<span style="color:#0d7680">Up</span></td></tr>
<tr><td style="padding:24px">
${paragraph(hello)}${intro.map(paragraph).join("")}
${sections
  .map(
    (section) =>
      `<h2 style="margin:24px 0 12px;color:${colors.navy};font-size:18px;line-height:24px">${escapeHtml(section.title)}</h2>${section.items.map((item) => itemHtml(item, today, site)).join("")}`,
  )
  .join("")}
<p style="margin:24px 0"><a href="${action.url}" style="display:inline-block;background:${colors.navy};color:#ffffff;border-radius:999px;padding:13px 24px;font-size:16px;font-weight:bold;text-decoration:none">${escapeHtml(action.label)}</a></p>
${outro ? paragraph(outro) : ""}
</td></tr>
<tr><td style="border-top:1px solid ${colors.line};padding:16px 24px;color:${colors.muted};font-size:13px;line-height:20px">${why} <a href="${escapeHtml(to.offUrl)}" style="color:${colors.muted}">Dejar de recibir estos correos</a></td></tr>
</table></td></tr></table></body></html>`;
  return {
    to: to.email,
    subject,
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${to.offRequestUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

/** One email a day at most: what closes soon and what is new for the alerts. */
export function digestEmail(input: {
  to: Recipient;
  site: string;
  today: string;
  closing: NoticeItem[];
  matches: NoticeItem[];
}): Email {
  const { closing: soon, matches, today } = input;
  const [first] = soon;
  const subject = first
    ? soon.length === 1
      ? `Cierra ${closingDay(first.closesAt!, today)}: ${clip(first.title, 70)}`
      : `${soon.length} oportunidades que guardaste están por cerrar`
    : matches.length === 1
      ? `Nueva para ti: ${clip(matches[0].title, 80)}`
      : `${matches.length} oportunidades nuevas para tus alertas`;
  return compose({
    to: input.to,
    site: input.site,
    today,
    subject,
    intro: [],
    sections: [
      ...(soon.length ? [{ title: "Guardaste esto y está por cerrar", items: soon }] : []),
      ...(matches.length
        ? [{ title: "Nuevo para tus alertas", items: matches }]
        : []),
    ],
    action: soon.length
      ? { label: "Ver mis guardados", url: `${input.site}/para-ti/guardados` }
      : { label: "Ver mis alertas", url: `${input.site}/para-ti/alertas` },
    outro: soon.length
      ? "¿Ya postulaste? Regístralo en LinkUp y no te recordamos esa fecha."
      : undefined,
  });
}

/** What each change means for the person who applied. */
const statusCopy: Record<
  string,
  (organization: string, title: string) => { subject: string; text: string }
> = {
  contactada: (organization, title) => ({
    subject: `${organization} se comunicó contigo`,
    text: `${organization} marcó que ya se comunicó contigo por tu postulación a “${title}”. Revisa tu correo y tus mensajes.`,
  }),
  entrevista: (organization, title) => ({
    subject: `Pasaste a entrevista: ${clip(title, 70)}`,
    text: `Tu postulación a “${title}” pasó a entrevista. El día y la hora los coordina ${organization}.`,
  }),
  oferta: (organization, title) => ({
    subject: `${organization} tiene una oferta para ti`,
    text: `${organization} marcó tu postulación a “${title}” con una oferta. Los detalles te los da la organización.`,
  }),
  seleccionada: (organization, title) => ({
    subject: `Te seleccionaron: ${clip(title, 70)}`,
    text: `${organization} te seleccionó en “${title}”. Felicidades. El siguiente paso lo coordina la organización.`,
  }),
  no_continua: (organization, title) => ({
    subject: `Novedades de tu postulación a ${organization}`,
    text: `Esta vez tu postulación a “${title}” no continúa. Queda registrada en Para ti, y puedes ver qué más está abierto ahora.`,
  }),
};

export function statusEmail(input: {
  to: Recipient;
  site: string;
  today: string;
  status: string;
  title: string;
  organization: string;
}): Email | null {
  const copy = statusCopy[input.status]?.(input.organization, input.title);
  if (!copy) return null;
  return compose({
    to: input.to,
    site: input.site,
    today: input.today,
    subject: copy.subject,
    intro: [copy.text],
    action:
      input.status === "no_continua"
        ? { label: "Ver qué está abierto", url: `${input.site}/` }
        : {
            label: "Ver mi postulación",
            url: `${input.site}/para-ti/postulaciones`,
          },
  });
}
