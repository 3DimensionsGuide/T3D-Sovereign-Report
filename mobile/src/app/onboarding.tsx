import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { IntroFlow } from '@/components/intro/IntroFlow';
import { useT3DStore } from '@/store/useT3DStore';

/**
 * The same dial, entered another way: from an invite, which already has the birth date, or from My Chart to edit saved
 * details. With neither (after deleting everything) it is simply the first screen again.
 */
export default function Onboarding() {
  const { birthDate } = useLocalSearchParams<{ birthDate?: string }>();
  // Asked once, on arrival: finishing the flow saves a profile, and that must not turn it into an edit halfway.
  const [hadProfile] = useState(() => useT3DStore.getState().profile !== null);
  return <IntroFlow key={birthDate ?? 'edit'} welcome={!birthDate && !hadProfile} startDate={birthDate} />;
}
