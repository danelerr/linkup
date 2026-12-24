import { z } from "zod";
import { addStep } from "@/lib/results";
import { kinds, type KindKey } from "@/lib/kinds";
import { countedSteps } from "@/lib/steps";

const kindKeys = Object.values(kinds).map((kind) => kind.key);
const schema = z.object({
  step: z.enum(countedSteps),
  kind: z.enum(["", ...kindKeys] as ["", ...KindKey[]]),
});

/** Adds one to a daily total. Reads no cookie and keeps no address. */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  await addStep(parsed.data.step, parsed.data.kind);
  return new Response(null, { status: 204 });
}
