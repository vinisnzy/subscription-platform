import z from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string(),
});

export type LoginRequest = z.infer<typeof loginSchema>;
