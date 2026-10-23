import { setDeviceLocales } from '@/i18n';

import { followButtonTitle } from './followButtonTitle';

describe('followButtonTitle', () => {
  describe('in Norwegian', () => {
    beforeEach(() => setDeviceLocales(['nb-NO']));

    it('offers to follow a show that is not followed', () => {
      expect(followButtonTitle(false, false)).toBe('Følg');
    });

    it('offers to stop following a show that is followed', () => {
      expect(followButtonTitle(true, false)).toBe('Slutt å følge');
    });

    it('says what is happening while the request runs', () => {
      expect(followButtonTitle(false, true)).toBe('Følger …');
      expect(followButtonTitle(true, true)).toBe('Slutter å følge …');
    });
  });

  describe('in English', () => {
    beforeEach(() => setDeviceLocales(['en-US']));

    it('gives the same four states', () => {
      expect(followButtonTitle(false, false)).toBe('Follow');
      expect(followButtonTitle(true, false)).toBe('Unfollow');
      expect(followButtonTitle(false, true)).toBe('Following …');
      expect(followButtonTitle(true, true)).toBe('Unfollowing …');
    });
  });
});
