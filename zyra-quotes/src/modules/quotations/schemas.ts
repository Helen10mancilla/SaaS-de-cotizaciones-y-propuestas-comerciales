import { z } from "zod";

const optText = (max: number) =>
  z.string().trim().max(max).transform((v) => (v === "" ? null : v));

const dateField = z
  .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
  .transform((v) => (v === "" ? null : new Date(`${v}T12:00:00.000Z`)));

export const quotationItemSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: optText(1000).optional(),
  quantity: z.coerce.number().positive().max(1_000_000),
  unitPrice: z.coerce.number().min(0).max(999_999_999_999),
  discountPercent: z.coerce.number().min(0).max(100).default(0),
  taxPercent: z.coerce.number().min(0).max(100).default(0),
});

export const quotationSchema = z.object({
  customerId: z.string().min(1),
  title: z.string().trim().min(2).max(160),
  validUntil: dateField.optional(),
  terms: optText(2000).optional(),
  notes: optText(2000).optional(),
  items: z.array(quotationItemSchema).min(1).max(100),
});

export type QuotationInput = z.infer<typeof quotationSchema>;