'use client';

/**
 * The free chart pages, offered under the results. This is the first time the website asks for an email address.
 * Asking for the pages sends a 6-digit code; the right code joins the T3D list and brings the pages.
 * The results themselves are never held back by this step.
 */

import { useRef, useState } from 'react';
import { useT3DStore } from '@/store/useT3DStore';
import ErrorText from '@/components/ErrorText';
import { track } from '@/lib/analytics';
import { rememberedEmail, saveEmail } from '@/lib/saveEmail';

type Phase = 'offer' | 'code' | 'done';

export default function EmailOptInConfirm() {
  const results = useT3DStore((s) => s.results);
  const setLeadEmail = useT3DStore((s) => s.setLeadEmail);
  const status = results?.optInCode;
  const [phase, setPhase] = useState<Phase>(status === 'sent' ? 'code' : 'offer');
  const [email, setEmail] = useState(() => results?.email || rememberedEmail());
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<'send' | 'confirm' | null>(null);
  const box = useRef<HTMLInputElement>(null);

  if (!results) return null;
  const ready = status === 'already-opted-in' ? results.sampleUrl ?? null : null;
  const step: Phase = ready ? 'done' : phase;

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setBusy('send'); setError(null); setNote(null);
    const problem = await saveEmail(email, true);
    setBusy(null);
    if (problem) { setError(problem); box.current?.focus(); return; }
    track('optin_ticked');
    const now = useT3DStore.getState().results?.optInCode;
    if (now === 'failed') setError('We could not send your code. Please try again.');
    else setPhase(now === 'sent' ? 'code' : 'done');
  }

  async function post(path: string, body: Record<string, unknown>): Promise<Record<string, unknown> & { ok: boolean }> {
    try {
      const res = await fetch(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: results?.leadId, email: results?.email, ...body }),
      });
      const json = await res.json().catch(() => ({}));
      return { ...json, ok: res.ok && json.success === true };
    } catch {
      return { ok: false };
    }
  }

  async function again() {
    setBusy('send'); setError(null); setNote(null);
    const sent = await post('/api/email-optin/send', {});
    setBusy(null);
    if (sent.ok) setNote('A new code is on its way. Check your email.');
    else setError(typeof sent.error === 'string' ? sent.error : 'We could not send a code. Please try again.');
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) { setError('Please enter the 6-digit code.'); return; }
    setBusy('confirm'); setError(null); setNote(null);
    const sent = await post('/api/email-optin/confirm', { code });
    setBusy(null);
    if (!sent.ok || !results) { setError(typeof sent.error === 'string' ? sent.error : 'Something went wrong. Please try again.'); return; }
    const url = typeof sent.downloadUrl === 'string' && sent.downloadUrl.startsWith('/api/sample-chart?') ? sent.downloadUrl : undefined;
    // Kept with the results, so the download is still here after a look at the checkout page.
    setLeadEmail({ leadId: results.leadId, email: results.email, emailToken: results.emailToken, optInCode: 'already-opted-in', sampleUrl: url });
    setPhase('done');
  }

  const words = {
    offer: 'Your chart pages are free as a PDF: your Bodygraph, your four Pinnacles and your birth chart.',
    code: `Enter the 6-digit code we emailed to ${results.email}. It brings your chart pages and adds you to the T3D list.`,
    done: ready
      ? 'You are on the T3D list, and your chart pages are ready. We have emailed you a link too.'
      : 'You are on the T3D list. Check your email for your chart pages.',
  }[step];

  return (
    <section aria-labelledby="optin-title" className="results__pages">
      <div>
        <h3 id="optin-title" className="results__name">Your chart, on paper</h3>
        <p className="results__intro">{words}</p>
        {step === 'offer' && (
          <p className="results__small">
            We will email you a code to confirm. Entering it also adds you to the T3D list for occasional insights. No spam. Unsubscribe anytime.
          </p>
        )}
      </div>
      <div className="results__act">
        {ready && (
          <a href={ready} download className="t3d-cta results__button" onClick={() => track('sample_downloaded')}>Download my chart pages</a>
        )}
        {step === 'offer' && (
          <form className="results__email" onSubmit={(e) => void ask(e)} noValidate>
            <label htmlFor="pages-email">Email address</label>
            <input
              ref={box} id="pages-email" name="email" type="email" autoComplete="email" className={`t3d-input ${error ? 'error' : ''}`}
              value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }}
              aria-invalid={!!error} aria-describedby={error ? 'pages-error' : undefined}
            />
            {error && <ErrorText id="pages-error">{error}</ErrorText>}
            <button type="submit" className="t3d-cta results__button" disabled={busy !== null}>{busy ? 'Sending…' : 'Email my chart pages'}</button>
          </form>
        )}
        {step === 'code' && (
          <>
            <form className="results__code" onSubmit={(e) => void confirm(e)}>
              <label htmlFor="optin-code">Code</label>
              <input
                id="optin-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7}
                value={code} onChange={(e) => { setCode(e.target.value); setError(null); }}
                aria-invalid={!!error} aria-describedby={error ? 'pages-error' : undefined}
              />
              <button type="submit" className="t3d-cta results__button" disabled={busy !== null}>{busy === 'confirm' ? 'Checking…' : 'Confirm'}</button>
            </form>
            {error && <ErrorText id="pages-error">{error}</ErrorText>}
            <p className="results__again">
              <button type="button" className="results__quiet" onClick={() => void again()} disabled={busy !== null}>
                {busy === 'send' ? 'Sending…' : 'Send a new code'}
              </button>
              <button type="button" className="results__quiet" onClick={() => { setPhase('offer'); setCode(''); setError(null); setNote(null); }}>
                Use another address
              </button>
            </p>
          </>
        )}
        <p role="status" aria-live="polite" className="results__small">{note}</p>
      </div>
    </section>
  );
}
