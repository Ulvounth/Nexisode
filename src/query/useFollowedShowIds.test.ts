import { followedShowsKey } from './useFollowedShowIds';

// The data layer is replaced; importing the hook would otherwise load the
// Supabase client module.
jest.mock('@/supabase', () => ({ listFollowedShowIds: jest.fn() }));

describe('followedShowsKey', () => {
  it('holds the user ID, so one user never reads the cached list of another', () => {
    expect(followedShowsKey('user-1')).toContain('user-1');
    expect(followedShowsKey('user-1')).not.toEqual(followedShowsKey('user-2'));
  });
});
