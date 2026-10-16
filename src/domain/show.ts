export type ShowStatus =
  'running' | 'ended' | 'in-development' | 'to-be-determined' | 'unknown';

export interface OriginalPlatform {
  kind: 'network' | 'webChannel';
  name: string;
}

export interface Show {
  /** TVmaze show ID. */
  id: number;
  name: string;
  status: ShowStatus;
  /** 'YYYY-MM-DD' */
  premiered: string | null;
  /** 'YYYY-MM-DD' */
  ended: string | null;
  genres: string[];
  /** Plain text. */
  summary: string | null;
  /** Medium-sized poster, always https. */
  imageUrl: string | null;
  /** Where the show was originally published, not where it streams in Norway. */
  originalPlatform: OriginalPlatform | null;
  /** Link back to TVmaze, needed for the attribution. */
  tvmazeUrl: string;
}
