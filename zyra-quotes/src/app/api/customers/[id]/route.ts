import { getSessionUser } from "@/lib/session";
import { updateCustomerSchema } from "@/modules/customers/schemas";
import { deleteCustomer, updateCustomer } from "@/modules/customers/service";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = updateCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const ok = await updateCustomer(user.companyId, id, parsed.data);
  if (!ok) return Response.json({ error: "Cliente no encontrado" }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const ok = await deleteCustomer(user.companyId, id);
    if (!ok) return Response.json({ error: "Cliente no encontrado" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    // P2003: el cliente tiene cotizaciones asociadas (relación Restrict)
    if ((e as { code?: string }).code === "P2003") {
      return Response.json(
        { error: "No se puede eliminar: el cliente tiene cotizaciones" },
        { status: 409 },
      );
    }
    throw e;
  }
}