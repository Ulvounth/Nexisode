export interface Episode {
  /** TVmaze episode ID. */
  id: number;
  season: number;
  number: number;
  name: string;
  /** 'YYYY-MM-DD' */
  airdate: string | null;
  /** 'HH:mm'. Null when TVmaze has no time of day, even if `airstamp` is set. */
  airtime: string | null;
  /** ISO 8601 with offset. When `airtime` is null, TVmaze fills in 12:00 UTC as a placeholder. */
  airstamp: string | null;
  runtimeMinutes: number | null;
  /** Plain text. */
  summary: string | null;
  imageUrl: string | null;
}
