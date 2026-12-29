/**
 * Product analytics, kept to what a decision actually needs.
 *
 * The question this exists to answer is narrow: of the people who open the calculator, how many
 * finish, how many tick the box, and how many buy. Without it the funnel is invisible and there
 * is no way to tell a change that helped from one that did not.
 *
 * Three rules it holds to, which are not PostHog's defaults:
 *
 *   1. A person is identified by their lead id and never by their email address. The id is
 *      meaningless outside our own database, so nothing here can be joined back to a person by
 *      anyone else.
 *   2. person_profiles is 'identified_only', so somebody who reads the site and leaves creates no
 *      person record at all. Only completing a calculation does.
 *   3. Nothing from the chart goes in. No birth date, time or place, no results, no name. The
 *      events below carry counts and labels, which is everything the funnel needs.
 *
 * With no key set it does nothing, silently. That is the right failure: analytics is never worth
 * an error in front of somebody reading their chart.
 */

import type { PostHog } from 'posthog-js';

/** The funnel, start to finish. Named for what happened, not for where the code is. */
export type AnalyticsEvent =
  | 'calculator_opened'
  | 'calculator_step_done'
  | 'chart_shown'
  | 'optin_ticked'
  | 'checkout_opened'
  | 'purchase_completed'
  | 'walkthrough_requested'
  | 'sample_downloaded';

type Props = Record<string, string | number | boolean | undefined>;

let started = false;
/** The library, once it has arrived. It is the largest script on the site, so it is fetched only when the page is done. */
let client: PostHog | null = null;
/** It was blocked or never arrived, so nothing should keep piling up for it. */
let gone = false;
/** What happened before it arrived, in order. */
const waiting: ((c: PostHog) => void)[] = [];

function send(job: (c: PostHog) => void): void {
  if (!client) { waiting.push(job); return; }
  try {
    job(client);
  } catch {
    // Counting is optional.
  }
}

function whenIdle(job: () => void): void {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(job, { timeout: 4000 });
  else window.setTimeout(job, 2000);
}

function key(): string | undefined {
  return process.env.NEXT_PUBLIC_POSTHOG_KEY || undefined;
}

/** Whether anything is counted at all. True before the library arrives: what happens until then waits its turn. */
function live(): boolean {
  return !gone && typeof window !== 'undefined' && !!key();
}

/** Called once, from the app shell. Safe to call again; safe with no key. */
export function startAnalytics(): void {
  if (started || typeof window === 'undefined') return;
  const token = key();
  if (!token) return;
  started = true;
  whenIdle(() => {
    import('posthog-js')
      .then(({ default: posthog }) => {
        posthog.init(token, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
          // Nobody becomes a person record by reading the site. Only a finished calculation does.
          person_profiles: 'identified_only',
          capture_pageview: true,
          capture_pageleave: true,
          // Pages and the events named above, and nothing else. Left on, the library also notes the words on
          // whatever is clicked, and one of those buttons is the visitor's birthplace.
          autocapture: false,
          capture_heatmaps: false,
          capture_dead_clicks: false,
          disable_session_recording: true,
          disable_surveys: true,
          // Nothing on the site is switched by it, so it never needs to ask which switches are on.
          advanced_disable_flags: true,
          // The address bar can carry campaign tags and, on the report page, an order id. None of
          // that belongs in an analytics payload, and the library repeats the address in several
          // places (the first page of a visit, for one), so every address in every event is cut.
          before_send: (event) => event && withoutQueries(event),
        });
        client = posthog;
        for (const job of waiting.splice(0)) send(job);
      })
      .catch(() => {
        // A blocked script, a private window. Nothing here is worth a broken page.
        gone = true;
        waiting.length = 0;
      });
  });
}

/** The same thing with every web address in it cut to its path, however deep it sits. */
export function withoutQueries<T>(value: T): T {
  if (typeof value === 'string') return (/^https?:\/\//i.test(value) ? stripQuery(value) : hideInvite(value)) as T;
  if (Array.isArray(value)) return value.map(withoutQueries) as T;
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutQueries(v)])) as T;
  }
  return value;
}

/** An invite's address carries a few results of the person who sent it. It is counted as "an invite", not as whose. */
function hideInvite(path: string): string {
  return path.replace(/^\/i\/.+/, '/i/invite');
}

/** Path only: a query string on this site carries campaign tags and order ids. */
export function stripQuery(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${hideInvite(parsed.pathname)}`;
  } catch {
    return url.split('?')[0]?.split('#')[0] ?? url;
  }
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  if (!live()) return;
  send((c) => c.capture(event, props));
}

/**
 * Ties the events of this browser to a lead, by id.
 *
 * The id and nothing else. An email address here would put a way of finding a named person into
 * a third party's records, which is the thing the rest of this file exists to avoid.
 */
export function identifyLead(leadId: number): void {
  if (!live() || !Number.isInteger(leadId) || leadId < 1) return;
  send((c) => c.identify(String(leadId)));
}
