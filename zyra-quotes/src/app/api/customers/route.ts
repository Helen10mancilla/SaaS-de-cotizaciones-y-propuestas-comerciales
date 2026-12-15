import { getSessionUser } from "@/lib/session";
import { createCustomerSchema } from "@/modules/customers/schemas";
import { createCustomer, listCustomers } from "@/modules/customers/service";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const q = new URL(req.url).searchParams.get("q") ?? undefined;
  const customers = await listCustomers(user.companyId, q);
  return Response.json({ customers });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const customer = await createCustomer(user.companyId, parsed.data);
  return Response.json({ customer }, { status: 201 });
}