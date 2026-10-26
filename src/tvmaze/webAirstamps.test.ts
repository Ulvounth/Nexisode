/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "Europe/Oslo"}
 */
import { airingDay, airingOf, isPublished } from '@/domain/airing';
import type { Episode } from '@/domain/episode';
import {
  dayEpisode,
  localTime,
  makeEpisode,
  makeShow,
} from '@/domain/fixtures';
import type { Show } from '@/domain/show';

import { correctWebAirstamps } from './webAirstamps';

// The times in these tests are UTC instants, so they give the same answer in
// every time zone. Only the last `describe` reads the day on a clock, and it runs
// in Oslo, as the user does.

function webShowIn(countryCode: string | null): Show {
  return {
    ...makeShow(1),
    originalPlatform: { kind: 'webChannel', name: 'Stream', countryCode },
  };
}
const webShow = webShowIn('NO');
const networkShow: Show = {
  ...makeShow(2),
  originalPlatform: { kind: 'network', name: 'NBC', countryCode: 'US' },
};

// As TVmaze gave "Spillet" (TV 2 Play) on 2026-10-22: it comes out at 03:00 on
// Friday the 23rd, which is 01:00 UTC (summer time), but the airstamp is a day
// later.
function spilletEpisode(overrides: Partial<Episode> = {}): Episode {
  return makeEpisode(1, {
    name: 'Hvem spiser hvem først? – del 1',
    airdate: '2026-10-23',
    airtime: '03:00',
    airstamp: '2026-10-24T01:00:00+00:00',
    ...overrides,
  });
}

function airstampOf(episodes: Episode[]): string | null | undefined {
  return episodes[0]?.airstamp;
}

describe('correctWebAirstamps', () => {
  it('moves the airstamp a day back for a streaming episode TVmaze has put a day late', () => {
    const result = correctWebAirstamps(webShow, [spilletEpisode()]);

    expect(airstampOf(result)).toBe('2026-10-23T01:00:00.000Z');
  });

  it('gives an episode that comes out at the time TVmaze has on the airdate', () => {
    const [episode] = correctWebAirstamps(webShow, [spilletEpisode()]);

    const airing = episode ? airingOf(episode) : null;
    expect(airing).toEqual({
      kind: 'time',
      at: new Date('2026-10-23T01:00:00Z'),
    });
    if (airing) {
      expect(isPublished(airing, new Date('2026-10-23T00:59:59Z'))).toBe(false);
      expect(isPublished(airing, new Date('2026-10-23T01:00:00Z'))).toBe(true);
    }
  });

  it('keeps the other fields, and the airdate in particular', () => {
    const original = spilletEpisode();

    const [episode] = correctWebAirstamps(webShow, [original]);

    expect(episode).toEqual({
      ...original,
      airstamp: '2026-10-23T01:00:00.000Z',
    });
  });

  it('does the same for "Norges dummeste", on a Wednesday', () => {
    const result = correctWebAirstamps(webShow, [
      makeEpisode(1, {
        airdate: '2026-10-21',
        airtime: '03:00',
        airstamp: '2026-10-22T01:00:00+00:00',
      }),
    ]);

    expect(airstampOf(result)).toBe('2026-10-21T01:00:00.000Z');
  });

  it('does the same in winter time', () => {
    // 03:00 in Oslo after the clocks have changed is 02:00 UTC.
    const result = correctWebAirstamps(webShow, [
      spilletEpisode({
        airdate: '2026-10-30',
        airstamp: '2026-10-31T02:00:00+00:00',
      }),
    ]);

    expect(airstampOf(result)).toBe('2026-10-30T02:00:00.000Z');
  });

  it('does the same in a zone east of Oslo', () => {
    // Finland, UTC+3 in summer: 00:01 on 2026-10-22 is 21:01 UTC on the 21st.
    const result = correctWebAirstamps(webShow, [
      makeEpisode(1, {
        airdate: '2026-10-22',
        airtime: '00:01',
        airstamp: '2026-10-22T21:01:00+00:00',
      }),
    ]);

    expect(airstampOf(result)).toBe('2026-10-21T21:01:00.000Z');
  });

  describe('in the zones from UTC+12 and east', () => {
    // A day late, these land between UTC-12 and UTC-10, which is also a real zone.
    it('moves a show in New Zealand in summer time (UTC+13)', () => {
      // Friday 2026-10-23 at 01:00 NZDT is 12:00 UTC on the 22nd; TVmaze has
      // Saturday at 01:00, 12:00 UTC on the 23rd.
      const result = correctWebAirstamps(webShowIn('NZ'), [
        makeEpisode(1, {
          airdate: '2026-10-23',
          airtime: '01:00',
          airstamp: '2026-10-23T12:00:00+00:00',
        }),
      ]);

      expect(airstampOf(result)).toBe('2026-10-22T12:00:00.000Z');
    });

    it('moves a show in New Zealand in winter time (UTC+12)', () => {
      // Friday 2026-08-14 at 01:00 NZST is 13:00 UTC on the 13th.
      const result = correctWebAirstamps(webShowIn('NZ'), [
        makeEpisode(1, {
          airdate: '2026-08-14',
          airtime: '01:00',
          airstamp: '2026-08-14T13:00:00+00:00',
        }),
      ]);

      expect(airstampOf(result)).toBe('2026-08-13T13:00:00.000Z');
    });

    it('moves a show in the easternmost zone (UTC+14)', () => {
      const result = correctWebAirstamps(webShowIn('KI'), [
        makeEpisode(1, {
          airdate: '2026-10-23',
          airtime: '00:00',
          airstamp: '2026-10-23T10:00:00+00:00',
        }),
      ]);

      expect(airstampOf(result)).toBe('2026-10-22T10:00:00.000Z');
    });
  });

  it('leaves a network show alone: for a network the time after midnight is on the next day', () => {
    // Late Night with Seth Meyers, in the schedule of Monday 2026-10-19, starts
    // at 00:35 on Tuesday on the US east coast (04:35 UTC).
    const episodes = [
      makeEpisode(1, {
        airdate: '2026-10-19',
        airtime: '00:35',
        airstamp: '2026-10-20T04:35:00+00:00',
      }),
    ];

    expect(correctWebAirstamps(networkShow, episodes)).toBe(episodes);
  });

  it('leaves a show that has a network alone, also when it has a streaming service', () => {
    // `originalPlatform` is the network when TVmaze has both, so the show is a
    // network show here.
    const episodes = [spilletEpisode()];
    const both: Show = {
      ...makeShow(3),
      originalPlatform: { kind: 'network', name: 'TV 2', countryCode: 'NO' },
    };

    expect(correctWebAirstamps(both, episodes)).toBe(episodes);
  });

  describe('a streaming platform in Japan', () => {
    // "Magical Explorer" on AbemaTV, as TVmaze gives it: Tokyo MX has it at
    // "Saturday 24:00", which is 00:00 on Sunday 2026-11-01 in Japan (15:00 UTC on
    // the 31st). The airstamp is right, and so is the airdate as the schedule day.
    const magicalExplorer = makeEpisode(1, {
      airdate: '2026-10-31',
      airtime: '00:00',
      airstamp: '2026-10-31T15:00:00+00:00',
    });

    it('is left alone, since the airstamp is right', () => {
      const episodes = [magicalExplorer];

      expect(correctWebAirstamps(webShowIn('JP'), episodes)).toBe(episodes);
    });

    it.each(['NO', 'KR', 'US', null])(
      'is moved for the same episode on a platform with the country %s',
      (countryCode) => {
        const result = correctWebAirstamps(webShowIn(countryCode), [
          magicalExplorer,
        ]);

        expect(airstampOf(result)).toBe('2026-10-30T15:00:00.000Z');
      },
    );
  });

  it('leaves a show with no known platform alone', () => {
    const episodes = [spilletEpisode()];

    expect(correctWebAirstamps(makeShow(3), episodes)).toBe(episodes);
  });

  it('leaves a streaming episode alone when the airstamp fits a time zone', () => {
    const episodes = [
      // NRK TV in summer time: 05:00 in Oslo is 03:00 UTC, the same day.
      makeEpisode(1, {
        airdate: '2026-10-19',
        airtime: '05:00',
        airstamp: '2026-10-19T03:00:00+00:00',
      }),
      // An evening on the US east coast: 21:00 is 01:00 UTC the next day, which
      // is a real offset (UTC-4), not a day late.
      makeEpisode(2, {
        airdate: '2026-10-19',
        airtime: '21:00',
        airstamp: '2026-10-20T01:00:00+00:00',
      }),
      // The US west coast: 21:00 is 04:00 UTC the next day (UTC-7).
      makeEpisode(3, {
        airdate: '2026-10-19',
        airtime: '21:00',
        airstamp: '2026-10-20T04:00:00+00:00',
      }),
      // New Zealand, as TVmaze gives it when it is right: Friday 01:00 NZDT.
      makeEpisode(4, {
        airdate: '2026-10-23',
        airtime: '01:00',
        airstamp: '2026-10-22T12:00:00+00:00',
      }),
    ];

    expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
  });

  it('leaves an episode with no time of day alone', () => {
    const episodes = [
      dayEpisode(1, '2026-10-23'),
      makeEpisode(2, { airdate: '2026-10-23' }),
      makeEpisode(3),
    ];

    expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
  });

  it('leaves an episode whose date or time cannot be read alone', () => {
    const episodes = [
      spilletEpisode({ airdate: null }),
      spilletEpisode({ airdate: '2026-02-30' }),
      spilletEpisode({ airtime: 'late' }),
      spilletEpisode({ airtime: '25:00' }),
      spilletEpisode({ airstamp: 'tomorrow' }),
      spilletEpisode({ airstamp: '2026-10-24T01:00:00' }),
    ];

    expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
  });

  it('leaves an airstamp alone that is still off after a day', () => {
    // Three days late is not the move TVmaze makes; moving it a day back would
    // not make it fit a time zone, so nothing is known about what is right.
    const episodes = [
      spilletEpisode({ airstamp: '2026-10-26T01:00:00+00:00' }),
    ];

    expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
  });

  describe('at the edges of the time zones', () => {
    // 00:00 on 2026-10-23 and an airstamp 'hh:mm' UTC on the same day, so the
    // wall clock is that many hours behind the airstamp.
    function atUtc(time: string): Episode[] {
      return [
        makeEpisode(1, {
          airdate: '2026-10-23',
          airtime: '00:00',
          airstamp: `2026-10-23T${time}:00+00:00`,
        }),
      ];
    }

    it('keeps UTC-9, the westernmost zone a streaming service uses', () => {
      const episodes = atUtc('09:00');

      expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
    });

    it('moves UTC-10, which is read as UTC+14 a day late', () => {
      const result = correctWebAirstamps(webShow, atUtc('10:00'));

      expect(airstampOf(result)).toBe('2026-10-22T10:00:00.000Z');
    });

    it('leaves an offset between those alone, since a day earlier is east of UTC+14', () => {
      const episodes = atUtc('09:30');

      expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
    });

    it('moves an airstamp that a day back makes UTC-12', () => {
      // Wall clock 00:00 on the 23rd, airstamp 12:00 UTC on the 24th: 36 hours.
      const result = correctWebAirstamps(webShow, [
        makeEpisode(1, {
          airdate: '2026-10-23',
          airtime: '00:00',
          airstamp: '2026-10-24T12:00:00+00:00',
        }),
      ]);

      expect(airstampOf(result)).toBe('2026-10-23T12:00:00.000Z');
    });

    it('leaves an airstamp alone that is a minute beyond that', () => {
      const episodes = [
        makeEpisode(1, {
          airdate: '2026-10-23',
          airtime: '00:00',
          airstamp: '2026-10-24T12:01:00+00:00',
        }),
      ];

      expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
    });
  });

  it('changes only the episodes that are a day late, and not the input', () => {
    const fine = makeEpisode(1, {
      airdate: '2026-10-16',
      airtime: '20:00',
      airstamp: '2026-10-16T18:00:00+00:00',
    });
    const late = spilletEpisode({ id: 2 });
    const episodes = [fine, late];

    const result = correctWebAirstamps(webShow, episodes);

    expect(result).not.toBe(episodes);
    expect(result[0]).toBe(fine);
    expect(result[1]).toEqual({
      ...late,
      airstamp: '2026-10-23T01:00:00.000Z',
    });
    expect(episodes).toEqual([fine, spilletEpisode({ id: 2 })]);
  });

  it('gives the same array back when there are no episodes', () => {
    const episodes: Episode[] = [];

    expect(correctWebAirstamps(webShow, episodes)).toBe(episodes);
  });

  it('does not move an airstamp a second day when it is given its own result', () => {
    const once = correctWebAirstamps(webShow, [spilletEpisode()]);

    expect(correctWebAirstamps(webShow, once)).toBe(once);
  });

  describe('on the clock of Oslo', () => {
    it('puts "Spillet" on Friday, and out at 03:00 that day', () => {
      const [episode] = correctWebAirstamps(webShow, [spilletEpisode()]);

      const airing = episode ? airingOf(episode) : null;
      expect(airing && airingDay(airing)).toBe('2026-10-23');
      if (airing) {
        expect(isPublished(airing, localTime('2026-10-23', '02:59'))).toBe(
          false,
        );
        expect(isPublished(airing, localTime('2026-10-23', '03:00'))).toBe(
          true,
        );
      }
    });

    it('would have put it on Saturday as TVmaze gives it', () => {
      const airing = airingOf(spilletEpisode());

      expect(airing && airingDay(airing)).toBe('2026-10-24');
    });
  });
});
