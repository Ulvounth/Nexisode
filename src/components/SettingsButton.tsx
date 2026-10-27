import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { useTheme } from '@/useTheme';

const ICON_SIZE = 24;

/** The gear in the headers of the tabs. Opens the settings. */
export function SettingsButton() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('settings.title')}
      // `navigate` goes to the settings if they are already open, so a double
      // press does not stack two of them.
      onPress={() => router.navigate('/settings')}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <SymbolView
        name={{ ios: 'gearshape', android: 'settings' }}
        tintColor={colors.text}
        size={ICON_SIZE}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // The touch target Android recommends, as in `Button`.
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
