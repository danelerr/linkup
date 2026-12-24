import { NextResponse } from "next/server";
import { z } from "zod";
import { requestResultCheck } from "@/lib/achievements";
import { getCurrentUser } from "@/lib/session";
import { httpUrlSchema } from "@/lib/validation";

const schema = z.object({
  applicationId: z.uuid(),
  evidence: z.string().trim().min(10).max(500),
  url: z.union([z.literal(""), httpUrlSchema]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Debes ingresar." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Cuéntanos cómo te avisaron y revisa el enlace." },
      { status: 400 },
    );
  if (!(await requestResultCheck(user.userId, parsed.data)))
    return NextResponse.json(
      { error: "Este resultado ya se envió o no se puede confirmar." },
      { status: 409 },
    );
  return NextResponse.json({ ok: true }, { status: 201 });
}
