import { useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  TextInput,
  type TextInputInstance,
} from 'react-native';

import { t } from '@/i18n';
import { signUp } from '@/supabase';
import { useTheme, useThemedStyles } from '@/useTheme';

import { createAuthFormStyles } from './authFormStyles';
import { Button } from './Button';
import { errorMessage } from './errorMessage';
import { LinkButton } from './LinkButton';

type Props = {
  initialEmail: string;
  onSignIn: (email: string) => void;
  /** A code is on its way to `email`; the user enters it next (D-035). */
  onCodeSent: (email: string) => void;
};

/**
 * E-mail and password for a new account. The call answers the same whether the
 * address is new or not, so the next step is always the code step (D-035).
 */
export function SignUpForm({ initialEmail, onSignIn, onCodeSent }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createAuthFormStyles);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const passwordInput = useRef<TextInputInstance>(null);
  // Changes at once, unlike `submitting`; see `SignInForm`.
  const inFlight = useRef(false);

  const filledIn = email.trim() !== '' && password !== '';

  async function submit() {
    if (inFlight.current) {
      return;
    }
    if (!filledIn) {
      setErrorText(t('sign-in.fill-in'));
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setErrorText(null);
    try {
      await signUp(email.trim(), password);
      onCodeSent(email.trim());
    } catch (error) {
      setErrorText(errorMessage(error));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  function edit(setField: (text: string) => void) {
    return (text: string) => {
      setField(text);
      setErrorText(null);
    };
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.intro}>{t('sign-up.intro')}</Text>
      <TextInput
        value={email}
        onChangeText={edit(setEmail)}
        placeholder={t('sign-in.email')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('sign-in.email')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordInput.current?.focus()}
        style={styles.input}
      />
      <TextInput
        ref={passwordInput}
        value={password}
        onChangeText={edit(setPassword)}
        placeholder={t('sign-in.password')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('sign-in.password')}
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
        title={t(submitting ? 'sign-up.submitting' : 'sign-up.submit')}
        onPress={() => void submit()}
        disabled={!filledIn || submitting}
      />
      <LinkButton
        title={t('sign-up.to-sign-in')}
        onPress={() => onSignIn(email.trim())}
        disabled={submitting}
      />
    </ScrollView>
  );
}
