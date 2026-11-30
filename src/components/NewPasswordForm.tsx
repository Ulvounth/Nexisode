import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';

import { t } from '@/i18n';
import type { PasswordReset } from '@/supabase';
import { useTheme, useThemedStyles } from '@/useTheme';

import { createAuthFormStyles } from './authFormStyles';
import { Button } from './Button';
import { isRecoverySessionLost } from './codeRules';
import { errorMessage } from './errorMessage';
import { LinkButton } from './LinkButton';

type Props = {
  email: string;
  /** An attempt whose code has been verified. */
  reset: PasswordReset;
  onSignIn: () => void;
  /** The code no longer counts, so the user asks for a new one. */
  onStartOver: () => void;
  /** The password was saved, but the app could not sign in with it. */
  onChangedButSignedOut: () => void;
};

/**
 * The new password, after the code (D-036). Saving it signs the user in, which
 * `useSession` picks up and replaces this step with.
 */
export function NewPasswordForm({
  email,
  reset,
  onSignIn,
  onStartOver,
  onChangedButSignedOut,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createAuthFormStyles);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  // Stays true once set: the session does not come back.
  const [sessionLost, setSessionLost] = useState(false);
  // Changes at once, unlike `submitting`; see `SignInForm`.
  const inFlight = useRef(false);

  const filledIn = password !== '';

  async function submit() {
    // The button is greyed out when the session is lost, but the keyboard's
    // «go» key is not.
    if (inFlight.current || sessionLost) {
      return;
    }
    if (!filledIn) {
      setErrorText(t('reset.password-fill-in'));
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setErrorText(null);
    try {
      const { signedIn } = await reset.changePassword(password);
      if (!signedIn) {
        onChangedButSignedOut();
      }
    } catch (error) {
      setErrorText(errorMessage(error));
      setSessionLost(isRecoverySessionLost(error));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  function edit(text: string) {
    setPassword(text);
    // The message about a lost session is still true after an edit.
    if (!sessionLost) {
      setErrorText(null);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.intro}>{t('reset.password-intro', { email })}</Text>
      <TextInput
        value={password}
        onChangeText={edit}
        placeholder={t('reset.password')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('reset.password')}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        autoCorrect={false}
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
        style={styles.input}
      />
      <Text style={styles.hint}>{t('sign-up.password-hint')}</Text>
      {errorText ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorText}
        </Text>
      ) : null}
      <Button
        title={t(submitting ? 'reset.saving' : 'reset.save')}
        onPress={() => void submit()}
        disabled={!filledIn || submitting || sessionLost}
      />
      {sessionLost ? (
        <LinkButton title={t('reset.start-over')} onPress={onStartOver} />
      ) : null}
      <LinkButton
        title={t('code.to-sign-in')}
        onPress={onSignIn}
        disabled={submitting}
      />
    </ScrollView>
  );
}
