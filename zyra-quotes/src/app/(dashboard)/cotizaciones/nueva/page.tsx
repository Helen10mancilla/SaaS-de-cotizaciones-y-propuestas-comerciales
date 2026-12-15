import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { QuotationForm } from "../quotation-form";

export default async function NuevaCotizacionPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [customers, products, company] = await Promise.all([
    prisma.customer.findMany({
      where: { companyId: user.companyId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { companyId: user.companyId, active: true },
      orderBy: { name: "asc" },
    }),
    prisma.company.findUnique({ where: { id: user.companyId }, select: { currency: true } }),
  ]);

  if (customers.length === 0) {
    return (
      <section>
        <h1>Nueva cotización</h1>
        <p>Primero necesitas registrar al menos un cliente. <Link href="/clientes">Ir a clientes</Link></p>
      </section>
    );
  }

  const defaultValidUntil = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return (
    <section>
      <h1>Nueva cotización</h1>
      <QuotationForm
        customers={customers}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          unitPrice: p.unitPrice.toString(),
          taxPercent: p.taxPercent.toString(),
        }))}
        currency={company?.currency ?? "COP"}
        defaultValidUntil={defaultValidUntil}
      />
    </section>
  );
}