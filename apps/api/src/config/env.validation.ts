import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  APP_BASE_URL: z.string().url(),
  DATABASE_URL: z.string().url(),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:3000"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
  RATE_LIMIT_SEARCH_MAX: z.coerce.number().int().min(1).default(30),
  RATE_LIMIT_AI_MAX: z.coerce.number().int().min(1).default(10),
  RATE_LIMIT_HEALTH_MAX: z.coerce.number().int().min(1).default(60),
  RATE_LIMIT_REINDEX_MAX: z.coerce.number().int().min(1).default(3),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN_DAYS: z.coerce.number().int().min(1).default(7),
  CLIENT_URL: z.string().url().default("http://localhost:3000"),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  ADMIN_KEY: z.string().min(1).optional(),
});

export type EnvVars = z.infer<typeof envSchema>;
