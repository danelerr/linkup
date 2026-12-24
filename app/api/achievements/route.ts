import { NextResponse } from "next/server";
import { z } from "zod";
import { achievementTypes } from "@/lib/achievement-types";
import { addAchievement, deleteAchievement } from "@/lib/achievements";
import { todayIso } from "@/lib/dates";
import { getCurrentUser } from "@/lib/session";
import { syncUser } from "@/lib/user-data";
import { httpUrlSchema } from "@/lib/validation";

const createSchema = z.object({
  title: z.string().trim().min(3).max(120),
  type: z.enum(achievementTypes),
  place: z.string().trim().max(100),
  year: z
    .number()
    .int()
    .min(1990)
    .refine((year) => year <= Number(todayIso().slice(0, 4))),
  url: z.union([z.literal(""), httpUrlSchema]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Debes ingresar." }, { status: 401 });
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Revisa el nombre, el año y el enlace." },
      { status: 400 },
    );
  await syncUser(user);
  const id = await addAchievement(user.userId, parsed.data);
  if (!id)
    return NextResponse.json(
      { error: "Ya tienes 30 logros. Quita uno para agregar otro." },
      { status: 409 },
    );
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Debes ingresar." }, { status: 401 });
  const parsed = z
    .object({ id: z.uuid() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success || !(await deleteAchievement(user.userId, parsed.data.id)))
    return NextResponse.json(
      { error: "No encontramos ese logro." },
      { status: 404 },
    );
  return NextResponse.json({ ok: true });
}
