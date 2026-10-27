import { Alert, Linking } from 'react-native';

import { t } from '@/i18n';

/**
 * Opens a web page in the phone's browser. Opening can fail (no app can handle
 * the address), so the user is told instead of nothing happening.
 */
export function openUrl(url: string): void {
  Linking.openURL(url).catch(() => {
    Alert.alert(t('common.link-failed'));
  });
}
