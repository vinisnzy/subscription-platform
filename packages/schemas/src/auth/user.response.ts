import z from "zod";

export const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: z.enum(["USER", "ADMIN"]),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
