import type { Metadata } from "next";
import { OpportunityResults } from "@/components/home/opportunity-results";
import { OrganizationWall } from "@/components/home/organization-wall";
import { PublishBand } from "@/components/home/publish-band";
import { SentenceHome } from "@/components/home/sentence-home";
import { HowItWorks, HowItWorksLink } from "@/components/how-it-works";
import { SiteShell } from "@/components/site-shell";
import { getHomeData } from "@/lib/home";
import { parseSentence, parseView } from "@/lib/sentence";

export const metadata: Metadata = {
  title: { absolute: "LinkUp | Oportunidades para jóvenes en Bolivia" },
  alternates: { canonical: "/" },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sentence = parseSentence(params);
  const page = typeof params.pagina === "string" ? Number(params.pagina) : 1;
  const view = parseView(params.vista);
  const data = await getHomeData(
    sentence,
    Number.isSafeInteger(page) && page > 0 ? page : 1,
    view,
  );

  return (
    <SiteShell field="var(--color-mint)" edge="var(--color-mint)" bleed>
      <SentenceHome
        initial={sentence}
        view={view}
        total={data.total}
        nearest={data.nearest}
        today={data.today}
      />
      <OpportunityResults data={data} sentence={sentence} view={view} />
      <HowItWorks
        action={
          <HowItWorksLink href="/para-ti">Ver qué hay en Para ti</HowItWorksLink>
        }
      />
      <OrganizationWall
        organizations={data.wall}
        more={data.moreOrganizations}
      />
      <PublishBand />
    </SiteShell>
  );
}
