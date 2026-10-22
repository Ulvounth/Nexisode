/** The signed-in user's watched episodes, ready to mark. */
export type WatchingReady = {
  status: 'ready';
  watchedIds: ReadonlySet<number>;
  /**
   * True while a change is being saved. Nothing else can be marked meanwhile:
   * the mutation keeps the state of the latest change only (`useSetWatched`).
   */
  saving: boolean;
  mark: (episodeIds: readonly number[]) => void;
  unmark: (episodeId: number) => void;
};

/**
 * What the episode list of a show knows about the user's progress (D-023), and
 * so what it can offer:
 * - `unavailable`: the session is still loading or has failed. Nothing is shown,
 *   since the follow button above already says what is wrong.
 * - `signed-out`: marking needs a sign-in.
 * - `loading` and `error`: the list of watched episodes is on its way, or failed.
 * - `ready`: episodes can be marked.
 */
export type Watching =
  | { status: 'unavailable' }
  | { status: 'signed-out' }
  | { status: 'loading' }
  | { status: 'error'; error: unknown; onRetry: (() => void) | undefined }
  | WatchingReady;
