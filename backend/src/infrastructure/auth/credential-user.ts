import { auth } from './auth';
import { isRole, type Role } from './roles';

export type CredentialUserInput = {
  email: string;
  password: string;
  name: string;
  role: Role;
};

// Public sign-up is disabled, so scripts create accounts directly. This uses the
// same internal calls as Better Auth's admin plugin: a user plus a "credential"
// account holding the hashed password, so the user can sign in with email/password.
export async function createCredentialUser(input: CredentialUserInput) {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const ctx = await auth.$context;
  const { minPasswordLength } = ctx.password.config;

  if (!email || !name) {
    throw new Error('El email y el nombre son obligatorios');
  }
  if (!isRole(input.role)) {
    throw new Error(`Rol inválido: ${input.role} (usa admin o vendedor)`);
  }
  if (input.password.length < minPasswordLength) {
    throw new Error(
      `La contraseña debe tener al menos ${minPasswordLength} caracteres`,
    );
  }
  if (await ctx.internalAdapter.findUserByEmail(email)) {
    throw new Error(`Ya existe un usuario con el email ${email}`);
  }

  const user = await ctx.internalAdapter.createUser(
    { email, name, emailVerified: true, role: input.role },
    { method: 'admin' },
  );
  await ctx.internalAdapter.linkAccount({
    providerId: 'credential',
    accountId: user.id,
    password: await ctx.password.hash(input.password),
    userId: user.id,
  });
  return user;
}

export async function userExists(email: string): Promise<boolean> {
  const ctx = await auth.$context;
  return Boolean(
    await ctx.internalAdapter.findUserByEmail(email.trim().toLowerCase()),
  );
}
