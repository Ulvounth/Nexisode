import { htmlToText, mapEpisode, mapShow } from './mappers';
import type { RawEpisode, RawShow } from './schemas';

describe('htmlToText', () => {
  it('returns null for missing or empty input', () => {
    expect(htmlToText(null)).toBeNull();
    expect(htmlToText(undefined)).toBeNull();
    expect(htmlToText('')).toBeNull();
    expect(htmlToText('<p> </p>')).toBeNull();
  });

  it('strips tags and keeps text', () => {
    expect(htmlToText('<p>A <b>bold</b> and <i>italic</i> word.</p>')).toBe(
      'A bold and italic word.',
    );
  });

  it('turns paragraphs and line breaks into newlines', () => {
    expect(htmlToText('<p>One.</p><p>Two.<br>Three.</p>')).toBe(
      'One.\n\nTwo.\nThree.',
    );
  });

  it('decodes named and numeric entities', () => {
    expect(
      htmlToText(
        '<p>Tom &amp; Jerry &quot;live&quot; &#39;now&#39; &#x41;</p>',
      ),
    ).toBe('Tom & Jerry "live" \'now\' A');
  });

  it('decodes only once, and keeps encoded tags as text', () => {
    expect(htmlToText('&amp;lt;b&amp;gt; &lt;b&gt;')).toBe('&lt;b&gt; <b>');
  });

  it('leaves unknown and invalid entities unchanged', () => {
    expect(htmlToText('&unknown; &#0; &#99999999;')).toBe(
      '&unknown; &#0; &#99999999;',
    );
  });
});

describe('mapShow', () => {
  const minimal: RawShow = { id: 7, name: 'Example Show' };

  it('fills defaults when optional fields are missing', () => {
    expect(mapShow(minimal)).toEqual({
      id: 7,
      name: 'Example Show',
      status: 'unknown',
      premiered: null,
      ended: null,
      genres: [],
      summary: null,
      imageUrl: null,
      originalPlatform: null,
      tvmazeUrl: 'https://www.tvmaze.com/shows/7',
    });
  });

  it('treats null and empty fields as missing', () => {
    const show = mapShow({
      ...minimal,
      url: '',
      status: null,
      premiered: '',
      ended: null,
      genres: null,
      summary: '',
      image: null,
      network: { name: null },
      webChannel: null,
    });
    expect(show.premiered).toBeNull();
    expect(show.summary).toBeNull();
    expect(show.imageUrl).toBeNull();
    expect(show.originalPlatform).toBeNull();
    expect(show.genres).toEqual([]);
    expect(show.tvmazeUrl).toBe('https://www.tvmaze.com/shows/7');
  });

  it.each([
    ['Running', 'running'],
    ['Ended', 'ended'],
    ['In Development', 'in-development'],
    ['To Be Determined', 'to-be-determined'],
    ['Something New', 'unknown'],
  ])('maps status %s to %s', (status, expected) => {
    expect(mapShow({ ...minimal, status }).status).toBe(expected);
  });

  it('prefers network over webChannel', () => {
    const both = mapShow({
      ...minimal,
      network: { name: 'HBO' },
      webChannel: { name: 'Max' },
    });
    expect(both.originalPlatform).toEqual({
      kind: 'network',
      name: 'HBO',
      countryCode: null,
    });

    const webOnly = mapShow({ ...minimal, webChannel: { name: 'Apple TV' } });
    expect(webOnly.originalPlatform).toEqual({
      kind: 'webChannel',
      name: 'Apple TV',
      countryCode: null,
    });
  });

  it('keeps the country code of the platform, and treats a missing or empty one as null', () => {
    const withCode = (code: string | null | undefined) =>
      mapShow({
        ...minimal,
        webChannel: { name: 'FOD', country: { code } },
      }).originalPlatform;

    expect(withCode('JP')).toEqual({
      kind: 'webChannel',
      name: 'FOD',
      countryCode: 'JP',
    });
    expect(withCode('')?.countryCode).toBeNull();
    expect(withCode(null)?.countryCode).toBeNull();
    expect(
      mapShow({ ...minimal, webChannel: { name: 'Netflix', country: null } })
        .originalPlatform?.countryCode,
    ).toBeNull();
    expect(
      mapShow({
        ...minimal,
        network: { name: 'TV Tokyo', country: { code: 'JP' } },
      }).originalPlatform,
    ).toEqual({ kind: 'network', name: 'TV Tokyo', countryCode: 'JP' });
  });

  it('upgrades http image URLs to https', () => {
    const show = mapShow({
      ...minimal,
      image: { medium: 'http://static.tvmaze.com/poster.jpg' },
    });
    expect(show.imageUrl).toBe('https://static.tvmaze.com/poster.jpg');
  });

  it('converts the summary to plain text', () => {
    expect(
      mapShow({ ...minimal, summary: '<p>Hello &amp; welcome.</p>' }).summary,
    ).toBe('Hello & welcome.');
  });
});

describe('mapEpisode', () => {
  const base: RawEpisode = { id: 1, name: 'Pilot', season: 1, number: 1 };

  it('fills defaults when optional fields are missing', () => {
    expect(mapEpisode(base)).toEqual({
      id: 1,
      name: 'Pilot',
      season: 1,
      number: 1,
      airdate: null,
      airtime: null,
      airstamp: null,
      runtimeMinutes: null,
      summary: null,
      imageUrl: null,
    });
  });

  it('turns an empty airtime into null but keeps the airstamp', () => {
    const episode = mapEpisode({
      ...base,
      airdate: '2022-02-18',
      airtime: '',
      airstamp: '2022-02-18T12:00:00+00:00',
    });
    expect(episode.airdate).toBe('2022-02-18');
    expect(episode.airtime).toBeNull();
    expect(episode.airstamp).toBe('2022-02-18T12:00:00+00:00');
  });

  it('maps runtime, summary and image', () => {
    const episode = mapEpisode({
      ...base,
      airtime: '22:00',
      runtime: 60,
      summary: '<p>Trapped.</p>',
      image: { medium: 'http://static.tvmaze.com/ep.jpg' },
    });
    expect(episode.airtime).toBe('22:00');
    expect(episode.runtimeMinutes).toBe(60);
    expect(episode.summary).toBe('Trapped.');
    expect(episode.imageUrl).toBe('https://static.tvmaze.com/ep.jpg');
  });
});
