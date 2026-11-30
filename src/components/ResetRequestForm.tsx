import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';

import { t } from '@/i18n';
import { requestPasswordReset } from '@/supabase';
import { useTheme, useThemedStyles } from '@/useTheme';

import { createAuthFormStyles } from './authFormStyles';
import { Button } from './Button';
import { errorMessage } from './errorMessage';
import { LinkButton } from './LinkButton';

type Props = {
  initialEmail: string;
  onSignIn: (email: string) => void;
  /** A code is on its way to `email`, if it has an account (D-036). */
  onCodeRequested: (email: string) => void;
};

/** The address to send a code for choosing a new password to. */
export function ResetRequestForm({
  initialEmail,
  onSignIn,
  onCodeRequested,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createAuthFormStyles);
  const [email, setEmail] = useState(initialEmail);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  // Changes at once, unlike `submitting`; see `SignInForm`.
  const inFlight = useRef(false);

  const filledIn = email.trim() !== '';

  async function submit() {
    if (inFlight.current) {
      return;
    }
    if (!filledIn) {
      setErrorText(t('reset.fill-in'));
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setErrorText(null);
    try {
      await requestPasswordReset(email.trim());
      onCodeRequested(email.trim());
    } catch (error) {
      setErrorText(errorMessage(error));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  function edit(text: string) {
    setEmail(text);
    setErrorText(null);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.intro}>{t('reset.intro')}</Text>
      <TextInput
        value={email}
        onChangeText={edit}
        placeholder={t('sign-in.email')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('sign-in.email')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        textContentType="emailAddress"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
        style={styles.input}
      />
      {errorText ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorText}
        </Text>
      ) : null}
      <Button
        title={t(submitting ? 'reset.submitting' : 'reset.submit')}
        onPress={() => void submit()}
        disabled={!filledIn || submitting}
      />
      <LinkButton
        title={t('code.to-sign-in')}
        onPress={() => onSignIn(email.trim())}
        disabled={submitting}
      />
    </ScrollView>
  );
}
