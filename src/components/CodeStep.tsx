import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';

import { t } from '@/i18n';
import { resendSignupCode, verifySignupCode } from '@/supabase';
import { useTheme, useThemedStyles } from '@/useTheme';

import { createAuthFormStyles } from './authFormStyles';
import { Button } from './Button';
import {
  canResend,
  isCodeComplete,
  isCodeSentRecently,
  RESEND_WAIT_MS,
} from './codeRules';
import { errorMessage } from './errorMessage';
import { LinkButton } from './LinkButton';
import { useCountdown } from './useCountdown';

type Props = {
  email: string;
  /** True after a sign-in with an unconfirmed account, which changes the intro. */
  unconfirmed: boolean;
  onSignIn: () => void;
  /** Given only after a sign-up, where the address may have a typo. */
  onChangeEmail?: () => void;
};

type Pending = 'verify' | 'resend';

/**
 * Enters the code from the e-mail. A right code signs the user in through
 * Supabase, which `useSession` picks up and replaces this step with, so nothing
 * is reported back from here (D-035).
 */
export function CodeStep({
  email,
  unconfirmed,
  onSignIn,
  onChangeEmail,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createAuthFormStyles);
  const [code, setCode] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // A code is on its way when the step opens, so the wait starts at once.
  const { secondsLeft, restart } = useCountdown(RESEND_WAIT_MS);
  // Changes at once, unlike `pending`; see `SignInForm`. Shared, so a code
  // cannot be checked while a new one is being requested.
  const inFlight = useRef(false);

  async function resend() {
    if (inFlight.current) {
      return;
    }
    inFlight.current = true;
    setPending('resend');
    setErrorText(null);
    setNotice(null);
    try {
      await resendSignupCode(email);
      setNotice(t('code.resent'));
      restart(RESEND_WAIT_MS);
    } catch (error) {
      if (isCodeSentRecently(error)) {
        // Not shown as a failure: usually a code went out less than a minute
        // ago. The hourly quota gives the same error, so the text only says
        // that it is too early to ask.
        setNotice(t('code.too-soon'));
        restart(RESEND_WAIT_MS);
      } else {
        setErrorText(errorMessage(error));
        restart(0);
      }
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  async function verify() {
    if (inFlight.current) {
      return;
    }
    // The button is greyed out for an incomplete code, but the keyboard's
    // «go» key is not.
    if (!isCodeComplete(code)) {
      setErrorText(t('code.incomplete'));
      setNotice(null);
      return;
    }
    inFlight.current = true;
    setPending('verify');
    setErrorText(null);
    setNotice(null);
    try {
      await verifySignupCode(email, code);
    } catch (error) {
      setErrorText(errorMessage(error));
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  function edit(text: string) {
    setCode(text);
    setErrorText(null);
  }

  const resendTitle =
    pending === 'resend'
      ? t('code.resending')
      : secondsLeft > 0
        ? t('code.resend-wait', { seconds: secondsLeft })
        : t('code.resend');

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.intro}>
        {t(unconfirmed ? 'code.intro-unconfirmed' : 'code.intro', { email })}
      </Text>
      <Text style={styles.hint}>{t('code.hint')}</Text>
      <TextInput
        value={code}
        onChangeText={edit}
        placeholder={t('code.field')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('code.field')}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        autoCorrect={false}
        textContentType="oneTimeCode"
        returnKeyType="go"
        onSubmitEditing={() => void verify()}
        style={styles.input}
      />
      {errorText ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorText}
        </Text>
      ) : null}
      {notice ? (
        <Text accessibilityLiveRegion="polite" style={styles.hint}>
          {notice}
        </Text>
      ) : null}
      <Button
        title={t(pending === 'verify' ? 'code.submitting' : 'code.submit')}
        onPress={() => void verify()}
        disabled={!isCodeComplete(code) || pending !== null}
      />
      <LinkButton
        title={resendTitle}
        onPress={() => void resend()}
        disabled={!canResend(secondsLeft, pending !== null)}
      />
      {onChangeEmail ? (
        <LinkButton
          title={t('code.change-email')}
          onPress={onChangeEmail}
          disabled={pending !== null}
        />
      ) : null}
      <LinkButton
        title={t('code.to-sign-in')}
        onPress={onSignIn}
        disabled={pending !== null}
      />
    </ScrollView>
  );
}
