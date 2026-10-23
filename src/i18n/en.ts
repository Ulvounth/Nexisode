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
  'error.auth.rate-limited': 'Too many attempts. Wait a moment and try again.',
  'error.auth.unavailable':
    'Could not reach the sign-in service. Check your network and try again.',
} as const satisfies Record<string, string>;

export type MessageKey = keyof typeof en;
