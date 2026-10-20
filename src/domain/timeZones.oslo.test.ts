/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "Europe/Oslo"}
 */
import { describeInTimeZone } from './timeZones.cases';

describeInTimeZone('Europe/Oslo');
