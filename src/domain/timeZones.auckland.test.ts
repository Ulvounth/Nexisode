/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "Pacific/Auckland"}
 */
import { describeInTimeZone } from './timeZones.cases';

describeInTimeZone('Pacific/Auckland');
