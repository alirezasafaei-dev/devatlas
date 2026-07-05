export default () => ({
  app: {
    port: parseInt(process.env["PORT"] ?? "3001", 10),
    env: process.env["NODE_ENV"] ?? "development",
    baseUrl: process.env["APP_BASE_URL"],
    corsOrigin: (process.env["CORS_ORIGIN"] ?? "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    adminKey: process.env["ADMIN_KEY"],
    rateLimit: {
      windowMs: parseInt(process.env["RATE_LIMIT_WINDOW_MS"] ?? "60000", 10),
      searchMax: parseInt(process.env["RATE_LIMIT_SEARCH_MAX"] ?? "30", 10),
      aiMax: parseInt(process.env["RATE_LIMIT_AI_MAX"] ?? "10", 10),
      healthMax: parseInt(process.env["RATE_LIMIT_HEALTH_MAX"] ?? "60", 10),
      reindexMax: parseInt(process.env["RATE_LIMIT_REINDEX_MAX"] ?? "3", 10),
    },
  },
  database: {
    url: process.env["DATABASE_URL"],
  },
  engine: {
    rootDir: process.env["ENGINE_ROOT_DIR"] || process.cwd(),
    sourceDirs: (process.env["ENGINE_SOURCE_DIRS"] ?? "apps,packages")
      .split(",")
      .map((dir) => dir.trim())
      .filter(Boolean),
  },
});
