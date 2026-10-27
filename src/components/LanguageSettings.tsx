import { Alert, Linking, Platform } from 'react-native';

import { t } from '@/i18n';

import { canOpenLanguageSettings } from './canOpenLanguageSettings';
import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

/**
 * The app has no language picker (D-030). The phone chooses the language per
 * app, and this row opens the app's page in the phone's settings, where it is
 * set. Left out where the phone has no such choice.
 */
export function LanguageSettings() {
  if (!canOpenLanguageSettings(Platform.OS, Platform.Version)) {
    return null;
  }

  return (
    <SettingsSection title={t('settings.language')}>
      <SettingsRow
        title={t('settings.language-row')}
        value={t('settings.language-hint')}
        onPress={() => {
          Linking.openSettings().catch(() => {
            Alert.alert(t('settings.open-failed'));
          });
        }}
      />
    </SettingsSection>
  );
}
