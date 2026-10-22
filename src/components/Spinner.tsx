import { ActivityIndicator } from 'react-native';

import { useTheme } from '@/useTheme';

/** The loading indicator, in the accent color. */
export function Spinner() {
  const { colors } = useTheme();

  return <ActivityIndicator color={colors.accent} />;
}
