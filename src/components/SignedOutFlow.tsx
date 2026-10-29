import { useState } from 'react';

import { CodeStep } from './CodeStep';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';

type Step =
  // The forms start with the address the user already typed, so switching
  // between them or going back from the code step does not lose it.
  | { name: 'sign-in'; email: string }
  | { name: 'sign-up'; email: string }
  | {
      name: 'code';
      email: string;
      /** Where the user came from. */
      from: 'sign-up' | 'sign-in';
    };

/**
 * What a signed-out user sees in My shows: sign in, create an account, and the
 * code step between creating an account and being signed in (D-035). A
 * successful sign-in is picked up by `useSession`, which replaces this whole
 * flow, so nothing is reported back from here.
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
          onSignUp={(email) => setStep({ name: 'sign-up', email })}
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
      return (
        <CodeStep
          email={step.email}
          unconfirmed={step.from === 'sign-in'}
          onSignIn={() => setStep({ name: 'sign-in', email: step.email })}
          onChangeEmail={
            step.from === 'sign-up'
              ? () => setStep({ name: 'sign-up', email: step.email })
              : undefined
          }
        />
      );
  }
}
