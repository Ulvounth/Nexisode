'use strict';

// The environment the `jest-expo` preset itself uses for every test, so a test
// file here differs from the others only in its time zone. Not a plain
// `jest-environment-node`: from here that resolves to the Jest 29 copy at the top
// of `node_modules` (`@react-native/jest-preset` pins it), which does not belong
// in a Jest 30 run, and the Jest 30 one fails when Expo's lazy globals are read at
// teardown. The `jest-expo` environment has a fix for exactly that.
const PresetEnvironment = require(
  require('jest-expo/jest-preset').testEnvironment,
);

// The zone of the machine, noted before any test file has changed it. It is set
// back by name after each test file: on Windows, `delete process.env.TZ` leaves
// the zone as it was last set instead of going back to the machine's.
const originalTimeZone =
  process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * Jest test environment that runs a test file in a chosen time zone.
 *
 * Setting `process.env.TZ` inside a test file does nothing, because Jest gives
 * the test a copy of `process` and the real process keeps its time zone. This
 * environment is constructed in the real process, so it can set the variable
 * there. Pick the zone with a docblock at the top of the test file:
 *
 *   /**
 *    * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 *    * @jest-environment-options {"timeZone": "America/Los_Angeles"}
 *    *\/
 *
 * A worker runs one test file at a time and is reused for the next, so
 * `teardown` sets the zone back.
 */
class TimeZoneEnvironment extends PresetEnvironment {
  constructor(config, context) {
    const { timeZone } = config.projectConfig.testEnvironmentOptions;
    assertKnownTimeZone(timeZone);

    // Set before `super`, so the copy of `process.env` the test sees has it too.
    process.env.TZ = timeZone;
    try {
      super(config, context);
    } catch (error) {
      // No instance exists, so `teardown` will not run; undo the zone here.
      process.env.TZ = originalTimeZone;
      throw error;
    }
  }

  async teardown() {
    process.env.TZ = originalTimeZone;
    await super.teardown();
  }
}

/** V8 silently falls back to UTC for an unknown zone; a typo must not do that. */
function assertKnownTimeZone(timeZone) {
  if (typeof timeZone !== 'string') {
    throw new Error(
      'timeZoneEnvironment needs @jest-environment-options {"timeZone": "..."}',
    );
  }
  // Throws a RangeError for a zone name it does not know.
  new Intl.DateTimeFormat('en', { timeZone });
}

module.exports = TimeZoneEnvironment;
module.exports.TestEnvironment = TimeZoneEnvironment;
