import { z } from "zod";

export const envSchema = z.object({
  PORT: z.coerce.number().optional().default(3333),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRES_IN_MINUTES: z.coerce.number().min(1),
  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().min(1),
  STRIPE_SECRET_KEY: z.string(),
  STRIPE_WEBHOOK_SECRET: z.string(),
});

export type Env = z.infer<typeof envSchema>;
