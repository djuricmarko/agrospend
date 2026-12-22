// After changing this file run `npm run db:generate` and `npm run db:migrate`.
import { sql } from 'drizzle-orm';
import { char, check, date, index, integer, numeric, pgTable, text } from 'drizzle-orm/pg-core';

export const expenses = pgTable(
  'expenses',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    date: date().notNull(),
    description: text().notNull(),
    // Exact decimal, not floating point. Drizzle reads and writes it as a string.
    amount: numeric({ precision: 12, scale: 2 }).notNull(),
    // ISO 4217 code, e.g. RSD or EUR.
    currency: char({ length: 3 }).notNull(),
  },
  (table) => [check('expenses_currency_format', sql`${table.currency} ~ '^[A-Z]{3}$'`)],
);

// One contract per year. The terms are stored with it, so new terms do not change old contracts.
export const contracts = pgTable(
  'contracts',
  {
    year: integer().primaryKey(),
    // The number of pelts to deliver.
    quota: integer().notNull(),
    // Percentages of the base price. The contract bonus is earned when the quota is delivered.
    contractBonus: numeric({ precision: 5, scale: 2 }).notNull(),
    quantityBonus: numeric({ precision: 5, scale: 2 }).notNull(),
    // Per pelt, not paid for pelts that are out of class.
    skinningPrice: numeric({ precision: 10, scale: 2 }).notNull(),
    currency: char({ length: 3 }).notNull(),
  },
  (table) => [
    check('contracts_year_range', sql`${table.year} between 1000 and 9999`),
    check('contracts_quota_positive', sql`${table.quota} > 0`),
    check('contracts_contract_bonus_range', sql`${table.contractBonus} between 0 and 100`),
    check('contracts_quantity_bonus_range', sql`${table.quantityBonus} between 0 and 100`),
    check('contracts_skinning_price_range', sql`${table.skinningPrice} >= 0`),
    check('contracts_currency_format', sql`${table.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export const deliveries = pgTable(
  'deliveries',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    contractYear: integer()
      .notNull()
      .references(() => contracts.year),
    date: date().notNull(),
    // All delivered pelts, including those out of class.
    pelts: integer().notNull(),
    outOfClass: integer().notNull(),
    basePrice: numeric({ precision: 10, scale: 2 }).notNull(),
    // Entered, not derived: the paid amount can differ from the contract's price.
    skinning: numeric({ precision: 10, scale: 2 }).notNull(),
  },
  (table) => [
    index('deliveries_contract_year_index').on(table.contractYear),
    check(
      'deliveries_date_in_contract_year',
      sql`extract(year from ${table.date}) = ${table.contractYear}`,
    ),
    check('deliveries_pelts_positive', sql`${table.pelts} > 0`),
    check('deliveries_out_of_class_range', sql`${table.outOfClass} between 0 and ${table.pelts}`),
    check('deliveries_base_price_range', sql`${table.basePrice} >= 0`),
    check('deliveries_skinning_range', sql`${table.skinning} >= 0`),
  ],
);
