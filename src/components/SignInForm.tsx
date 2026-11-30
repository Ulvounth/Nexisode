import { useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  TextInput,
  type TextInputInstance,
} from 'react-native';

import { t } from '@/i18n';
import { resendSignupCode, signIn } from '@/supabase';
import { useTheme, useThemedStyles } from '@/useTheme';

import { createAuthFormStyles } from './authFormStyles';
import { Button } from './Button';
import { isCodeSentRecently, isUnconfirmedAccount } from './codeRules';
import { errorMessage } from './errorMessage';
import { LinkButton } from './LinkButton';

type Props = {
  initialEmail: string;
  /** True right after a new password was saved without signing in. */
  passwordChanged: boolean;
  onSignUp: (email: string) => void;
  onForgotPassword: (email: string) => void;
  /** The account exists but its code was never entered (D-035). */
  onEmailNotConfirmed: (email: string) => void;
};

/**
 * E-mail and password. A successful sign-in is picked up by `useSession`, which
 * replaces this form, so nothing is reported back from here.
 */
export function SignInForm({
  initialEmail,
  passwordChanged,
  onSignUp,
  onForgotPassword,
  onEmailNotConfirmed,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createAuthFormStyles);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const passwordInput = useRef<TextInputInstance>(null);
  // `submitting` is state and only changes after a render, so two submits in a
  // row could both see it as false. The ref changes at once.
  const inFlight = useRef(false);

  const filledIn = email.trim() !== '' && password !== '';

  async function submit() {
    if (inFlight.current) {
      return;
    }
    // The button is greyed out when a field is empty, but the keyboard's «go»
    // key is not, so it needs an answer too.
    if (!filledIn) {
      setErrorText(t('sign-in.fill-in'));
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setErrorText(null);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      if (isUnconfirmedAccount(error)) {
        await continueWithNewCode();
      } else {
        setErrorText(errorMessage(error));
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  // The old code may be gone or in a mailbox the user cannot find, so a new one
  // is sent before the code step opens. If it cannot be sent, the user stays
  // here with the reason, instead of waiting in a step for a mail that never
  // comes.
  async function continueWithNewCode() {
    try {
      await resendSignupCode(email.trim());
    } catch (error) {
      // A code sent less than a minute ago is on its way, which is as good.
      if (!isCodeSentRecently(error)) {
        setErrorText(errorMessage(error));
        return;
      }
    }
    onEmailNotConfirmed(email.trim());
  }

  // A message about the last attempt is out of date as soon as the user edits.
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
      <Text style={styles.intro}>{t('sign-in.intro')}</Text>
      {passwordChanged ? (
        <Text accessibilityLiveRegion="polite" style={styles.hint}>
          {t('sign-in.password-changed')}
        </Text>
      ) : null}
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
        autoComplete="current-password"
        autoCorrect={false}
        textContentType="password"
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
        title={t(submitting ? 'sign-in.submitting' : 'sign-in.submit')}
        onPress={() => void submit()}
        disabled={!filledIn || submitting}
      />
      <LinkButton
        title={t('sign-in.forgot')}
        onPress={() => onForgotPassword(email.trim())}
        disabled={submitting}
      />
      <LinkButton
        title={t('sign-in.to-sign-up')}
        onPress={() => onSignUp(email.trim())}
        disabled={submitting}
      />
    </ScrollView>
  );
}
