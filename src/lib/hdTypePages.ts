/**
 * Public Human Design type pages (/human-design/<slug>).
 *
 * The reading text itself (strategy, feelings, "you may recognise this when...")
 * is NOT written here. It comes from TYPE_CONTENT, the same vetted source the
 * reports and the app glossary use, so the website can never say something the
 * product does not. This file only holds what is specific to a search page:
 * the address, the search title and description, and the short comparison.
 *
 * Start with one page, check how it behaves in search, then add the others by
 * adding one entry here. dynamicParams is off on the route, so an address that
 * is not listed is a 404.
 */
export interface HdTypePage {
  /** Key into TYPE_CONTENT. */
  typeKey: string;
  /** Page title. The layout adds " | The 3 Dimensions", so it is not repeated here. */
  seoTitle: string;
  /** Meta description, kept under 160 characters. */
  description: string;
  /** How the engine decides this type, in plain words. Must match determineType(). */
  howDecided: string;
  /** The neighbouring type people confuse it with, and the difference. */
  compareWith: { name: string; slug: string; difference: string };
}

export const HD_TYPE_PAGES: Record<string, HdTypePage> = {
  generator: {
    typeKey: 'Generator',
    seoTitle: 'Human Design Generator: Strategy, Not-Self and Signature',
    description:
      'What a Human Design Generator is: a defined Sacral center, the strategy to respond, satisfaction when aligned and frustration when you are not.',
    howDecided:
      'A Generator has a defined Sacral center and no motor center connected straight to the Throat. Your chart decides it, not a questionnaire, which is why the same birth details always give the same Type.',
    compareWith: {
      name: 'Manifesting Generator',
      slug: 'manifesting-generator',
      difference:
        'A Manifesting Generator also has a defined Sacral, plus a motor center connected straight to the Throat. That connection is the only difference in how the engine tells them apart.',
    },
  },
};
