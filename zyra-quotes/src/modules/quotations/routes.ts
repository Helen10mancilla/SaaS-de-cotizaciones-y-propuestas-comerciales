import { getSessionUser } from "@/lib/session";
import { quotationSchema } from "@/modules/quotations/schemas";
import { createQuotation, listQuotations } from "@/modules/quotations/service";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });
  return Response.json({ quotations: await listQuotations(user.companyId) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = quotationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const result = await createQuotation(user.companyId, parsed.data);
  if ("error" in result) {
    return Response.json({ error: "Cliente no válido" }, { status: 400 });
  }
  return Response.json({ id: result.quotation.id }, { status: 201 });
}