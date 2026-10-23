import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { User } from '@/domain/user';
import { t } from '@/i18n';
import { signOut } from '@/supabase';
import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { errorMessage } from './errorMessage';

type Props = {
  user: User;
};

/** Who is signed in, with a sign-out button. */
export function AccountBar({ user }: Props) {
  const styles = useThemedStyles(createStyles);
  const [signingOut, setSigningOut] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  async function submit() {
    setSigningOut(true);
    setErrorText(null);
    try {
      // On success `useSession` reports the user as signed out, and this bar
      // goes away.
      await signOut();
    } catch (error) {
      setErrorText(errorMessage(error));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.who}>
          <Text style={styles.label}>{t('account.signed-in-as')}</Text>
          <Text style={styles.email} numberOfLines={1}>
            {user.email ?? t('account.unknown-email')}
          </Text>
        </View>
        <Button
          title={t(signingOut ? 'account.signing-out' : 'account.sign-out')}
          onPress={() => void submit()}
          disabled={signingOut}
        />
      </View>
      {errorText ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorText}
        </Text>
      ) : null}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      padding: spacing.md,
      gap: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    who: {
      flex: 1,
    },
    label: {
      color: colors.muted,
      fontSize: fontSize.label,
    },
    email: {
      color: colors.text,
      fontSize: fontSize.body,
    },
    error: {
      color: colors.error,
    },
  });
}
