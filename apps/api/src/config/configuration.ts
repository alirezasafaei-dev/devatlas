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
    clientUrl: process.env["CLIENT_URL"] ?? "http://localhost:3000",
    jwtSecret: process.env["JWT_SECRET"],
    googleClientId: process.env["GOOGLE_CLIENT_ID"],
    googleClientSecret: process.env["GOOGLE_CLIENT_SECRET"],
    githubClientId: process.env["GITHUB_CLIENT_ID"],
    githubClientSecret: process.env["GITHUB_CLIENT_SECRET"],
    paymentProvider: process.env["PAYMENT_PROVIDER_DEFAULT"] ?? "MOCK",
    zarinpalMerchantId: process.env["ZARINPAL_MERCHANT_ID"],
    paypingApiKey: process.env["PAYPING_API_KEY"],
    idpayApiKey: process.env["IDPAY_API_KEY"],
    idpaySandbox: process.env["IDPAY_SANDBOX"],
    jwtExpiresIn: process.env["JWT_EXPIRES_IN"] ?? "15m",
    jwtRefreshExpiresInDays: parseInt(
      process.env["JWT_REFRESH_EXPIRES_IN_DAYS"] ?? "7",
      10,
    ),
    resendApiKey: process.env["RESEND_API_KEY"],
    emailFrom: process.env["EMAIL_FROM"] ?? "noreply@devatlas.ir",
    emailVerificationExpiresHours: parseInt(
      process.env["EMAIL_VERIFICATION_EXPIRES_HOURS"] ?? "24",
      10,
    ),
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
