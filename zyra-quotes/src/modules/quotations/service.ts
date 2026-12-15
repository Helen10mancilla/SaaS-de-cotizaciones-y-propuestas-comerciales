import { prisma } from "@/lib/prisma";
import { calcTotals } from "./calc";
import type { QuotationInput } from "./schemas";

function itemsData(items: QuotationInput["items"]) {
  return items.map((it, index) => ({
    position: index,
    name: it.name,
    description: it.description ?? null,
    quantity: it.quantity,
    unitPrice: it.unitPrice,
    discountPercent: it.discountPercent,
    taxPercent: it.taxPercent,
  }));
}

async function customerBelongsToCompany(companyId: string, customerId: string) {
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, companyId },
    select: { id: true },
  });
  return !!customer;
}

export function listQuotations(companyId: string) {
  return prisma.quotation.findMany({
    where: { companyId },
    include: { customer: { select: { name: true } } },
    orderBy: { number: "desc" },
    take: 200,
  });
}

export function getQuotation(companyId: string, id: string) {
  return prisma.quotation.findFirst({
    where: { id, companyId },
    include: { items: { orderBy: { position: "asc" } }, customer: { select: { name: true } } },
  });
}

export async function createQuotation(companyId: string, data: QuotationInput) {
  if (!(await customerBelongsToCompany(companyId, data.customerId))) {
    return { error: "customer" as const };
  }
  const totals = calcTotals(data.items);

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const quotation = await prisma.$transaction(async (tx) => {
        const last = await tx.quotation.findFirst({
          where: { companyId },
          orderBy: { number: "desc" },
          select: { number: true },
        });
        return tx.quotation.create({
          data: {
            companyId,
            customerId: data.customerId,
            number: (last?.number ?? 0) + 1,
            title: data.title,
            validUntil: data.validUntil ?? null,
            terms: data.terms ?? null,
            notes: data.notes ?? null,
            ...totals,
            items: { create: itemsData(data.items) },
            events: { create: { type: "CREATED" } },
          },
        });
      });
      return { quotation };
    } catch (e) {
      // P2002: otro usuario tomó el mismo número a la vez, se reintenta
      if ((e as { code?: string }).code !== "P2002" || attempt === 2) throw e;
    }
  }
  throw new Error("No se pudo asignar el número de cotización");
}

export async function updateQuotation(companyId: string, id: string, data: QuotationInput) {
  const existing = await prisma.quotation.findFirst({
    where: { id, companyId },
    select: { status: true },
  });
  if (!existing) return { error: "not_found" as const };
  if (existing.status !== "DRAFT") return { error: "locked" as const };
  if (!(await customerBelongsToCompany(companyId, data.customerId))) {
    return { error: "customer" as const };
  }

  const totals = calcTotals(data.items);
  await prisma.$transaction([
    prisma.quotationItem.deleteMany({ where: { quotationId: id } }),
    prisma.quotation.update({
      where: { id },
      data: {
        customerId: data.customerId,
        title: data.title,
        validUntil: data.validUntil ?? null,
        terms: data.terms ?? null,
        notes: data.notes ?? null,
        ...totals,
        items: { create: itemsData(data.items) },
        events: { create: { type: "EDITED" } },
      },
    }),
  ]);
  return { ok: true as const };
}

export async function duplicateQuotation(companyId: string, id: string) {
  const original = await getQuotation(companyId, id);
  if (!original) return { error: "not_found" as const };

  return createQuotation(companyId, {
    customerId: original.customerId,
    title: `${original.title} (copia)`.slice(0, 160),
    validUntil: null,
    terms: original.terms,
    notes: original.notes,
    items: original.items.map((i) => ({
      name: i.name,
      description: i.description,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
      discountPercent: Number(i.discountPercent),
      taxPercent: Number(i.taxPercent),
    })),
  });
}

export async function deleteQuotation(companyId: string, id: string) {
  const existing = await prisma.quotation.findFirst({
    where: { id, companyId },
    select: { status: true },
  });
  if (!existing) return { error: "not_found" as const };
  if (existing.status !== "DRAFT") return { error: "locked" as const };
  await prisma.quotation.deleteMany({ where: { id, companyId } });
  return { ok: true as const };
}