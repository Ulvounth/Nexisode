import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { SettingsButton } from '@/components/SettingsButton';
import { t } from '@/i18n';
import { headerOptions } from '@/navigationTheme';
import { fontSize } from '@/theme';
import { useTheme } from '@/useTheme';

const TAB_ICON_SIZE = 24;

type TabIconProps = {
  name: SymbolViewProps['name'];
  color: ColorValue;
};

function TabIcon({ name, color }: TabIconProps) {
  return <SymbolView name={name} tintColor={color} size={TAB_ICON_SIZE} />;
}

function renderSettingsButton() {
  return <SettingsButton />;
}

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        ...headerOptions,
        headerRight: renderSettingsButton,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        // The height is left to the navigator, which adds the safe area at the
        // bottom (gesture navigation) to it.
        tabBarLabelStyle: { fontSize: fontSize.label, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.overview'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'calendar', android: 'calendar_month' }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: t('tabs.search'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'magnifyingglass', android: 'search' }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="my-shows"
        options={{
          title: t('tabs.my-shows'),
          tabBarIcon: ({ color }) => (
            <TabIcon name={{ ios: 'tv', android: 'tv' }} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
