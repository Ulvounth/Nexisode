/**
 * The source language of the app. Every other language must have the same keys
 * (see `nb.ts`), so a missing translation fails to compile. `{name}` marks a
 * value that `t` fills in. A key ending in `.one` or `.other` is one form of a
 * plural text, picked by `tCount`.
 */
export const en = {
  'airing.today': 'Today',
  'airing.tomorrow': 'Tomorrow',
  'airing.at': '{day} at {time}',

  'overview.today': 'Today',
  'overview.upcoming': 'Next 7 days',
  'overview.recent': 'Recently released',

  'season.label': 'Season {season}',
  'episode.numbers': 'Season {season}, episode {number}',
  'episode.count.one': '{count} episode',
  'episode.count.other': '{count} episodes',

  'follow.follow': 'Follow',
  'follow.unfollow': 'Unfollow',
  'follow.following': 'Following …',
  'follow.unfollowing': 'Unfollowing …',

  'status.running': 'Running',
  'status.ended': 'Ended',
  'status.in-development': 'In development',
  'status.to-be-determined': 'To be determined',
  'status.unknown': 'Unknown',

  'airing.next': 'Next airing',

  'tabs.overview': 'Overview',
  'tabs.search': 'Search',
  'tabs.my-shows': 'My shows',

  'common.retry': 'Try again',
  'common.loading': 'Loading …',
  'common.link-failed': 'Could not open the link',
  'session.loading': 'Loading sign-in …',

  'show.title': 'Show',
  'show.not-found': 'Could not find the show.',
  'show.loading': 'Loading show …',
  'show.premiered': 'Premiered {date}',
  'show.ended': 'Ended {date}',
  'show.original-platform': 'Originally on {platform}',
  'show.credit': 'Data from TVmaze',

  'episodes.loading': 'Loading episodes …',
  'episodes.empty': 'No episodes yet.',
  'episode.date-not-set': 'Date not set',
  'episode.mark-label': 'Mark as watched: {episode}',
  'episode.mark-hint':
    'Press and hold to mark all up to and including this one',

  'watching.sign-in': 'Sign in to mark episodes as watched.',
  'watching.loading': 'Loading what you have watched …',
  'watching.next': 'Next to watch',
  'watching.help':
    'Press the circle to mark an episode as watched. Press and hold an episode to mark all up to and including it.',
  'watching.saving': 'Saving …',
  'watching.save-failed': 'Could not save',

  'marking.already-title': 'Already marked',
  'marking.already-message':
    'All published episodes up to and including {episode} are already marked as watched.',
  'marking.confirm-title': 'Mark as watched?',
  'marking.confirm-message.one':
    'Marks {count} new episode as watched, from the start up to and including {episode}.',
  'marking.confirm-message.other':
    'Marks {count} new episodes as watched, from the start up to and including {episode}.',
  'marking.cancel': 'Cancel',
  'marking.confirm': 'Mark',

  'follow.sign-in': 'Sign in to follow',

  'followed.loading': 'Loading the shows you follow …',
  'followed.empty':
    'You do not follow any shows yet. Find a show under Search and press “Follow”.',

  'overview.signed-out':
    'Sign in to see what is new and what is coming from the shows you follow.',
  'overview.go-to-my-shows': 'Go to My shows',
  'overview.empty':
    'No episodes in the past or next 7 days for the shows you follow.',
  'overview.progress': 'Loading shows … {loaded} of {total}',
  'overview.load-failed': 'Could not load {failed} of {total} shows. {message}',
  'overview.refresh-failed':
    'Could not update. {message} The overview shows what was fetched last time.',
  'overview.published': 'published',

  'search.placeholder': 'Search for a show',
  'search.prompt': 'Search for a show by name.',
  'search.searching': 'Searching …',
  'search.empty': 'No shows found for “{query}”.',

  'account.signed-in-as': 'Signed in as',
  'account.unknown-email': 'unknown email',
  'account.sign-out': 'Sign out',
  'account.signing-out': 'Signing out …',

  'settings.title': 'Settings',
  'settings.account': 'Account',
  'settings.signed-out': 'You are not signed in. Sign in under My shows.',
  'settings.go-to-my-shows': 'Go to My shows',
  'settings.delete-account': 'Delete account',
  'settings.deleting-account': 'Deleting …',
  'settings.delete-title': 'Delete your account?',
  'settings.delete-message':
    'Your account is deleted for good, along with the shows you follow and the episodes you have marked as watched. This cannot be undone.',
  'settings.delete-cancel': 'Cancel',
  'settings.delete-failed': 'Could not delete the account',
  'settings.language': 'Language',
  'settings.language-row': 'App language',
  'settings.language-hint': 'Phone settings',
  'settings.open-failed': 'Could not open the settings',
  'settings.about': 'About',
  'settings.version': 'Version',
  'settings.privacy': 'Privacy policy',
  'settings.terms': 'Terms of use',
  'settings.licenses': 'Licenses',
  'settings.contact': 'Contact',

  'sign-in.intro': 'Sign in to follow shows.',
  'sign-in.email': 'Email',
  'sign-in.password': 'Password',
  'sign-in.fill-in': 'Enter email and password.',
  'sign-in.submit': 'Sign in',
  'sign-in.submitting': 'Signing in …',
  'sign-in.to-sign-up': 'New here? Create an account',
  'sign-in.forgot': 'Forgot your password?',
  'sign-in.password-changed':
    'Your password has been changed. Sign in with the new password.',

  'reset.intro':
    'Enter your email, and we will send a code for choosing a new password.',
  'reset.fill-in': 'Enter your email.',
  'reset.submit': 'Send code',
  'reset.submitting': 'Sending …',
  'reset.code-intro':
    'If {email} has an account, a code should arrive by email. If it does not, wait a while and ask for a new one.',
  'reset.resent':
    'If the address has an account, a new code should arrive. It may take a while.',
  'reset.start-over': 'Request a new code',
  'reset.password-intro': 'Choose a new password for {email}.',
  'reset.password': 'New password',
  'reset.password-fill-in': 'Enter a new password.',
  'reset.save': 'Save new password',
  'reset.saving': 'Saving …',

  'sign-up.intro': 'Create an account to follow shows.',
  'sign-up.password-hint': 'At least 8 characters.',
  'sign-up.submit': 'Create account',
  'sign-up.submitting': 'Creating account …',
  'sign-up.to-sign-in': 'Already have an account? Sign in',

  'code.intro':
    'If the address can be registered, we have sent a code to {email}.',
  'code.intro-unconfirmed':
    'This account has not been confirmed yet. Enter the code from the email to {email}, or ask for a new one.',
  'code.hint':
    'The email may end up in your spam folder. Use the code from the newest email: a new code makes the previous one invalid.',
  'code.field': 'Code',
  'code.incomplete': 'Enter the whole code from the email.',
  'code.submit': 'Confirm',
  'code.submitting': 'Confirming …',
  'code.resend': 'Send a new code',
  'code.resend-wait': 'Send a new code in {seconds} s',
  'code.resending': 'Sending …',
  'code.resent': 'We have sent a new code.',
  'code.too-soon':
    'It is too early to ask for a new code. Check your email, or try again in a moment.',
  'code.change-email': 'Use a different address',
  'code.to-sign-in': 'Sign in instead',

  'error.generic': 'Something went wrong. Try again.',
  'error.tvmaze.not-found': 'Could not find what you were looking for.',
  'error.tvmaze.rate-limited':
    'TVmaze has received too many requests right now. Wait a moment and try again.',
  'error.tvmaze.timeout': 'TVmaze is not responding. Try again in a moment.',
  'error.tvmaze.network': 'No connection. Check your network and try again.',
  'error.tvmaze.server':
    'TVmaze is having problems right now. Try again later.',
  'error.tvmaze.invalid-response':
    'Received unexpected data from TVmaze. Try again later.',
  'error.tvmaze.aborted': 'The request was cancelled. Try again.',
  'error.data.config':
    'The app could not connect to the service. Try restarting the app.',
  'error.data.not-signed-in': 'You are not signed in. Sign in and try again.',
  'error.data.rate-limited': 'Too many requests. Wait a moment and try again.',
  'error.data.unavailable':
    'Could not reach the service. Check your network and try again.',
  'error.auth.config': 'Sign-in could not be started. Try restarting the app.',
  'error.auth.invalid-credentials': 'Wrong email or password.',
  'error.auth.email-not-confirmed': 'The email address has not been confirmed.',
  'error.auth.invalid-email': 'The email address is not valid.',
  'error.auth.weak-password':
    'The password is too weak. Choose a different, stronger one.',
  'error.auth.same-password':
    'Choose a password that is different from your current one.',
  'error.auth.invalid-code':
    'The code is wrong or has expired. Use the code from the newest email.',
  'error.auth.session-lost':
    'The session for changing your password has ended. Request a new code.',
  'error.auth.rate-limited': 'Too many attempts. Wait a moment and try again.',
  'error.auth.unavailable':
    'Could not reach the sign-in service. Check your network and try again.',
} as const satisfies Record<string, string>;

export type MessageKey = keyof typeof en;
