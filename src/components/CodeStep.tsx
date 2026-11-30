import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';

import { t } from '@/i18n';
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
  /** Says where the code was sent. */
  intro: string;
  /** Checks the code, and moves on if it is right. Rejects if it is not. */
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  /** Shown after `onResend` succeeded. */
  resentNotice: string;
  onSignIn: () => void;
  /** Given when the user typed the address a moment ago, and may have a typo. */
  onChangeEmail?: () => void;
};

type Pending = 'verify' | 'resend';

/**
 * Enters the code from the e-mail, for a new account (D-035) or a forgotten
 * password (D-036). What a right code leads to is decided by `onVerify`.
 */
export function CodeStep({
  intro,
  onVerify,
  onResend,
  resentNotice,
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
      await onResend();
      setNotice(resentNotice);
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
      await onVerify(code);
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
      <Text style={styles.intro}>{intro}</Text>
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
