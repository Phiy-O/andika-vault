import { NextResponse } from "next/server";
import { readJsonObject } from "@/src/lib/api-request";
import { requireAdmin } from "@/src/lib/auth";
import { skillService } from "@/src/services";
import { updateSkill } from "@/src/actions/skill";
import { revalidatePublicContent } from "@/src/lib/revalidate-public";
import { cleanupCloudinaryImages } from "@/src/lib/cloudinary-cleanup";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  const previous = await skillService.getById(id);
  const result = await updateSkill(id, body);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  if (previous?.iconSrc && previous.iconSrc !== result.data?.iconSrc) {
    await cleanupCloudinaryImages([previous.iconSrc]);
  }
  return NextResponse.json(result.data);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  try {
    const skill = await skillService.getById(id);
    await skillService.delete(id);
    if (skill?.iconSrc) await cleanupCloudinaryImages([skill.iconSrc]);
    revalidatePublicContent();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete skill" },
      { status: 500 }
    );
  }
}
