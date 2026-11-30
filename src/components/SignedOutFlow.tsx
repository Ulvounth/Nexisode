import { useState } from 'react';

import { t } from '@/i18n';
import {
  createPasswordReset,
  type PasswordReset,
  requestPasswordReset,
  resendSignupCode,
  verifySignupCode,
} from '@/supabase';

import { CodeStep } from './CodeStep';
import { NewPasswordForm } from './NewPasswordForm';
import { ResetRequestForm } from './ResetRequestForm';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';

type Step =
  // The forms start with the address the user already typed, so switching
  // between them or going back from the code step does not lose it.
  | { name: 'sign-in'; email: string; passwordChanged?: boolean }
  | { name: 'sign-up'; email: string }
  | {
      name: 'code';
      email: string;
      /** Where the user came from. */
      from: 'sign-up' | 'sign-in';
    }
  | { name: 'reset-request'; email: string }
  | { name: 'reset-code'; email: string; reset: PasswordReset }
  | { name: 'reset-password'; email: string; reset: PasswordReset };

/**
 * What a signed-out user sees in My shows: sign in, create an account with its
 * code step (D-035), and choose a forgotten password (D-036). A successful
 * sign-in is picked up by `useSession`, which replaces this whole flow, so
 * nothing is reported back from here.
 */
export function SignedOutFlow() {
  const [step, setStep] = useState<Step>({
    name: 'sign-in',
    email: '',
  });

  switch (step.name) {
    case 'sign-in':
      return (
        <SignInForm
          initialEmail={step.email}
          passwordChanged={step.passwordChanged ?? false}
          onSignUp={(email) => setStep({ name: 'sign-up', email })}
          onForgotPassword={(email) =>
            setStep({ name: 'reset-request', email })
          }
          onEmailNotConfirmed={(email) =>
            setStep({ name: 'code', email, from: 'sign-in' })
          }
        />
      );
    case 'sign-up':
      return (
        <SignUpForm
          initialEmail={step.email}
          onSignIn={(email) => setStep({ name: 'sign-in', email })}
          onCodeSent={(email) =>
            setStep({ name: 'code', email, from: 'sign-up' })
          }
        />
      );
    case 'code':
      // The key keeps this step and the reset's code step apart, so neither
      // inherits the other's typed code or countdown.
      return (
        <CodeStep
          key="sign-up-code"
          intro={t(
            step.from === 'sign-in' ? 'code.intro-unconfirmed' : 'code.intro',
            { email: step.email },
          )}
          // A right code signs the user in, which replaces the flow.
          onVerify={(code) => verifySignupCode(step.email, code)}
          onResend={() => resendSignupCode(step.email)}
          resentNotice={t('code.resent')}
          onSignIn={() => setStep({ name: 'sign-in', email: step.email })}
          onChangeEmail={
            step.from === 'sign-up'
              ? () => setStep({ name: 'sign-up', email: step.email })
              : undefined
          }
        />
      );
    case 'reset-request':
      return (
        <ResetRequestForm
          initialEmail={step.email}
          onSignIn={(email) => setStep({ name: 'sign-in', email })}
          onCodeRequested={(email) =>
            setStep({
              name: 'reset-code',
              email,
              reset: createPasswordReset(email),
            })
          }
        />
      );
    case 'reset-code':
      return (
        <CodeStep
          key="reset-code"
          intro={t('reset.code-intro', { email: step.email })}
          onVerify={async (code) => {
            await step.reset.verifyCode(code);
            setStep({ ...step, name: 'reset-password' });
          }}
          onResend={() => requestPasswordReset(step.email)}
          resentNotice={t('reset.resent')}
          onSignIn={() => setStep({ name: 'sign-in', email: step.email })}
          onChangeEmail={() =>
            setStep({ name: 'reset-request', email: step.email })
          }
        />
      );
    case 'reset-password':
      return (
        <NewPasswordForm
          email={step.email}
          reset={step.reset}
          onSignIn={() => setStep({ name: 'sign-in', email: step.email })}
          onStartOver={() =>
            setStep({ name: 'reset-request', email: step.email })
          }
          onChangedButSignedOut={() =>
            setStep({
              name: 'sign-in',
              email: step.email,
              passwordChanged: true,
            })
          }
        />
      );
  }
}
