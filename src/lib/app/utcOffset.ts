import { DateTime } from 'luxon';

/** The offset in force at a place on a birth date, such as "UTC−8". It is what makes a wrong place obvious. */
export function utcOffsetLabel(timezone: string, birthDate: string): string | null {
  const dt = DateTime.fromISO(`${birthDate}T12:00:00`, { zone: timezone });
  if (!dt.isValid) return null;
  const minutes = dt.offset;
  const sign = minutes < 0 ? '−' : '+';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}
