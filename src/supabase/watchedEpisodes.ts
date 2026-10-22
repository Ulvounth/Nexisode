import { dataError, execute } from './dataRequest';

// Supabase returns at most 1000 rows per request (the default of the
// project's "max rows" setting), so this is the longest page we can get. A page
// shorter than this is the last one.
const PAGE_SIZE = 1000;

/**
 * The TVmaze IDs of the episodes of one show that the signed-in user has marked
 * as watched, in ascending order. Row Level Security limits the rows to the
 * user's own. Rejects with a `SupabaseDataError`; a failure on any page rejects
 * the whole call, so the list is never half of the truth.
 *
 * A long show can have more watched episodes than fit in one response, so the
 * list is read in pages. Each page asks for the IDs after the last one seen,
 * rather than for a row range: if rows are added or removed between two
 * requests, a range would shift and skip or repeat a row, while "after this
 * ID" does not. The IDs are ordered because the page size makes the order
 * matter, not because callers should (`created_at` would not do: every row of
 * one insert gets the same value).
 *
 * Signed out, the database refuses the request (`not-signed-in`) rather than
 * answering with an empty list. If the project's "max rows" were set below
 * 1000, a full page would look short and the list would end early.
 */
export async function listWatchedEpisodeIds(showId: number): Promise<number[]> {
  const ids: number[] = [];
  // IDs are positive (a check constraint), so 0 is before all of them.
  let after = 0;

  for (;;) {
    const { data, error, status } = await execute((supabase) =>
      supabase
        .from('watched_episodes')
        .select('tvmaze_episode_id')
        .eq('tvmaze_show_id', showId)
        .gt('tvmaze_episode_id', after)
        .order('tvmaze_episode_id', { ascending: true })
        .limit(PAGE_SIZE),
    );
    if (error) {
      throw dataError(error, status);
    }

    for (const row of data) {
      ids.push(row.tvmaze_episode_id);
    }

    const last = data[data.length - 1];
    if (last === undefined || data.length < PAGE_SIZE) {
      return ids;
    }
    after = last.tvmaze_episode_id;
  }
}

/**
 * Marks episodes of one show as watched. Episodes that are already marked are
 * skipped, so marking again succeeds: the user ends up in the state they asked
 * for. Nothing is sent for an empty list. Only the two IDs are sent: the
 * database fills in the user from the token, so the client cannot write a row
 * for someone else. Rejects with a `SupabaseDataError`.
 *
 * All the episodes go in one request, which the database runs as one
 * statement: either every episode is marked or none is. A long show can mean
 * thousands (about half a megabyte for 9,500 episodes); that has not been tried
 * against the real API.
 *
 * `onConflict` names both columns of the primary key, though the client sends
 * only one of them: `user_id` is filled in by the database, and a conflict is
 * on the user's own row for the episode, so two users can mark the same one.
 */
export async function markEpisodesWatched(
  showId: number,
  episodeIds: readonly number[],
): Promise<void> {
  if (episodeIds.length === 0) {
    return;
  }

  const { error, status } = await execute((supabase) =>
    supabase.from('watched_episodes').upsert(
      episodeIds.map((episodeId) => ({
        tvmaze_episode_id: episodeId,
        tvmaze_show_id: showId,
      })),
      { onConflict: 'user_id,tvmaze_episode_id', ignoreDuplicates: true },
    ),
  );
  if (error) {
    throw dataError(error, status);
  }
}

/**
 * Marks an episode as not watched. Succeeds also when it was not marked. Row
 * Level Security limits the delete to the user's own rows. Rejects with a
 * `SupabaseDataError`.
 */
export async function markEpisodeUnwatched(episodeId: number): Promise<void> {
  const { error, status } = await execute((supabase) =>
    supabase
      .from('watched_episodes')
      .delete()
      .eq('tvmaze_episode_id', episodeId),
  );
  if (error) {
    throw dataError(error, status);
  }
}
