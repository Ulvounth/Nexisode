import type { Overview, OverviewRow } from '@/domain/overview';
import { makeEpisode, makeShow } from '@/domain/fixtures';
import { setDeviceLocales } from '@/i18n';

import { overviewSections } from './overviewSections';

function row(showId: number, day: string): OverviewRow {
  const episode = makeEpisode(showId);
  return {
    show: makeShow(showId),
    day,
    episodes: [episode],
    airing: { kind: 'day', day },
  };
}

describe('overviewSections', () => {
  beforeEach(() => setDeviceLocales(['nb-NO']));

  it('titles the sections in English when the phone is in English', () => {
    setDeviceLocales(['en-GB']);
    const overview: Overview = {
      today: [row(1, '2026-10-20')],
      upcoming: [row(2, '2026-10-21')],
      recent: [row(3, '2026-10-19')],
    };
    expect(overviewSections(overview).map((s) => s.title)).toEqual([
      'Today',
      'Next 7 days',
      'Recently released',
    ]);
  });

  it('gives the sections in the order today, next 7 days, recently published', () => {
    const overview: Overview = {
      today: [row(1, '2026-10-20')],
      upcoming: [row(2, '2026-10-21')],
      recent: [row(3, '2026-10-19')],
    };
    expect(overviewSections(overview)).toEqual([
      { title: 'I dag', data: overview.today },
      { title: 'Neste 7 dager', data: overview.upcoming },
      { title: 'Nylig publisert', data: overview.recent },
    ]);
  });

  it('leaves out sections with no rows', () => {
    const overview: Overview = {
      today: [],
      upcoming: [row(2, '2026-10-21')],
      recent: [],
    };
    expect(overviewSections(overview).map((s) => s.title)).toEqual([
      'Neste 7 dager',
    ]);
  });

  it('gives no sections when there is nothing in the overview', () => {
    expect(overviewSections({ today: [], upcoming: [], recent: [] })).toEqual(
      [],
    );
  });
});
