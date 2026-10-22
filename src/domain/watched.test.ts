import { dayEpisode, localTime, makeEpisode, timedEpisode } from './fixtures';
import {
  applyWatchedChange,
  episodeIdsThrough,
  isPublishedEpisode,
  nextToWatch,
} from './watched';

// These tests build their times on the device's clock (`localTime`), so they give
// the same answer in every time zone. What counts as published in each zone is
// tested in `airing.test.ts` and `timeZones.*`.

const now = localTime('2026-10-22', '12:00');

/** Three episodes that are out, then one tomorrow and one with no date. */
function sampleEpisodes() {
  return [
    dayEpisode(1, '2026-10-01'),
    dayEpisode(2, '2026-10-08'),
    timedEpisode(3, '2026-10-15', '20:00'),
    dayEpisode(4, '2026-10-23'),
    makeEpisode(5),
  ];
}

describe('nextToWatch', () => {
  it('is the first published episode when nothing is watched', () => {
    expect(nextToWatch(sampleEpisodes(), new Set(), now)?.id).toBe(1);
  });

  it('skips the episodes that are watched', () => {
    expect(nextToWatch(sampleEpisodes(), new Set([1]), now)?.id).toBe(2);
    expect(nextToWatch(sampleEpisodes(), new Set([1, 2]), now)?.id).toBe(3);
  });

  it('is the first unwatched episode when one was skipped', () => {
    expect(nextToWatch(sampleEpisodes(), new Set([1, 3]), now)?.id).toBe(2);
  });

  it('goes back when an earlier episode is unwatched', () => {
    expect(nextToWatch(sampleEpisodes(), new Set([1, 2, 3]), now)).toBeNull();
    expect(nextToWatch(sampleEpisodes(), new Set([2, 3]), now)?.id).toBe(1);
  });

  it('is null when every published episode is watched', () => {
    expect(nextToWatch(sampleEpisodes(), new Set([1, 2, 3]), now)).toBeNull();
  });

  it('never points at an episode that is not out or has no date', () => {
    const notOut = [dayEpisode(1, '2026-10-23'), makeEpisode(2)];

    expect(nextToWatch(notOut, new Set(), now)).toBeNull();
  });

  it('passes over an episode with no date in the middle of the list', () => {
    const episodes = [
      dayEpisode(1, '2026-10-01'),
      makeEpisode(2),
      dayEpisode(3, '2026-10-15'),
    ];

    expect(nextToWatch(episodes, new Set([1]), now)?.id).toBe(3);
  });

  it('follows the order of the list, not the airing times', () => {
    const episodes = [dayEpisode(1, '2026-10-15'), dayEpisode(2, '2026-10-01')];

    expect(nextToWatch(episodes, new Set(), now)?.id).toBe(1);
    expect(nextToWatch(episodes, new Set([1]), now)?.id).toBe(2);
  });

  it('counts an episode as out from its moment on, and not before', () => {
    const episodes = [timedEpisode(1, '2026-10-22', '12:00')];

    expect(
      nextToWatch(episodes, new Set(), localTime('2026-10-22', '11:59')),
    ).toBeNull();
    expect(nextToWatch(episodes, new Set(), now)?.id).toBe(1);
  });

  it('counts an episode with only a day as out from the start of that day', () => {
    const episodes = [dayEpisode(1, '2026-10-22')];

    expect(
      nextToWatch(episodes, new Set(), localTime('2026-10-21', '23:59')),
    ).toBeNull();
    expect(
      nextToWatch(episodes, new Set(), localTime('2026-10-22', '00:00'))?.id,
    ).toBe(1);
  });

  it('ignores watched IDs that are not among the episodes', () => {
    expect(nextToWatch(sampleEpisodes(), new Set([99, 1]), now)?.id).toBe(2);
  });

  it('is null for a show with no episodes', () => {
    expect(nextToWatch([], new Set(), now)).toBeNull();
  });

  it('does not change what it is given', () => {
    const episodes = sampleEpisodes();
    const watched = new Set([1]);

    nextToWatch(episodes, watched, now);

    expect(episodes.map((episode) => episode.id)).toEqual([1, 2, 3, 4, 5]);
    expect([...watched]).toEqual([1]);
  });

  it('throws for an Invalid Date, also with no episodes', () => {
    expect(() => nextToWatch([], new Set(), new Date(NaN))).toThrow(RangeError);
    expect(() =>
      nextToWatch(sampleEpisodes(), new Set(), new Date(NaN)),
    ).toThrow(RangeError);
  });
});

describe('episodeIdsThrough', () => {
  it('gives the published episodes from the start up to and including the one chosen', () => {
    expect(episodeIdsThrough(sampleEpisodes(), 2, now)).toEqual([1, 2]);
    expect(episodeIdsThrough(sampleEpisodes(), 3, now)).toEqual([1, 2, 3]);
  });

  it('gives just the first episode when the first is chosen', () => {
    expect(episodeIdsThrough(sampleEpisodes(), 1, now)).toEqual([1]);
  });

  it('stops at the chosen episode even when later ones are out', () => {
    expect(episodeIdsThrough(sampleEpisodes(), 1, now)).not.toContain(3);
  });

  it('leaves out episodes that are not out or have no date', () => {
    const episodes = [
      dayEpisode(1, '2026-10-01'),
      makeEpisode(2),
      dayEpisode(3, '2026-10-23'),
      dayEpisode(4, '2026-10-15'),
    ];

    expect(episodeIdsThrough(episodes, 4, now)).toEqual([1, 4]);
  });

  it('gives nothing when the chosen episode is not out or has no date', () => {
    expect(episodeIdsThrough(sampleEpisodes(), 4, now)).toEqual([]);
    expect(episodeIdsThrough(sampleEpisodes(), 5, now)).toEqual([]);
  });

  it('gives nothing when the chosen episode is not in the list', () => {
    expect(episodeIdsThrough(sampleEpisodes(), 99, now)).toEqual([]);
    expect(episodeIdsThrough([], 1, now)).toEqual([]);
  });

  it('counts an episode as out from its moment on, and not before', () => {
    const episodes = [
      dayEpisode(1, '2026-10-01'),
      timedEpisode(2, '2026-10-22', '12:00'),
    ];

    expect(
      episodeIdsThrough(episodes, 2, localTime('2026-10-22', '11:59')),
    ).toEqual([]);
    expect(episodeIdsThrough(episodes, 2, now)).toEqual([1, 2]);
  });

  it('does not change what it is given', () => {
    const episodes = sampleEpisodes();

    episodeIdsThrough(episodes, 3, now);

    expect(episodes.map((episode) => episode.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('throws for an Invalid Date, also with no episodes', () => {
    expect(() => episodeIdsThrough([], 1, new Date(NaN))).toThrow(RangeError);
    expect(() => episodeIdsThrough(sampleEpisodes(), 1, new Date(NaN))).toThrow(
      RangeError,
    );
  });
});

describe('applyWatchedChange', () => {
  it('adds the marked episodes, keeping the list ascending', () => {
    expect(applyWatchedChange([1, 5, 9], [7, 3], true)).toEqual([
      1, 3, 5, 7, 9,
    ]);
  });

  it('does not repeat an episode that is marked again', () => {
    expect(applyWatchedChange([1, 5, 9], [5, 9, 12], true)).toEqual([
      1, 5, 9, 12,
    ]);
    expect(applyWatchedChange([1, 5], [5, 5], true)).toEqual([1, 5]);
  });

  it('starts a list from nothing', () => {
    expect(applyWatchedChange([], [4, 2], true)).toEqual([2, 4]);
  });

  it('leaves the list as it was when nothing is marked', () => {
    expect(applyWatchedChange([1, 5], [], true)).toEqual([1, 5]);
  });

  it('takes out the unmarked episodes', () => {
    expect(applyWatchedChange([1, 3, 5, 7], [3, 7], false)).toEqual([1, 5]);
  });

  it('ignores an unmarked episode that is not in the list', () => {
    expect(applyWatchedChange([1, 5], [3], false)).toEqual([1, 5]);
    expect(applyWatchedChange([], [3], false)).toEqual([]);
  });

  it('gives a new list and does not change the one it is given', () => {
    const ids = [1, 5];
    const marked = applyWatchedChange(ids, [3], true);
    const unmarked = applyWatchedChange(ids, [], false);

    expect(ids).toEqual([1, 5]);
    expect(marked).not.toBe(ids);
    expect(unmarked).not.toBe(ids);
  });

  it('copes with a list of several thousand episodes', () => {
    const ids = Array.from({ length: 9500 }, (_, i) => i + 1);

    expect(applyWatchedChange([], ids, true)).toEqual(ids);
    expect(applyWatchedChange(ids, ids, false)).toEqual([]);
  });
});

describe('isPublishedEpisode', () => {
  it('is true for an episode that is out', () => {
    expect(isPublishedEpisode(dayEpisode(1, '2026-10-01'), now)).toBe(true);
    expect(
      isPublishedEpisode(timedEpisode(1, '2026-10-22', '12:00'), now),
    ).toBe(true);
  });

  it('is false for an episode that is not out yet', () => {
    expect(isPublishedEpisode(dayEpisode(1, '2026-10-23'), now)).toBe(false);
    expect(
      isPublishedEpisode(timedEpisode(1, '2026-10-22', '12:01'), now),
    ).toBe(false);
  });

  it('is false for an episode with no date', () => {
    expect(isPublishedEpisode(makeEpisode(1), now)).toBe(false);
  });

  it('throws for an Invalid Date, also for an episode with no date', () => {
    expect(() => isPublishedEpisode(makeEpisode(1), new Date(NaN))).toThrow(
      RangeError,
    );
    expect(() =>
      isPublishedEpisode(dayEpisode(1, '2026-10-01'), new Date(NaN)),
    ).toThrow(RangeError);
  });
});
