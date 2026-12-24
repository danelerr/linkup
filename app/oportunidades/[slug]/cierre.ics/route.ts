import { opportunityBySlug, organizationForOpportunity } from "@/lib/catalog";
import { closingEvent } from "@/lib/ics";
import { siteOrigin } from "@/lib/site";

/** The closing date of an opportunity, to add to any calendar. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const opportunity = await opportunityBySlug(slug);
  const organization =
    opportunity && (await organizationForOpportunity(opportunity));
  if (!opportunity?.closesAt || !organization)
    return new Response("No encontramos esa fecha de cierre.", { status: 404 });
  const origin = siteOrigin(new URL(request.url).origin);
  return new Response(
    closingEvent(
      { ...opportunity, closesAt: opportunity.closesAt },
      organization.name,
      `${origin}/oportunidades/${opportunity.slug}`,
    ),
    {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${opportunity.slug}.ics"`,
        "Cache-Control": "no-store",
      },
    },
  );
}
