// Adds random expenses for development: `npm run db:seed` or `npm run db:seed -- 5000`.
// It only inserts rows, so running it again adds more. They belong to the test user below, who is
// created when missing.
import { eq } from 'drizzle-orm';
import { hashPassword } from '../src/auth/password.ts';
import { createDatabase } from '../src/db/client.ts';
import { expenses, users } from '../src/db/schema.ts';
import { loadEnv } from '../src/load-env.ts';

const testUser = { username: 'anica', password: 'cincile123' };

// Description and the usual price range in RSD.
const items: [string, number, number][] = [
  ['Sjeme kukuruza', 8_000, 90_000],
  ['Sjeme pšenice', 6_000, 60_000],
  ['Sjeme suncokreta', 7_000, 55_000],
  ['Rasad paprike', 3_000, 25_000],
  ['Mineralno đubrivo NPK', 15_000, 180_000],
  ['Urea', 12_000, 120_000],
  ['Stajsko đubrivo', 5_000, 40_000],
  ['Herbicid', 2_500, 35_000],
  ['Fungicid', 2_000, 30_000],
  ['Insekticid', 1_500, 20_000],
  ['Dizel gorivo', 4_000, 95_000],
  ['Ulje za traktor', 2_500, 18_000],
  ['Servis traktora', 8_000, 120_000],
  ['Rezervni dijelovi', 1_000, 65_000],
  ['Gume za traktor', 25_000, 160_000],
  ['Usluga oranja', 6_000, 45_000],
  ['Usluga kombajniranja', 15_000, 140_000],
  ['Prevoz robe', 3_000, 30_000],
  ['Stočna hrana', 5_000, 85_000],
  ['Veterinarske usluge', 2_000, 25_000],
  ['Sezonski radnici', 4_000, 70_000],
  ['Struja', 2_500, 28_000],
  ['Voda za navodnjavanje', 1_500, 22_000],
  ['Osiguranje usjeva', 10_000, 75_000],
  ['Zakup zemljišta', 30_000, 250_000],
  ['Ambalaža i vreće', 800, 15_000],
  ['Alat', 500, 20_000],
];

// Roughly how many RSD one unit is worth. RSD repeats so that most expenses use it.
const currencies: [string, number][] = [
  ['RSD', 1],
  ['RSD', 1],
  ['RSD', 1],
  ['RSD', 1],
  ['RSD', 1],
  ['RSD', 1],
  ['RSD', 1],
  ['EUR', 117],
  ['EUR', 117],
  ['USD', 108],
];

const days = 730;

function pick<T>(list: T[]): T {
  const item = list[Math.floor(Math.random() * list.length)];

  if (item === undefined) {
    throw new Error('cannot pick from an empty list');
  }

  return item;
}

function randomExpense(userId: number): typeof expenses.$inferInsert {
  const [description, min, max] = pick(items);
  const [currency, rate] = pick(currencies);
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * days));

  return {
    userId,
    date: date.toLocaleDateString('sv-SE'), // YYYY-MM-DD in local time
    description,
    amount: ((min + Math.random() * (max - min)) / rate).toFixed(2),
    currency,
  };
}

const count = Number(process.argv[2] ?? 1000);

if (!Number.isInteger(count) || count < 1) {
  throw new Error('The number of expenses must be a positive integer');
}

loadEnv();

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error('DATABASE_URL is not set, see server/.env.example');
}

const { pool, db } = createDatabase(url);

try {
  // All or nothing. Batches keep each statement under PostgreSQL's parameter limit.
  await db.transaction(async (tx) => {
    await tx
      .insert(users)
      .values({
        username: testUser.username,
        passwordHash: await hashPassword(testUser.password),
      })
      .onConflictDoNothing();

    const [user] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, testUser.username));

    if (!user) {
      throw new Error('the test user is missing');
    }

    for (let left = count; left > 0; left -= 1000) {
      const batch = Array.from({ length: Math.min(left, 1000) }, () => randomExpense(user.id));
      await tx.insert(expenses).values(batch);
    }
  });
  console.log(`Added ${String(count)} expenses for ${testUser.username}`);
} finally {
  await pool.end();
}
