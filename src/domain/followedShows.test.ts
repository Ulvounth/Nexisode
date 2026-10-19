import { applyFollowChange } from './followedShows';

describe('applyFollowChange', () => {
  it('puts a newly followed show first', () => {
    expect(applyFollowChange([5, 7], 9, true)).toEqual([9, 5, 7]);
  });

  it('starts a list from nothing', () => {
    expect(applyFollowChange([], 9, true)).toEqual([9]);
  });

  it('moves an already followed show to the front, once', () => {
    expect(applyFollowChange([5, 7, 9], 9, true)).toEqual([9, 5, 7]);
  });

  it('removes an unfollowed show and keeps the order of the rest', () => {
    expect(applyFollowChange([5, 9, 7], 9, false)).toEqual([5, 7]);
  });

  it('leaves the list as it is when unfollowing a show that is not in it', () => {
    expect(applyFollowChange([5, 7], 9, false)).toEqual([5, 7]);
  });

  it('does not change the list it was given', () => {
    const ids = [5, 7];

    applyFollowChange(ids, 9, true);
    applyFollowChange(ids, 5, false);

    expect(ids).toEqual([5, 7]);
  });
});
