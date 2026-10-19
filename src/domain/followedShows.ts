/**
 * The followed show IDs after `showId` was followed or unfollowed, most
 * recently followed first. A new list: the input is not changed. Following a
 * show that is already in the list moves it to the front once, never twice.
 */
export function applyFollowChange(
  ids: readonly number[],
  showId: number,
  followed: boolean,
): number[] {
  const others = ids.filter((id) => id !== showId);
  return followed ? [showId, ...others] : others;
}
