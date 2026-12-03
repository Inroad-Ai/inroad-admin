import "server-only";

import { z } from "zod";

const schema = z.object({
  INROAD_ADMIN_API_URL: z.string().url(),
  INROAD_ADMIN_APP_URL: z.string().url(),
  INROAD_ADMIN_JWT_SECRET: z.string().min(32),
  INROAD_ADMIN_ENV_LABEL: z.enum(["local", "staging", "production"]),
  INROAD_ADMIN_SENTRY_ISSUES_URL: z.string().url().optional(),
  INROAD_ADMIN_POSTHOG_DASHBOARD_URL: z.string().url().optional(),
});

export const env = schema.parse({
  INROAD_ADMIN_API_URL: process.env.INROAD_ADMIN_API_URL,
  INROAD_ADMIN_APP_URL: process.env.INROAD_ADMIN_APP_URL,
  INROAD_ADMIN_JWT_SECRET: process.env.INROAD_ADMIN_JWT_SECRET,
  INROAD_ADMIN_ENV_LABEL: process.env.INROAD_ADMIN_ENV_LABEL,
  INROAD_ADMIN_SENTRY_ISSUES_URL: process.env.INROAD_ADMIN_SENTRY_ISSUES_URL || undefined,
  INROAD_ADMIN_POSTHOG_DASHBOARD_URL: process.env.INROAD_ADMIN_POSTHOG_DASHBOARD_URL || undefined,
});
