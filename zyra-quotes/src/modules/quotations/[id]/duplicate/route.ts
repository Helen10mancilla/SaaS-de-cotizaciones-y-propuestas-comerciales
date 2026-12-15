import { getSessionUser } from "@/lib/session";
import { duplicateQuotation } from "@/modules/quotations/service";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const result = await duplicateQuotation(user.companyId, id);
  if ("error" in result) {
    return Response.json({ error: "Cotización no encontrada" }, { status: 404 });
  }
  return Response.json({ id: result.quotation.id }, { status: 201 });
}