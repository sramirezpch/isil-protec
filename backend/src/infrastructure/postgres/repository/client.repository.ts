import { and, asc, desc, eq, ilike, like, or, sql } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import type {
  CreateClientData,
  IClientRepository,
  UpdateClientData,
} from '../../../application/port/client.repository';
import type { Client } from '../../../domain/entities/client.entity';
import { db } from '../db/connection';
import { clientTable } from '../db/schema/client';
import { toDomain } from '../mappers/client.mapper';

const UNIQUE_VIOLATION = '23505';
const PHONE_UNIQUE_CONSTRAINT = 'client_phone_unique';

// Drizzle wraps the pg error in `cause`, so check both levels
const isDuplicatePhone = (error: unknown): boolean => {
  const pgError =
    error instanceof DatabaseError ? error : (error as Error)?.cause;
  return (
    pgError instanceof DatabaseError &&
    pgError.code === UNIQUE_VIOLATION &&
    pgError.constraint === PHONE_UNIQUE_CONSTRAINT
  );
};

export class ClientRepository implements IClientRepository {
  async findAll(query?: string): Promise<Client[]> {
    const clients = query
      ? await db
          .select()
          .from(clientTable)
          .where(
            or(
              ilike(clientTable.aliasTiktok, `%${query}%`),
              ilike(clientTable.name, `%${query}%`),
              ilike(clientTable.phone, `%${query}%`),
            ),
          )
      : await db.select().from(clientTable);
    return clients.map(toDomain);
  }

  async findByPrefix(
    query: string | undefined,
    limit: number,
  ): Promise<Client[]> {
    const terms = query?.trim().split(/\s+/).filter(Boolean) ?? [];
    const conditions = terms.map((term) => {
      const prefix = `${term.replace(/[\\%_]/g, '\\$&')}%`;
      return or(
        sql`lower(${clientTable.name}) like lower(${prefix})`,
        sql`lower(${clientTable.lastName}) like lower(${prefix})`,
        sql`lower(${clientTable.aliasTiktok}) like lower(${prefix})`,
        like(clientTable.phone, prefix),
      );
    });
    const rows = await db
      .select()
      .from(clientTable)
      .where(
        conditions.length
          ? and(eq(clientTable.active, true), ...conditions)
          : eq(clientTable.active, true),
      )
      .orderBy(desc(clientTable.createdAt), asc(clientTable.id))
      .limit(Math.min(Math.max(limit, 1), 10));
    return rows.map(toDomain);
  }

  async findByAlias(alias: string): Promise<Client | null> {
    const [row] = await db
      .select()
      .from(clientTable)
      .where(sql`lower(${clientTable.aliasTiktok}) = ${alias.toLowerCase()}`)
      .limit(1);
    return row ? toDomain(row) : null;
  }

  async findById(id: string): Promise<Client | null> {
    const [row] = await db
      .select()
      .from(clientTable)
      .where(eq(clientTable.id, id))
      .limit(1);
    return row ? toDomain(row) : null;
  }

  async update(id: string, data: UpdateClientData): Promise<void> {
    try {
      await db.update(clientTable).set(data).where(eq(clientTable.id, id));
    } catch (error) {
      if (isDuplicatePhone(error)) {
        throw new Error('El teléfono ya está registrado');
      }
      throw error;
    }
  }

  async create(data: CreateClientData): Promise<Client> {
    try {
      const [row] = await db.insert(clientTable).values(data).returning();
      return toDomain(row);
    } catch (error) {
      if (isDuplicatePhone(error)) {
        throw new Error('El teléfono ya está registrado');
      }
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    await db
      .update(clientTable)
      .set({ active: false })
      .where(eq(clientTable.id, id));
  }
}
