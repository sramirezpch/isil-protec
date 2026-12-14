// admin: full access. vendedor: read-only on every module (see the roles sheet).
export const ROLES = ['admin', 'vendedor'] as const;
export type Role = (typeof ROLES)[number];

// Least privilege: an account that doesn't say otherwise can only read
export const DEFAULT_ROLE: Role = 'vendedor';

export const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && (ROLES as readonly string[]).includes(value);
