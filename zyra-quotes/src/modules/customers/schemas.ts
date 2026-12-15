import { z } from "zod";

// Los campos opcionales vacíos ("") se guardan como null
const text = (max: number) =>
  z.string().trim().max(max).transform((v) => (v === "" ? null : v));

const emailField = z
  .union([z.literal(""), z.string().trim().toLowerCase().email()])
  .transform((v) => (v === "" ? null : v));

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailField.optional(),
  phone: text(40).optional(),
  taxId: text(40).optional(),
  address: text(200).optional(),
  notes: text(1000).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;