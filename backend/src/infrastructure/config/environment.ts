export const env = {
  port: Number(process.env.PORT) || '3000',
  databaseUrl: process.env.DATABASE_URL || '',
  taxIdApiKey: process.env.TAXID_PRO_API_KEY || '',
  taxIdApiUrl: process.env.TAXID_PRO_API_URL || '',
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || '',
  betterAuthUrl: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  // Comma-separated list of frontend origins allowed to call the API
  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:3001')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  isProduction: process.env.NODE_ENV === 'production',
  isStaging: process.env.NODE_ENV === 'staging',
  isDev: process.env.NODE_ENV === 'development',
};
