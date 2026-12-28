import { IntroFlow } from '@/components/intro/IntroFlow';

/** The first screen anyone sees: the empty dial, the headline and the birth date. Nothing is saved until the chart is set. */
export default function Welcome() {
  return <IntroFlow welcome />;
}
