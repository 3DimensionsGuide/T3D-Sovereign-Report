/** Adds an email address to the results on screen, and keeps the store in step with where the chart now lives. */
import { cleanEmail } from '@/lib/emailAddress';
import { useT3DStore, type CalculationResults } from '@/store/useT3DStore';

/** Null when it worked, or what to tell the person. */
export async function saveEmail(typed: string, wantPages: boolean): Promise<string | null> {
  const { results, setLeadEmail } = useT3DStore.getState();
  const email = cleanEmail(typed);
  if (!results) return 'Please run the calculator first.';
  if (!email) return typed.trim() ? 'That does not look like an email address. Please check it.' : 'Please enter your email address.';
  try {
    const res = await fetch('/api/lead-email', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: results.emailToken, email, wantPages }),
    });
    const json = await res.json();
    if (!res.ok || json.success !== true) return typeof json.error === 'string' ? json.error : 'We could not save your email. Please try again.';
    // Someone who has already asked for their pages keeps that step when they only confirm the address at checkout.
    const same = !wantPages && results.email === email;
    setLeadEmail({
      leadId: json.leadId, email, emailToken: json.emailToken ?? null,
      optInCode: (same ? results.optInCode : json.optInCode) as CalculationResults['optInCode'],
      sampleUrl: same ? results.sampleUrl
        : typeof json.sampleUrl === 'string' && json.sampleUrl.startsWith('/api/sample-chart?') ? json.sampleUrl : undefined,
    });
    try { localStorage.setItem('t3d_email', email); } catch { /* a private window */ }
    return null;
  } catch {
    return 'We could not save your email. Please try again.';
  }
}

/** The address this browser used last time, to fill the box in. */
export function rememberedEmail(): string {
  try { return localStorage.getItem('t3d_email') ?? ''; } catch { return ''; }
}
