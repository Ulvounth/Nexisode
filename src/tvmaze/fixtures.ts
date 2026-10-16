// Invented data in the shape of real TVmaze responses, including fields the app
// does not use (they must be dropped). Used by tests only.

export const showJson = {
  id: 9001,
  url: 'https://www.tvmaze.com/shows/9001/example-show',
  name: 'Example Show',
  type: 'Scripted',
  language: 'English',
  genres: ['Drama', 'Mystery'],
  status: 'Running',
  runtime: null,
  averageRuntime: 49,
  premiered: '2022-02-18',
  ended: null,
  officialSite: 'https://example.com/show',
  schedule: { time: '', days: ['Friday'] },
  rating: { average: 7.7 },
  weight: 100,
  network: null,
  webChannel: {
    id: 310,
    name: 'Example Stream',
    country: null,
    officialSite: 'https://example.com/',
  },
  dvdCountry: null,
  externals: { tvrage: null, thetvdb: 1, imdb: 'tt0000000' },
  image: {
    medium: 'http://static.tvmaze.com/uploads/images/medium_portrait/1/1.jpg',
    original:
      'http://static.tvmaze.com/uploads/images/original_untouched/1/1.jpg',
  },
  summary:
    '<p>An <b>example</b> show about two jobs &amp; one mystery.</p><p>Second paragraph.</p>',
  updated: 1790712623,
  _links: { self: { href: 'https://api.tvmaze.com/shows/9001' } },
};

export const searchResultJson = { score: 0.89, show: showJson };

export const episodeJson = {
  id: 501,
  url: 'https://www.tvmaze.com/episodes/501/example-show-1x01-pilot',
  name: 'Pilot',
  season: 1,
  number: 1,
  type: 'regular',
  airdate: '2022-02-18',
  airtime: '',
  airstamp: '2022-02-18T12:00:00+00:00',
  runtime: 52,
  rating: { average: 8.1 },
  image: null,
  summary: null,
  _links: { self: { href: 'https://api.tvmaze.com/episodes/501' } },
};

export const timedEpisodeJson = {
  ...episodeJson,
  id: 502,
  name: 'Second',
  number: 2,
  airdate: '2022-02-25',
  airtime: '22:00',
  airstamp: '2022-02-26T03:00:00+00:00',
  image: {
    medium: 'http://static.tvmaze.com/uploads/images/medium_landscape/2/2.jpg',
    original:
      'http://static.tvmaze.com/uploads/images/original_untouched/2/2.jpg',
  },
  summary: '<p>Things escalate.</p>',
};
