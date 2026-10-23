import { useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
} from 'react-native';

import { t } from '@/i18n';
import { signIn } from '@/supabase';
import { fontSize, radius, spacing, type Colors } from '@/theme';
import { useTheme, useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { errorMessage } from './errorMessage';

/**
 * E-mail and password. There is no registration: the account is created in the
 * Supabase dashboard (D-019). A successful sign-in is picked up by `useSession`,
 * which replaces this form, so nothing is reported back from here.
 */
export function SignInForm() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [email, setEmail] = useState('');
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
      setErrorText(errorMessage(error));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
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
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
      gap: spacing.md,
    },
    intro: {
      color: colors.text,
      fontSize: fontSize.body,
      textAlign: 'center',
    },
    input: {
      // As tall as a `Button`.
      minHeight: 48,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      // The edge is all that shows where the field is, so it needs 3:1 contrast.
      borderColor: colors.muted,
      borderRadius: radius.md,
      color: colors.text,
      fontSize: fontSize.body,
    },
    error: {
      color: colors.error,
    },
  });
}
