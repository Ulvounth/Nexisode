import Constants from 'expo-constants';

import { t } from '@/i18n';
import { TVMAZE_SITE_URL } from '@/tvmaze';

import { openUrl } from './openUrl';
import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

/**
 * The about section of the settings. The rows with "Coming soon" have no page to
 * open yet: the privacy policy, terms and contact come in F10 step 3, and the
 * licenses are not planned yet. Each becomes a link when its page exists.
 */
export function AboutSettings() {
  // From `app.json`, so it is the same in Expo Go and in a build.
  const version = Constants.expoConfig?.version;
  const comingSoon = t('settings.coming-soon');

  return (
    <SettingsSection title={t('settings.about')}>
      <SettingsRow title={t('settings.version')} value={version ?? '–'} />
      <SettingsRow
        title={t('show.credit')}
        role="link"
        onPress={() => openUrl(TVMAZE_SITE_URL)}
      />
      <SettingsRow title={t('settings.privacy')} value={comingSoon} />
      <SettingsRow title={t('settings.terms')} value={comingSoon} />
      <SettingsRow title={t('settings.licenses')} value={comingSoon} />
      <SettingsRow title={t('settings.contact')} value={comingSoon} />
    </SettingsSection>
  );
}
