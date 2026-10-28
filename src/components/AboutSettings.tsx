import Constants from 'expo-constants';

import { t } from '@/i18n';
import { legalPageUrl } from '@/legal';
import { TVMAZE_SITE_URL } from '@/tvmaze';

import { openUrl } from './openUrl';
import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

/**
 * The about section of the settings. The privacy policy, terms and contact open
 * the pages in `site/` (D-034). The licenses row says "Coming soon" because it has
 * no page to open yet; it becomes a link when it has one.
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
      <SettingsRow
        title={t('settings.privacy')}
        role="link"
        onPress={() => openUrl(legalPageUrl('privacy'))}
      />
      <SettingsRow
        title={t('settings.terms')}
        role="link"
        onPress={() => openUrl(legalPageUrl('terms'))}
      />
      <SettingsRow title={t('settings.licenses')} value={comingSoon} />
      <SettingsRow
        title={t('settings.contact')}
        role="link"
        onPress={() => openUrl(legalPageUrl('support'))}
      />
    </SettingsSection>
  );
}
