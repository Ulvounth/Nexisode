import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { useTheme } from '@/useTheme';

type TabIconProps = {
  name: SymbolViewProps['name'];
  color: ColorValue;
  size: number;
};

function TabIcon({ name, color, size }: TabIconProps) {
  return <SymbolView name={name} tintColor={color} size={size} />;
}

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Oversikt',
          tabBarIcon: ({ color, size }) => (
            <TabIcon
              name={{ ios: 'calendar', android: 'calendar_month' }}
              color={color}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Søk',
          tabBarIcon: ({ color, size }) => (
            <TabIcon
              name={{ ios: 'magnifyingglass', android: 'search' }}
              color={color}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="my-shows"
        options={{
          title: 'Mine serier',
          tabBarIcon: ({ color, size }) => (
            <TabIcon
              name={{ ios: 'tv', android: 'tv' }}
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
