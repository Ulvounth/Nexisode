import { ScrollView, StyleSheet } from 'react-native';

import { AboutSettings } from '@/components/AboutSettings';
import { AccountSettings } from '@/components/AccountSettings';
import { LanguageSettings } from '@/components/LanguageSettings';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

export default function SettingsScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AccountSettings />
      <LanguageSettings />
      <AboutSettings />
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      padding: spacing.md,
      gap: spacing.lg,
    },
  });
}
