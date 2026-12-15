import { z } from "zod";

const email = z.string().trim().toLowerCase().email();

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  companyName: z.string().trim().min(2).max(120),
  email,
  password: z.string().min(8).max(72),
});