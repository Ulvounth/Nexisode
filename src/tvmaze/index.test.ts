import {
  episodeJson,
  searchResultJson,
  showJson,
  timedEpisodeJson,
} from './fixtures';
import { getShow, getShowEpisodes, searchShows, TvmazeError } from './index';

// The limiter has its own tests, and here it would only delay these once the
// file makes more than 15 calls.
jest.mock('./rateLimiter', () => ({
  createRateLimiter: () => ({ acquire: () => Promise.resolve() }),
}));

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

describe('TVmaze module', () => {
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('searchShows', () => {
    it('returns domain shows, not raw TVmaze data', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse([searchResultJson]));

      await expect(searchShows('example')).resolves.toEqual([
        {
          id: 9001,
          name: 'Example Show',
          status: 'running',
          premiered: '2022-02-18',
          ended: null,
          genres: ['Drama', 'Mystery'],
          summary:
            'An example show about two jobs & one mystery.\n\nSecond paragraph.',
          imageUrl:
            'https://static.tvmaze.com/uploads/images/medium_portrait/1/1.jpg',
          originalPlatform: {
            kind: 'webChannel',
            name: 'Example Stream',
            countryCode: null,
          },
          tvmazeUrl: 'https://www.tvmaze.com/shows/9001/example-show',
        },
      ]);
    });

    it('trims and URL-encodes the query', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse([]));

      await searchShows('  breaking bad & co ');
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        'https://api.tvmaze.com/search/shows?q=breaking%20bad%20%26%20co',
      );
    });

    it('returns an empty list without calling TVmaze for a blank query', async () => {
      await expect(searchShows('   ')).resolves.toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('returns an empty list when nothing matches', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse([]));

      await expect(searchShows('zzzzzz')).resolves.toEqual([]);
    });

    it('skips results that fail validation', async () => {
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      fetchMock.mockResolvedValueOnce(
        jsonResponse([{ score: 1, show: { id: 'oops' } }, searchResultJson]),
      );

      const shows = await searchShows('example');
      expect(shows.map((show) => show.id)).toEqual([9001]);
    });

    it('throws invalid-response when the body is not a list', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'surprise' }));

      await expect(searchShows('example')).rejects.toMatchObject({
        kind: 'invalid-response',
      });
    });

    it('rejects with aborted when the signal is already aborted', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        searchShows('example', { signal: controller.signal }),
      ).rejects.toMatchObject({ kind: 'aborted' });
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('getShow', () => {
    it('returns the domain show', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(showJson));

      const show = await getShow(9001);
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        'https://api.tvmaze.com/shows/9001',
      );
      expect(show).toMatchObject({ id: 9001, name: 'Example Show' });
    });

    it('throws not-found for an unknown show', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(null, 404));

      const error: unknown = await getShow(1).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(TvmazeError);
      expect(error).toMatchObject({ kind: 'not-found' });
    });

    it('throws invalid-response when required fields are missing', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ name: 'No id' }));

      await expect(getShow(1)).rejects.toMatchObject({
        kind: 'invalid-response',
      });
    });
  });

  describe('getShowEpisodes', () => {
    it('returns domain episodes and does not ask for specials', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse([episodeJson, timedEpisodeJson]),
      );

      const episodes = await getShowEpisodes(9001);
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        'https://api.tvmaze.com/shows/9001/episodes',
      );
      expect(episodes).toEqual([
        {
          id: 501,
          season: 1,
          number: 1,
          name: 'Pilot',
          airdate: '2022-02-18',
          airtime: null,
          airstamp: '2022-02-18T12:00:00+00:00',
          runtimeMinutes: 52,
          summary: null,
          imageUrl: null,
        },
        {
          id: 502,
          season: 1,
          number: 2,
          name: 'Second',
          airdate: '2022-02-25',
          airtime: '22:00',
          airstamp: '2022-02-26T03:00:00+00:00',
          runtimeMinutes: 52,
          summary: 'Things escalate.',
          imageUrl:
            'https://static.tvmaze.com/uploads/images/medium_landscape/2/2.jpg',
        },
      ]);
    });

    it('returns an empty list for a show without episodes', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse([]));

      await expect(getShowEpisodes(9001)).resolves.toEqual([]);
    });

    it('skips episodes without a number', async () => {
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      fetchMock.mockResolvedValueOnce(
        jsonResponse([{ ...episodeJson, number: null }, timedEpisodeJson]),
      );

      const episodes = await getShowEpisodes(9001);
      expect(episodes.map((episode) => episode.id)).toEqual([502]);
    });
  });
});
