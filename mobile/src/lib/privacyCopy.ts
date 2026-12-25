/**
 * What happens to another person's birth details, in one place so every screen says the same thing.
 * It has to match the privacy policy (src/app/privacy/page.tsx, "Another Person's Details"): saved
 * on the phone, sent to the server only to calculate each reading, then discarded, never stored.
 */
const SENT_ONLY_TO_CALCULATE =
  'They go to our server only to calculate each reading, then they are discarded. We never store them.';

/** Under "Add your first person" in My Tribe. */
export const OTHER_PERSON_DETAILS = `Their birth details are saved on this phone. ${SENT_ONLY_TO_CALCULATE}`;

/** At the top of the add or edit person form. */
export const OTHER_PERSON_FORM = `Their birth details are used to work out their Type, Authority and chart. They are saved on this phone. ${SENT_ONLY_TO_CALCULATE}`;

/** On About and your data. */
export const OTHER_PERSON_DETAILS_ABOUT = `The people you add are saved on this phone too. Their birth details go to our server only to calculate each reading, then they are discarded. We never store them.`;
