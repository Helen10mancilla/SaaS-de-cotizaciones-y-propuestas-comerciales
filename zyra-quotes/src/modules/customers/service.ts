import { prisma } from "@/lib/prisma";
import type { CreateCustomerInput, UpdateCustomerInput } from "./schemas";

export function listCustomers(companyId: string, search?: string) {
  return prisma.customer.findMany({
    where: {
      companyId,
      ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export function createCustomer(companyId: string, data: CreateCustomerInput) {
  return prisma.customer.create({ data: { ...data, companyId } });
}

export async function updateCustomer(companyId: string, id: string, data: UpdateCustomerInput) {
  const result = await prisma.customer.updateMany({ where: { id, companyId }, data });
  return result.count > 0;
}

export async function deleteCustomer(companyId: string, id: string) {
  const result = await prisma.customer.deleteMany({ where: { id, companyId } });
  return result.count > 0;
}