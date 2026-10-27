import { canOpenLanguageSettings } from './canOpenLanguageSettings';

describe('canOpenLanguageSettings', () => {
  it('is true on iOS', () => {
    expect(canOpenLanguageSettings('ios', '17.4')).toBe(true);
  });

  it('is true on Android 13 and newer', () => {
    expect(canOpenLanguageSettings('android', 33)).toBe(true);
    expect(canOpenLanguageSettings('android', 36)).toBe(true);
  });

  it('is false on Android 12 and older', () => {
    expect(canOpenLanguageSettings('android', 32)).toBe(false);
    expect(canOpenLanguageSettings('android', 24)).toBe(false);
  });

  it('is false on Android when the version is not a number', () => {
    expect(canOpenLanguageSettings('android', '33')).toBe(false);
  });

  it('is false on other platforms', () => {
    expect(canOpenLanguageSettings('web', 100)).toBe(false);
  });
});
