/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "America/Los_Angeles"}
 */
import { describeInTimeZone } from './timeZones.cases';

describeInTimeZone('America/Los_Angeles');
