import { opportunityTypes } from "@/lib/catalog-types";

/** What an achievement can be: any kind of opportunity, or an own project. */
export const achievementTypes = [...opportunityTypes, "Proyecto"] as const;
export type AchievementType = (typeof achievementTypes)[number];

/** Who says it happened. Shown as is; nothing is called just "verificado". */
export type Proof = "organization" | "linkup" | "self";

export type TrajectoryItem = {
  id: string;
  title: string;
  type: string;
  place: string;
  year: number;
  url: string;
  proof: Proof;
  /** Written by hand; the rest comes from an application in LinkUp. */
  manual: boolean;
};

export function proofLabel(item: Pick<TrajectoryItem, "proof" | "place">) {
  if (item.proof === "organization") return `Confirmado por ${item.place}`;
  return item.proof === "linkup" ? "Confirmado por LinkUp" : "";
}
