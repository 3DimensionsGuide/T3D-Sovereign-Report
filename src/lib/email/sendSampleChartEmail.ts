/**
 * Emails the link to the free sample chart pages, right after someone confirms their address.
 * A link rather than an attachment, so the message stays small and the file is built fresh.
 */

import { REPORT_FROM, SUPPORT_EMAIL } from '@/lib/contact';
import { Resend } from 'resend';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendSampleChartEmail(input: { to: string; firstName: string; url: string }): Promise<void> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const fromAddress = process.env.RESEND_FROM_EMAIL || REPORT_FROM;
  const name = escapeHtml(input.firstName.trim() || 'there');
  const url = escapeHtml(input.url);

  const html = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #0D0D0E; padding: 24px;">
      <p style="font-size: 16px; line-height: 1.6;">Hi ${name},</p>
      <p style="font-size: 15px; line-height: 1.7; color: #333;">
        Thank you for confirming your email. Here are your free chart pages: your Bodygraph, your four
        Pinnacles and your birth chart, drawn from your own birth data.
      </p>
      <p style="margin: 24px 0;">
        <a href="${url}" style="background: #E5A93C; color: #0D0D0E; padding: 12px 22px; text-decoration: none; font-weight: 700; border-radius: 2px; display: inline-block;">Download your chart pages</a>
      </p>
      <p style="font-size: 14px; line-height: 1.6; color: #555;">
        The link works for 30 days. If the button does not open, copy this address into your browser:<br />
        <span style="word-break: break-all;">${url}</span>
      </p>
      <p style="font-size: 13px; line-height: 1.6; color: #888;">
        Questions? Reach us at <a href="mailto:${SUPPORT_EMAIL}" style="color: #1F8A4D;">${SUPPORT_EMAIL}</a>.
        You can unsubscribe from T3D emails at any time.
      </p>
    </div>`;

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: input.to,
    subject: 'Your free T3D chart pages',
    html,
    text: `Hi ${input.firstName.trim() || 'there'}, here are your free chart pages: ${input.url}\n\nThe link works for 30 days. Questions? ${SUPPORT_EMAIL}. You can unsubscribe from T3D emails at any time.`,
  });
  if (error) throw new Error(`Resend error: ${error.message}`);
}
