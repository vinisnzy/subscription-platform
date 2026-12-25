import z from "zod";

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase().min(1),
  password: z.string(),
});
