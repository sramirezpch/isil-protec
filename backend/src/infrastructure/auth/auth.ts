import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer } from 'better-auth/plugins';
import { env } from '../config/environment';
import { db } from '../postgres/db/connection';
import * as authSchema from '../postgres/db/schema/auth';

// The tables in schema/auth.ts were generated with
//   pnpm dlx auth@latest generate --config src/infrastructure/auth/auth.ts --output src/infrastructure/postgres/db/schema/auth.ts
// Regenerate them (then `pnpm db:generate`) if a new plugin needs more columns.
export const auth = betterAuth({
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  database: drizzleAdapter(db, { provider: 'pg', schema: authSchema }),
  emailAndPassword: {
    enabled: true,
    // Accounts are created with `pnpm auth:create-user`, not from the app
    disableSignUp: true,
  },
  trustedOrigins: env.frontendUrls,
  // The frontend and API live on different domains in production, where browsers
  // block third-party cookies. The bearer plugin returns the session token in the
  // `set-auth-token` header so the frontend can send it as `Authorization: Bearer`.
  plugins: [bearer()],
});
