import { getSessionUser } from "@/lib/session";
import { quotationSchema } from "@/modules/quotations/schemas";
import { deleteQuotation, getQuotation, updateQuotation } from "@/modules/quotations/service";

type Ctx = { params: Promise<{ id: string }> };

const MESSAGES = {
  not_found: ["Cotización no encontrada", 404],
  locked: ["Solo se pueden modificar cotizaciones en borrador", 409],
  customer: ["Cliente no válido", 400],
} as const;

export async function GET(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const quotation = await getQuotation(user.companyId, id);
  if (!quotation) return Response.json({ error: MESSAGES.not_found[0] }, { status: 404 });
  return Response.json({ quotation });
}

export async function PUT(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = quotationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const result = await updateQuotation(user.companyId, id, parsed.data);
  if ("error" in result) {
    const error = result.error;
    if (error !== undefined) {
      const [message, status] = MESSAGES[error];
      return Response.json({ error: message }, { status });
    }
  }
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const result = await deleteQuotation(user.companyId, id);
  if ("error" in result) {
    const error = result.error;
    if (error !== undefined) {
      const [message, status] = MESSAGES[error];
      return Response.json({ error: message }, { status });
    }
  }
  return Response.json({ ok: true });
}
