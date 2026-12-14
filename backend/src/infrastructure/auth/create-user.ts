import { createCredentialUser } from './credential-user';

// Usage: pnpm auth:create-user <email> <password> "<name>"
async function main(): Promise<number> {
  const [email, password, ...nameParts] = process.argv.slice(2);
  const name = nameParts.join(' ');

  if (!email || !password || !name.trim()) {
    console.error('Uso: pnpm auth:create-user <email> <password> "<nombre>"');
    return 1;
  }

  const user = await createCredentialUser({ email, password, name });
  console.log(`Usuario creado: ${user.email} (${user.id})`);
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
