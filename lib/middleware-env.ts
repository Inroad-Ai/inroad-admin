import { z } from "zod";

const middlewareEnvSchema = z.object({
  INROAD_ADMIN_JWT_SECRET: z.string().min(32),
});

export const middlewareEnv = middlewareEnvSchema.parse({
  INROAD_ADMIN_JWT_SECRET: process.env.INROAD_ADMIN_JWT_SECRET,
});
