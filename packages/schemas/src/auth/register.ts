import z from "zod";

export const registerSchema = z.object({
  name: z.string().trim().toLowerCase().min(1),
  email: z.email(),
  password: z.string().min(8),
});

export type RegisterRequest = z.infer<typeof registerSchema>;
