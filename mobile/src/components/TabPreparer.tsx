import { useEffect, useState, type ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { PREPARE } from '@/lib/roomOpening';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/**
 * Builds the pages behind the other tabs one at a time while nothing is moving, so the first visit to each one does
 * not wait. Changing tabs starts the wait again. Shows nothing.
 */
export function TabPreparer({ state, navigation }: Pick<TabBarProps, 'state' | 'navigation'>) {
  const here = state.routes[state.index].name;
  const [first] = useState(here);
  const [next, setNext] = useState(0);
  const name = state.routes.filter((r) => r.name !== first)[next]?.name;

  useEffect(() => {
    if (!name) return undefined;
    const timer = setTimeout(() => {
      if (name !== here) navigation.preload(name);
      setNext(next + 1);
    }, next === 0 ? PREPARE.firstMs : PREPARE.nextMs);
    return () => clearTimeout(timer);
  }, [next, here, name, navigation]);

  return null;
}
