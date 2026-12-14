import { createCredentialUser } from './credential-user';
import { isRole } from './roles';

const USAGE =
  'Uso: pnpm auth:create-user <email> <password> <admin|vendedor> "<nombre>"';

async function main(): Promise<number> {
  const [email, password, role, ...nameParts] = process.argv.slice(2);
  const name = nameParts.join(' ');

  if (!email || !password || !role || !name.trim()) {
    console.error(USAGE);
    return 1;
  }
  if (!isRole(role)) {
    console.error(`Rol inválido: ${role}\n${USAGE}`);
    return 1;
  }

  const user = await createCredentialUser({ email, password, name, role });
  console.log(`Usuario creado: ${user.email} (${role})`);
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
