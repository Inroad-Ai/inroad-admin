import { z } from "zod";

// Middleware runs in Next's edge runtime, where server-only modules cannot
// be imported. Validate only the value it needs, using the same policy as the
// full server environment module.
const schema = z.object({
  INROAD_ADMIN_JWT_SECRET: z.string().min(32),
});

export const middlewareEnv = schema.parse({
  INROAD_ADMIN_JWT_SECRET: process.env.INROAD_ADMIN_JWT_SECRET,
});
