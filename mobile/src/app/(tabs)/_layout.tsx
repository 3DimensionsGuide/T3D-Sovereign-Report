import { useEffect } from 'react';
import { View, type ColorValue } from 'react-native';
import { Redirect, Tabs, useSegments } from 'expo-router';
import { useStoreHydrated, useT3DStore } from '@/store/useT3DStore';
import { colors } from '@/theme/tokens';
import { GlassTabBar } from '@/components/GlassTabBar';
import { TabIcon, type TabName } from '@/components/TabIcons';
import { select } from '@/lib/haptics';
import { AlertSync } from '@/components/AlertSync';
import { useJourneyStore } from '@/store/useJourneyStore';

const icon = (name: TabName) => ({ color, focused }: { color: ColorValue; focused: boolean }) => (
  <TabIcon name={name} color={color as string} focused={focused} />
);


export default function TabsLayout() {
  const segments = useSegments() as string[];
  const current = segments[segments.length - 1];
  useEffect(() => { if (current) useJourneyStore.getState().markVisited(current); }, [current]);
  const hydrated = useStoreHydrated();
  const hasChart = useT3DStore((state) => state.chart !== null);

  if (!hydrated) return <View style={{ flex: 1, backgroundColor: colors.obsidian }} />;
  if (!hasChart) return <Redirect href="/onboarding" />;

  return (
    <>
    <Tabs
      screenListeners={{ tabPress: () => select() }}
      // The bar floats over the page, so every tab page leaves room at its end (see Screen).
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.obsidian },
      }}
    >
      <Tabs.Screen
        name="today"
        options={{
          title: 'Today',
          tabBarIcon: icon('today'),
        }}
      />
      <Tabs.Screen
        name="chart"
        options={{
          title: 'My Chart',
          tabBarIcon: icon('chart'),
        }}
      />
      <Tabs.Screen
        name="readings"
        options={{
          title: 'Readings',
          tabBarIcon: icon('readings'),
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          title: 'Timeline',
          tabBarIcon: icon('timeline'),
        }}
      />
      <Tabs.Screen
        name="practice"
        options={{
          title: 'Practice',
          tabBarIcon: icon('practice'),
        }}
      />
    </Tabs>
    <AlertSync />
    </>
  );
}
