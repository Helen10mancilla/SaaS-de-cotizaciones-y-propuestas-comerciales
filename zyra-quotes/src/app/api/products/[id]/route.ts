import { getSessionUser } from "@/lib/session";
import { updateProductSchema } from "@/modules/products/schemas";
import { deleteProduct, updateProduct } from "@/modules/products/service";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const ok = await updateProduct(user.companyId, id, parsed.data);
  if (!ok) return Response.json({ error: "Producto no encontrado" }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const ok = await deleteProduct(user.companyId, id);
  if (!ok) return Response.json({ error: "Producto no encontrado" }, { status: 404 });
  return Response.json({ ok: true });
}