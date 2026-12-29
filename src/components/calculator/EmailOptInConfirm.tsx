'use client';

/**
 * The free chart pages, offered under the results. They come by email, to a confirmed address: asking for them
 * sends a 6-digit code, and the right code joins the T3D list and brings the pages.
 * Someone who ticked the box on the form already has a code on its way, so they start at the code.
 * The results themselves are never held back by this step.
 */

import { useState } from 'react';
import { useT3DStore } from '@/store/useT3DStore';
import { track } from '@/lib/analytics';

type Phase = 'offer' | 'code' | 'done' | 'mailed';

export default function EmailOptInConfirm() {
  const { results } = useT3DStore();
  const status = results?.optInCode;
  const onList = status === 'already-opted-in' && !!results?.sampleUrl;
  const [phase, setPhase] = useState<Phase>(status === 'sent' || status === 'failed' ? 'code' : 'offer');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(
    status === 'failed' ? 'We could not send your code yet. Press “Send a new code” to try again.' : null,
  );
  const [busy, setBusy] = useState<'send' | 'confirm' | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  if (!results || !results.email) return null;
  const { leadId, email } = results;

  async function post(path: string, body: Record<string, unknown>) {
    try {
      const res = await fetch(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ leadId, email, ...body }),
      });
      const json = await res.json().catch(() => ({}));
      return { ok: res.ok && json.success === true, json };
    } catch {
      return { ok: false, json: {} as Record<string, unknown> };
    }
  }

  async function send(first: boolean) {
    setBusy('send'); setMessage(null);
    const { ok, json } = await post('/api/email-optin/send', { wantPages: true });
    setBusy(null);
    if (!ok) { setMessage(typeof json.error === 'string' ? json.error : 'Could not send the email. Please try again.'); return; }
    if (json.status === 'already-opted-in') { setPhase('mailed'); return; }
    if (first) { track('optin_ticked'); setPhase('code'); } else setMessage('A new code is on its way. Check your email.');
  }

  async function confirm() {
    setBusy('confirm'); setMessage(null);
    const { ok, json } = await post('/api/email-optin/confirm', { code });
    setBusy(null);
    if (!ok) { setMessage(typeof json.error === 'string' ? json.error : 'Something went wrong. Please try again.'); return; }
    if (typeof json.downloadUrl === 'string' && json.downloadUrl.startsWith('/api/sample-chart?')) setDownloadUrl(json.downloadUrl);
    setPhase('done');
  }

  const ready = onList ? results.sampleUrl ?? null : downloadUrl;
  const words = onList ? 'You are already on the T3D list, so your chart pages are ready. We have emailed you a link too.'
    : phase === 'done' ? `You are on the T3D list. Thank you.${downloadUrl ? ' Your chart pages are ready, and we have emailed you a link too.' : ''}`
    : phase === 'mailed' ? `You are already on the T3D list, so we have emailed your chart pages to ${email}.`
    : phase === 'code' ? `Enter the 6-digit code we emailed to ${email}. It brings your chart pages and adds you to the T3D list.`
    : 'Your chart pages are free as a PDF: your Bodygraph, your four Pinnacles and your birth chart.';

  return (
    <section aria-labelledby="optin-title" className="results__pages">
      <div>
        <h3 id="optin-title" className="results__name">Your chart, on paper</h3>
        <p className="results__intro">{words}</p>
        {phase === 'offer' && !onList && (
          <p className="results__small">
            We will email a code to {email}. Entering it adds you to the T3D list for occasional insights. No spam. Unsubscribe anytime.
          </p>
        )}
      </div>
      <div className="results__act">
        {ready && (
          <a href={ready} download className="t3d-cta results__button" onClick={() => track('sample_downloaded')}>Download my chart pages</a>
        )}
        {phase === 'offer' && !onList && (
          <button type="button" className="t3d-cta results__button" onClick={() => void send(true)} disabled={busy !== null}>
            {busy ? 'Sending…' : 'Email my chart pages'}
          </button>
        )}
        {phase === 'code' && !onList && (
          <form className="results__code" onSubmit={(e) => { e.preventDefault(); if (code.trim()) void confirm(); }}>
            <label htmlFor="optin-code">Code</label>
            <input
              id="optin-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7}
              value={code} onChange={(e) => setCode(e.target.value)}
            />
            <button type="submit" className="t3d-cta results__button" disabled={busy !== null || !code.trim()}>
              {busy === 'confirm' ? 'Checking…' : 'Confirm'}
            </button>
            <button type="button" className="t3d-ghost results__button" onClick={() => void send(false)} disabled={busy !== null}>
              {busy === 'send' ? 'Sending…' : 'Send a new code'}
            </button>
          </form>
        )}
        <p role="status" aria-live="polite" className="results__small">{message}</p>
      </div>
    </section>
  );
}
