import type { Metadata } from "next";
import { ExploreApp } from "@/components/explore-app";
import { SiteShell } from "@/components/site-shell";
import { getDirectory } from "@/lib/directory";
import { parseFilters } from "@/lib/directory-filters";

export const metadata: Metadata = {
  title: "Organizaciones",
  alternates: { canonical: "/organizaciones" },
};

/** Who publishes on LinkUp, with their openings (D-033, D-035). */
export default async function OrganizationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const data = await getDirectory(filters);

  return (
    <SiteShell field="var(--color-sun)" bleed>
      <ExploreApp filters={filters} data={data} />
    </SiteShell>
  );
}
