/**
 * Set the price of the three report products, and nothing else.
 *
 * Unlike scripts/upsert-product.ts this never touches a product's name,
 * description or generator, so it cannot change what a customer receives.
 * It only changes `price_cents` on the three existing rows.
 *
 * Usage (from the project folder, with DATABASE_URL pointing at the
 * database you mean to change):
 *   npx tsx scripts/set-product-prices.ts
 *
 * Prices: Base Report $11, Advanced Report $33, Sovereign Report $44
 * (the Sovereign Report is the Base and Advanced together: $11 + $33).
 *
 * Idempotent: running it twice leaves the same result. If a row is
 * missing it stops and says so instead of inventing one.
 */

import { db } from '../src/server/db';
import { products } from '../src/server/db/schema';
import { eq } from 'drizzle-orm';

const PRICES_CENTS: Record<string, number> = {
  'base-report':               1100,
  'advanced-sovereign-report': 3300,
  'sovereign-report':          4400,
};

async function main() {
  for (const [slug, priceCents] of Object.entries(PRICES_CENTS)) {
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    const row = rows[0];
    if (!row) {
      console.error(`No product row with slug "${slug}". Nothing changed for it.`);
      process.exit(1);
    }
    await db.update(products)
      .set({ priceCents, updatedAt: new Date() })
      .where(eq(products.slug, slug));
    console.log(`${slug}: $${(row.priceCents / 100).toFixed(2)} -> $${(priceCents / 100).toFixed(2)}`);
  }
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
