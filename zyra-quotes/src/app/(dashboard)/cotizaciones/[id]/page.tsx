import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { getQuotation } from "@/modules/quotations/service";
import { STATUS_LABEL } from "@/modules/quotations/status";
import { QuotationForm } from "../quotation-form";

type Props = { params: Promise<{ id: string }> };

export default async function EditarCotizacionPage({ params }: Props) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const quotation = await getQuotation(user.companyId, id);
  if (!quotation) notFound();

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

  return (
    <section>
      <h1>
        Cotización {String(quotation.number).padStart(4, "0")}{" "}
        <span className={`badge badge-${quotation.status.toLowerCase()}`}>
          {STATUS_LABEL[quotation.status]}
        </span>
      </h1>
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
        defaultValidUntil=""
        quotation={{
          id: quotation.id,
          locked: quotation.status !== "DRAFT",
          customerId: quotation.customerId,
          title: quotation.title,
          validUntil: quotation.validUntil ? quotation.validUntil.toISOString().slice(0, 10) : "",
          terms: quotation.terms ?? "",
          notes: quotation.notes ?? "",
          items: quotation.items.map((i) => ({
            name: i.name,
            description: i.description ?? "",
            quantity: i.quantity.toString(),
            unitPrice: i.unitPrice.toString(),
            discountPercent: i.discountPercent.toString(),
            taxPercent: i.taxPercent.toString(),
          })),
        }}
      />
    </section>
  );
}