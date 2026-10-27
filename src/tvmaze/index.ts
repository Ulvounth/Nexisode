// The only file the rest of the app imports from the TVmaze module (D-004).
// It returns the app's own domain types, never raw TVmaze responses.

import type { Episode } from '@/domain/episode';
import type { Show } from '@/domain/show';

import { getJson, type RequestOptions } from './client';
import { TvmazeError } from './errors';
import { mapEpisode, mapShow } from './mappers';
import {
  parseList,
  rawEpisodeSchema,
  rawSearchResultSchema,
  rawShowSchema,
} from './schemas';

export { TvmazeError, type TvmazeErrorKind } from './errors';
export type { RequestOptions } from './client';
export { correctWebAirstamps } from './webAirstamps';

/** TVmaze's own site, for the credit its license requires (D-003). */
export const TVMAZE_SITE_URL = 'https://www.tvmaze.com/';

/** Shows matching the query, most relevant first. No match gives an empty list. */
export async function searchShows(
  query: string,
  options?: RequestOptions,
): Promise<Show[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }
  const data = await getJson(
    `/search/shows?q=${encodeURIComponent(trimmed)}`,
    options,
  );
  return parseList(data, rawSearchResultSchema).map((result) =>
    mapShow(result.show),
  );
}

export async function getShow(
  id: number,
  options?: RequestOptions,
): Promise<Show> {
  const data = await getJson(`/shows/${id}`, options);
  const parsed = rawShowSchema.safeParse(data);
  if (!parsed.success) {
    throw new TvmazeError(
      'invalid-response',
      'Unexpected show data from TVmaze',
    );
  }
  return mapShow(parsed.data);
}

/** Regular episodes in airing order. Specials are not included. */
export async function getShowEpisodes(
  showId: number,
  options?: RequestOptions,
): Promise<Episode[]> {
  const data = await getJson(`/shows/${showId}/episodes`, options);
  return parseList(data, rawEpisodeSchema).map(mapEpisode);
}
