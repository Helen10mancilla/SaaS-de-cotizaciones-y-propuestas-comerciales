import { z } from "zod";

const description = z
  .string()
  .trim()
  .max(1000)
  .transform((v) => (v === "" ? null : v));

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: description.optional(),
  unitPrice: z.coerce.number().min(0).max(999_999_999_999),
  taxPercent: z.coerce.number().min(0).max(100).optional(),
  active: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;