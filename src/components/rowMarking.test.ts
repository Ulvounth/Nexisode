import { Alert } from 'react-native';

import { dayEpisode, localTime, makeEpisode } from '@/domain/fixtures';
import { setDeviceLocales } from '@/i18n';

import { rowMarking } from './rowMarking';
import type { Watching, WatchingReady } from './watching';

const now = localTime('2026-10-22', '12:00');

/** Three episodes that are out and one tomorrow. */
const episodes = [
  dayEpisode(1, '2026-10-01'),
  dayEpisode(2, '2026-10-08'),
  dayEpisode(3, '2026-10-15'),
  dayEpisode(4, '2026-10-23'),
];
const [first, second, third, tomorrow] = episodes;
if (!first || !second || !third || !tomorrow) {
  throw new Error('The test data is missing an episode');
}

const mark = jest.fn();
const unmark = jest.fn();

function ready(overrides: Partial<WatchingReady> = {}): WatchingReady {
  return {
    status: 'ready',
    watchedIds: new Set(),
    saving: false,
    mark,
    unmark,
    ...overrides,
  };
}

function spyOnAlert() {
  return jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
}

let alertSpy: ReturnType<typeof spyOnAlert>;

beforeEach(() => {
  // The tests read Norwegian dialogs; the English ones have their own test.
  setDeviceLocales(['nb-NO']);
  mark.mockClear();
  unmark.mockClear();
  alertSpy = spyOnAlert();
});

afterEach(() => {
  alertSpy.mockRestore();
});

/** Presses a button of the dialog that was shown last. */
function pressDialogButton(text: string) {
  const buttons = alertSpy.mock.lastCall?.[2];
  const button = buttons?.find((candidate) => candidate.text === text);
  if (!button?.onPress) {
    throw new Error(`The dialog has no button '${text}'`);
  }
  button.onPress();
}

describe('rowMarking', () => {
  it('gives nothing until the progress of the user is ready', () => {
    const notReady: Watching[] = [
      { status: 'unavailable' },
      { status: 'signed-out' },
      { status: 'loading' },
      { status: 'error', error: new Error('offline'), onRetry: undefined },
    ];

    for (const watching of notReady) {
      expect(rowMarking(first, episodes, watching, now)).toBeUndefined();
    }
  });

  it('gives nothing for an episode that is not out or has no date', () => {
    expect(rowMarking(tomorrow, episodes, ready(), now)).toBeUndefined();
    expect(rowMarking(makeEpisode(9), episodes, ready(), now)).toBeUndefined();
  });

  it('says whether the episode is watched', () => {
    const watching = ready({ watchedIds: new Set([2]) });

    expect(rowMarking(first, episodes, watching, now)?.watched).toBe(false);
    expect(rowMarking(second, episodes, watching, now)?.watched).toBe(true);
  });

  it('marks only the first episode that is out and not watched as the next', () => {
    const none = ready();
    expect(rowMarking(first, episodes, none, now)?.isNext).toBe(true);
    expect(rowMarking(second, episodes, none, now)?.isNext).toBe(false);

    // The watched ones are skipped, also when one in the middle is not watched.
    const some = ready({ watchedIds: new Set([1, 3]) });
    expect(rowMarking(first, episodes, some, now)?.isNext).toBe(false);
    expect(rowMarking(second, episodes, some, now)?.isNext).toBe(true);
    expect(rowMarking(third, episodes, some, now)?.isNext).toBe(false);
  });

  it('has no next episode when every episode that is out is watched', () => {
    const all = ready({ watchedIds: new Set([1, 2, 3]) });

    for (const episode of [first, second, third]) {
      expect(rowMarking(episode, episodes, all, now)?.isNext).toBe(false);
    }
  });

  it('is disabled while a change is being saved', () => {
    expect(rowMarking(first, episodes, ready(), now)?.disabled).toBe(false);
    expect(
      rowMarking(first, episodes, ready({ saving: true }), now)?.disabled,
    ).toBe(true);
  });

  it('marks an episode that is not watched when it is toggled', () => {
    rowMarking(second, episodes, ready(), now)?.onToggle();

    expect(mark).toHaveBeenCalledWith([2]);
    expect(unmark).not.toHaveBeenCalled();
  });

  it('unmarks an episode that is watched when it is toggled', () => {
    rowMarking(
      second,
      episodes,
      ready({ watchedIds: new Set([2]) }),
      now,
    )?.onToggle();

    expect(unmark).toHaveBeenCalledWith(2);
    expect(mark).not.toHaveBeenCalled();
  });

  describe('marking up to and including the episode', () => {
    it('asks first, and marks the published episodes up to it once confirmed', () => {
      rowMarking(third, episodes, ready(), now)?.onMarkThrough();

      expect(alertSpy).toHaveBeenCalledTimes(1);
      expect(alertSpy.mock.lastCall?.[1]).toContain('3 nye episoder');
      expect(mark).not.toHaveBeenCalled();

      pressDialogButton('Marker');

      expect(mark).toHaveBeenCalledTimes(1);
      expect(mark).toHaveBeenCalledWith([1, 2, 3]);
    });

    it('marks nothing when the user cancels', () => {
      rowMarking(third, episodes, ready(), now)?.onMarkThrough();

      // The cancel button only closes the dialog: it has nothing to run.
      const cancel = alertSpy.mock.lastCall?.[2]?.find(
        (button) => button.text === 'Avbryt',
      );
      expect(cancel?.style).toBe('cancel');
      expect(cancel?.onPress).toBeUndefined();
      expect(mark).not.toHaveBeenCalled();
    });

    it('sends the episodes that are already watched too, but counts only the new ones', () => {
      const watching = ready({ watchedIds: new Set([1, 3]) });

      rowMarking(third, episodes, watching, now)?.onMarkThrough();

      expect(alertSpy.mock.lastCall?.[1]).toContain('1 ny episode');
      pressDialogButton('Marker');
      expect(mark).toHaveBeenCalledWith([1, 2, 3]);
    });

    it('says so, and sends nothing, when everything up to the episode is already watched', () => {
      const watching = ready({ watchedIds: new Set([1, 2, 3]) });

      rowMarking(third, episodes, watching, now)?.onMarkThrough();

      expect(alertSpy).toHaveBeenCalledTimes(1);
      expect(alertSpy.mock.lastCall?.[0]).toBe('Allerede markert');
      // Nothing to confirm: the dialog has no buttons to choose between.
      expect(alertSpy.mock.lastCall?.[2]).toBeUndefined();
      expect(mark).not.toHaveBeenCalled();
    });

    it('names the episode in the dialog', () => {
      rowMarking(second, episodes, ready(), now)?.onMarkThrough();

      expect(alertSpy.mock.lastCall?.[1]).toContain('Sesong 1, episode 2');
    });

    it('is written in English when the phone is in English', () => {
      setDeviceLocales(['en-US']);

      rowMarking(third, episodes, ready(), now)?.onMarkThrough();
      expect(alertSpy.mock.lastCall?.[0]).toBe('Mark as watched?');
      expect(alertSpy.mock.lastCall?.[1]).toContain('3 new episodes');
      expect(alertSpy.mock.lastCall?.[1]).toContain('Season 1, episode 3');
      pressDialogButton('Mark');
      expect(mark).toHaveBeenCalledWith([1, 2, 3]);

      rowMarking(
        third,
        episodes,
        ready({ watchedIds: new Set([1, 3]) }),
        now,
      )?.onMarkThrough();
      expect(alertSpy.mock.lastCall?.[1]).toContain('1 new episode ');

      rowMarking(
        third,
        episodes,
        ready({ watchedIds: new Set([1, 2, 3]) }),
        now,
      )?.onMarkThrough();
      expect(alertSpy.mock.lastCall?.[0]).toBe('Already marked');
    });

    it('shows no dialog for an episode that is not in the list', () => {
      rowMarking(third, [first, second], ready(), now)?.onMarkThrough();

      expect(alertSpy).not.toHaveBeenCalled();
    });
  });
});
