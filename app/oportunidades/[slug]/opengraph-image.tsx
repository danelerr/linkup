import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { stickerArt } from "@/components/stickers";
import { opportunityBySlug, organizationForOpportunity } from "@/lib/catalog";
import { dateParts, todayIso } from "@/lib/dates";
import { kindColors } from "@/lib/kind-colors";
import { kindOf } from "@/lib/kinds";
import { shareFonts } from "@/lib/share-fonts";

export const dynamic = "force-dynamic";
export const alt = "La oportunidad, quién la ofrece y cuándo cierra";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const navy = "#0f3151";
const body = "#3d5468";

const symbol = readFile(join(process.cwd(), "public/marca/simbolo.svg"), "base64");

/** The card people see when someone shares an opportunity on WhatsApp. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const opportunity = await opportunityBySlug(slug);
  const organization =
    opportunity && (await organizationForOpportunity(opportunity));
  if (!opportunity || !organization) notFound();
  const kind = kindOf(opportunity.type);
  const color = kindColors[kind.key];
  const { closesAt, title } = opportunity;
  const date = closesAt ? dateParts(closesAt) : null;
  const closed = Boolean(closesAt && closesAt < todayIso());
  const [fonts, logo] = await Promise.all([shareFonts(), symbol]);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "58px 64px 52px",
          background: color.tint,
          color: navy,
          fontFamily: "Lato",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 770 }}>
            <div style={{ display: "flex", fontSize: 32, color: body }}>
              <span style={{ color: color.ink, marginRight: 9, flexShrink: 0 }}>
                {kind.article[0].toUpperCase() + kind.article.slice(1)}
              </span>
              <div style={{ display: "block", lineClamp: 1 }}>{`de ${organization.name}`}</div>
            </div>
            <div
              style={{
                display: "block",
                marginTop: 18,
                fontFamily: "Bricolage",
                fontSize: title.length > 62 ? 50 : title.length > 40 ? 58 : 80,
                lineHeight: 1.04,
                lineClamp: 4,
                letterSpacing: "-0.03em",
              }}
            >
              {title}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              position: "relative",
              width: 270,
              height: 270,
              marginTop: -6,
              transform: "rotate(9deg)",
            }}
          >
            <svg width="270" height="270" viewBox="0 0 120 120">
              {stickerArt[kind.key]}
            </svg>
            {kind.key === "conc" && (
              <div
                style={{
                  position: "absolute",
                  top: 99,
                  left: 0,
                  display: "flex",
                  justifyContent: "center",
                  width: 270,
                  fontFamily: "Bricolage",
                  fontSize: 54,
                  color: "#fff",
                  transform: "rotate(-10deg)",
                }}
              >
                ¡Gana!
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {date && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: 150,
                  height: 158,
                  marginRight: 30,
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#fff",
                  transform: "rotate(-3deg)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    height: 48,
                    fontSize: date.month.length > 8 ? 23 : 27,
                    background: closed ? "#5b6b7a" : color.strip,
                    color: closed ? "#fff" : color.onStrip,
                  }}
                >
                  {date.month}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: 4,
                    fontFamily: "Bricolage",
                    fontSize: 86,
                    lineHeight: 1.1,
                    letterSpacing: "-0.05em",
                  }}
                >
                  {date.day}
                </div>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 40 }}>
                {date
                  ? `${closed ? "Cerró" : "Cierra"} el ${date.day} de ${date.month}`
                  : "Sin fecha de cierre"}
              </div>
              <div style={{ display: "flex", marginTop: 4, fontSize: 28, color: body }}>
                {date ? `de ${date.year}` : "Postula cuando quieras"}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={`data:image/svg+xml;base64,${logo}`}
              width={58}
              height={60}
              alt=""
            />
            <div
              style={{
                display: "flex",
                marginLeft: 14,
                fontFamily: "Raleway",
                fontSize: 44,
                letterSpacing: "-0.02em",
              }}
            >
              <span>Link</span>
              <span style={{ color: "#11909d" }}>Up</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length && { fonts }),
      headers: {
        // Networks fetch it once per share; an edit shows within the hour.
        "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
