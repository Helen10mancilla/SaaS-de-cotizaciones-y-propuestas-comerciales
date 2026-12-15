import { getSessionUser } from "@/lib/session";
import { createProductSchema } from "@/modules/products/schemas";
import { createProduct, listProducts } from "@/modules/products/service";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const q = new URL(req.url).searchParams.get("q") ?? undefined;
  const products = await listProducts(user.companyId, q);
  return Response.json({ products });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Datos inválidos", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const product = await createProduct(user.companyId, parsed.data);
  return Response.json({ product }, { status: 201 });
}