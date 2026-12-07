import { desc, sql } from 'drizzle-orm';
import {
  boolean,
  index,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';
import { auditColumns } from './utils';

export const clientTable = pgTable(
  'client',
  {
    id: uuid()
      .primaryKey()
      .defaultRandom()
      .$defaultFn(() => uuidv7()),
    phone: varchar({ length: 20 }).notNull(),
    name: varchar({ length: 255 }),
    lastName: varchar('last_name', { length: 255 }),
    aliasTiktok: varchar('alias_tiktok', { length: 255 }),
    active: boolean().notNull().default(true),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex('client_phone_unique').on(table.phone),
    index('client_phone_prefix_idx').using(
      'btree',
      sql`${table.phone} text_pattern_ops`,
    ),
    index('client_alias_tiktok_prefix_idx').using(
      'btree',
      sql`lower(${table.aliasTiktok}) text_pattern_ops`,
    ),
    index('client_name_prefix_idx').using(
      'btree',
      sql`lower(${table.name}) text_pattern_ops`,
    ),
    index('client_last_name_prefix_idx').using(
      'btree',
      sql`lower(${table.lastName}) text_pattern_ops`,
    ),
    index('client_active_created_at_idx')
      .on(desc(table.createdAt), table.id)
      .where(sql`${table.active} = true`),
  ],
);

export type ClientModel = typeof clientTable.$inferSelect;
export type NewClientModel = typeof clientTable.$inferInsert;
