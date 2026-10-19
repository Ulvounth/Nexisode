import { followButtonTitle } from './followButtonTitle';

describe('followButtonTitle', () => {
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
