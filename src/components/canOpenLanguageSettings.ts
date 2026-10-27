/** The first Android version with a language setting per app (Android 13). */
const ANDROID_PER_APP_LANGUAGE = 33;

/**
 * Whether the phone's settings page for this app has a language choice, so the
 * "App language" row has something to open (D-030). iOS has had one since iOS 13.
 * On Android it exists from Android 13; on older versions the row would open the
 * app's page without any language to pick, so it is left out. `version` is
 * `Platform.Version`: the API level (a number) on Android, a string on iOS.
 */
export function canOpenLanguageSettings(
  os: string,
  version: string | number,
): boolean {
  if (os === 'ios') {
    return true;
  }
  if (os === 'android') {
    return typeof version === 'number' && version >= ANDROID_PER_APP_LANGUAGE;
  }
  return false;
}
