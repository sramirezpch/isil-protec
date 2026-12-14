import {
  type CredentialUserInput,
  createCredentialUser,
  userExists,
} from '../../auth/credential-user';
import { db } from './connection';
import { brandTable, type NewBrandModel } from './schema/brand';
import { formatoTable, type NewFormatoModel } from './schema/formato';

const formatos: NewFormatoModel[] = [
  { name: 'Anime' },
  { name: 'Videojuego' },
  { name: 'Serie' },
  { name: 'Pelicula' },
  { name: 'Comic', active: false },
];

const brands: NewBrandModel[] = [
  { name: 'Bandai' },
  { name: 'Good Smile Company' },
  { name: 'Ichibansho' },
  { name: 'Hasbro' },
  { name: 'Funko', active: false },
];

// Pass --reset to wipe the tables before seeding
const reset = process.argv.includes('--reset');

async function seed() {
  await db.transaction(async (tx) => {
    const tables = [
      { label: 'formato', table: formatoTable, rows: formatos },
      { label: 'brand', table: brandTable, rows: brands },
    ];

    for (const { label, table, rows } of tables) {
      if (reset) {
        await tx.delete(table);
        console.log(`Tabla ${label} vaciada`);
      }

      const existing = await tx.$count(table);
      if (existing > 0) {
        console.log(
          `${label} ya tiene ${existing} registros, se omite (usa --reset para reemplazarlos)`,
        );
        continue;
      }

      // Goes through Drizzle so $defaultFn generates UUIDv7 ids
      await tx.insert(table).values(rows);
      console.log(`Insertados ${rows.length} registros en ${label}`);
    }
  });
}

// Test users, one per role
const users: CredentialUserInput[] = [
  {
    email: 'admin@isil.pe',
    password: 'admin12345',
    name: 'Administrador',
    role: 'admin',
  },
  {
    email: 'vendedor@isil.pe',
    password: 'vendedor123',
    name: 'Vendedor',
    role: 'vendedor',
  },
];

async function seedAuthUsers() {
  for (const user of users) {
    // Users are never wiped by --reset, so re-running the seed keeps passwords
    if (await userExists(user.email)) {
      console.log(`El usuario ${user.email} ya existe, se omite`);
      continue;
    }
    await createCredentialUser(user);
    console.log(`Usuario ${user.role} creado: ${user.email}`);
  }
}

seed()
  .then(seedAuthUsers)
  .catch((error) => {
    console.error('Error al poblar la base de datos:', error);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
