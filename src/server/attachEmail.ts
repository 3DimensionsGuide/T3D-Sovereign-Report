/**
 * Puts an address on a chart that was calculated without one, keeping "one lead per person":
 *
 *   the same person already has a chart under this address   that one is used, with the fresh results
 *   the chart has no address yet                            it gets this one
 *   the chart has a different address                       a copy is made for the new one, and the old stays as it was,
 *                                                           exactly as a second calculation would have done
 */
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/server/db';
import { leads, type Lead } from '@/server/db/schema';
import { findExistingLead, type StoredLead } from '@/server/leadMatch';

export async function attachEmail(lead: Lead, email: string): Promise<Lead> {
  if (lead.email?.toLowerCase() === email) return lead;

  const place = lead.birthData.place;
  const known = findExistingLead(
    (await db.select().from(leads).where(eq(leads.email, email))) as unknown as StoredLead[],
    {
      email, firstName: lead.firstName, middleName: lead.middleName, lastName: lead.lastName,
      birthDate: lead.birthData.date, birthTime: lead.birthData.time, city: place.city, country: place.country,
    },
  );
  const fresh = { birthData: lead.birthData, results: lead.results, engineVersion: lead.engineVersion };
  if (known) {
    const [row] = await db.update(leads).set({ ...fresh, updatedAt: new Date() }).where(eq(leads.id, known.id)).returning();
    if (row) return row;
  }

  if (!lead.email) {
    const [row] = await db.update(leads).set({ email, updatedAt: new Date() })
      .where(and(eq(leads.id, lead.id), isNull(leads.email))).returning();
    if (row) return row;
  }

  const [copy] = await db.insert(leads).values({
    email, firstName: lead.firstName, middleName: lead.middleName, lastName: lead.lastName, ...fresh,
    source: lead.source, sourceDetail: lead.sourceDetail,
  }).returning();
  if (!copy) throw new Error('Database write returned no row.');
  return copy;
}
