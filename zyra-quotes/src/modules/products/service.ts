import { prisma } from "@/lib/prisma";
import type { CreateProductInput, UpdateProductInput } from "./schemas";

export function listProducts(companyId: string, search?: string) {
  return prisma.product.findMany({
    where: {
      companyId,
      ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export function createProduct(companyId: string, data: CreateProductInput) {
  return prisma.product.create({ data: { ...data, companyId } });
}

export async function updateProduct(companyId: string, id: string, data: UpdateProductInput) {
  const result = await prisma.product.updateMany({ where: { id, companyId }, data });
  return result.count > 0;
}

export async function deleteProduct(companyId: string, id: string) {
  const result = await prisma.product.deleteMany({ where: { id, companyId } });
  return result.count > 0;
}