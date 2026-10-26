import { z } from 'zod';

import { TvmazeError } from './errors';

// Schemas describe only the fields we use. Zod drops all other keys.
// Only the fields a record cannot work without are required; everything else
// may be missing or null, as observed in real TVmaze responses.

const rawImageSchema = z.object({
  medium: z.string().nullish(),
});

const rawPlatformSchema = z.object({
  name: z.string().nullish(),
  country: z.object({ code: z.string().nullish() }).nullish(),
});

export const rawShowSchema = z.object({
  id: z.number(),
  name: z.string(),
  url: z.string().nullish(),
  status: z.string().nullish(),
  premiered: z.string().nullish(),
  ended: z.string().nullish(),
  genres: z.array(z.string()).nullish(),
  summary: z.string().nullish(),
  image: rawImageSchema.nullish(),
  network: rawPlatformSchema.nullish(),
  webChannel: rawPlatformSchema.nullish(),
});

export const rawSearchResultSchema = z.object({
  show: rawShowSchema,
});

export const rawEpisodeSchema = z.object({
  id: z.number(),
  name: z.string(),
  season: z.number(),
  // Null only for specials, which we do not request.
  number: z.number(),
  airdate: z.string().nullish(),
  airtime: z.string().nullish(),
  airstamp: z.string().nullish(),
  runtime: z.number().nullish(),
  summary: z.string().nullish(),
  image: rawImageSchema.nullish(),
});

export type RawShow = z.infer<typeof rawShowSchema>;
export type RawEpisode = z.infer<typeof rawEpisodeSchema>;

/**
 * Validates a list response. The response must be an array; items that fail
 * validation are skipped so one malformed record does not break the whole list.
 */
export function parseList<T>(data: unknown, schema: z.ZodType<T>): T[] {
  if (!Array.isArray(data)) {
    throw new TvmazeError('invalid-response', 'Expected a list from TVmaze');
  }
  const items: unknown[] = data;
  const valid: T[] = [];
  for (const item of items) {
    const result = schema.safeParse(item);
    if (result.success) {
      valid.push(result.data);
    }
  }
  if (valid.length < items.length) {
    console.warn(
      `TVmaze: skipped ${items.length - valid.length} invalid item(s)`,
    );
  }
  return valid;
}
