import type { Episode } from '@/domain/episode';
import type { OriginalPlatform, Show, ShowStatus } from '@/domain/show';

import type { RawEpisode, RawShow } from './schemas';

function nonEmpty(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

// Cleartext http is blocked by default on Android, so image URLs are upgraded.
function toHttps(url: string | null | undefined): string | null {
  return nonEmpty(url)?.replace(/^http:\/\//i, 'https://') ?? null;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

// Decodes in a single pass, so "&amp;lt;" becomes "&lt;" and not "<".
function decodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match: string, entity: string) => {
      if (entity.startsWith('#')) {
        const isHex = entity[1]?.toLowerCase() === 'x';
        const codePoint = isHex
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
        return codePoint > 0 && codePoint <= 0x10ffff
          ? String.fromCodePoint(codePoint)
          : match;
      }
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    },
  );
}

/** TVmaze summaries are HTML (<p>, <b>, <i>). React Native <Text> shows plain text. */
export function htmlToText(html: string | null | undefined): string | null {
  if (!html) {
    return null;
  }
  const withoutTags = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]*>/g, '');
  return nonEmpty(decodeEntities(withoutTags).replace(/\n{3,}/g, '\n\n'));
}

function mapStatus(status: string | null | undefined): ShowStatus {
  switch (status?.trim().toLowerCase()) {
    case 'running':
      return 'running';
    case 'ended':
      return 'ended';
    case 'in development':
      return 'in-development';
    case 'to be determined':
      return 'to-be-determined';
    default:
      return 'unknown';
  }
}

function mapOriginalPlatform(raw: RawShow): OriginalPlatform | null {
  const network = nonEmpty(raw.network?.name);
  if (network) {
    return {
      kind: 'network',
      name: network,
      countryCode: nonEmpty(raw.network?.country?.code),
    };
  }
  const webChannel = nonEmpty(raw.webChannel?.name);
  if (webChannel) {
    return {
      kind: 'webChannel',
      name: webChannel,
      countryCode: nonEmpty(raw.webChannel?.country?.code),
    };
  }
  return null;
}

export function mapShow(raw: RawShow): Show {
  return {
    id: raw.id,
    name: raw.name,
    status: mapStatus(raw.status),
    premiered: nonEmpty(raw.premiered),
    ended: nonEmpty(raw.ended),
    genres: raw.genres ?? [],
    summary: htmlToText(raw.summary),
    imageUrl: toHttps(raw.image?.medium),
    originalPlatform: mapOriginalPlatform(raw),
    tvmazeUrl: nonEmpty(raw.url) ?? `https://www.tvmaze.com/shows/${raw.id}`,
  };
}

export function mapEpisode(raw: RawEpisode): Episode {
  return {
    id: raw.id,
    season: raw.season,
    number: raw.number,
    name: raw.name,
    airdate: nonEmpty(raw.airdate),
    airtime: nonEmpty(raw.airtime),
    airstamp: nonEmpty(raw.airstamp),
    runtimeMinutes: raw.runtime ?? null,
    summary: htmlToText(raw.summary),
    imageUrl: toHttps(raw.image?.medium),
  };
}
