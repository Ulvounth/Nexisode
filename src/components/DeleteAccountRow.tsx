import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/i18n';
import { deleteAccount } from '@/supabase';

import { errorMessage } from './errorMessage';
import { SettingsRow } from './SettingsRow';

/** The "Delete account" row in the settings. A press asks first: it cannot be undone. */
export function DeleteAccountRow() {
  const [deleting, setDeleting] = useState(false);

  async function submit() {
    setDeleting(true);
    try {
      // On success `useSession` reports the user as signed out, and this row
      // goes away with the rest of the signed-in account section.
      await deleteAccount();
    } catch (error) {
      Alert.alert(t('settings.delete-failed'), errorMessage(error));
    } finally {
      // Also after success, for the rare case that the session is still there
      // (see `deleteAccount`): the row then works again, and pressing it once
      // more finishes the sign-out. Otherwise the row is gone, and this does
      // nothing.
      setDeleting(false);
    }
  }

  function confirm() {
    Alert.alert(t('settings.delete-title'), t('settings.delete-message'), [
      { text: t('settings.delete-cancel'), style: 'cancel' },
      {
        text: t('settings.delete-account'),
        style: 'destructive',
        onPress: () => void submit(),
      },
    ]);
  }

  return (
    <SettingsRow
      title={t('settings.delete-account')}
      value={deleting ? t('settings.deleting-account') : undefined}
      // While deleting, the row is not pressable, so a second press cannot ask again.
      onPress={deleting ? undefined : confirm}
    />
  );
}
