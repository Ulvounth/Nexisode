import type { ShowStatus } from '@/domain/show';
import { setDeviceLocales } from '@/i18n';

import { showStatusLabel } from './showStatusLabel';

// The switch in showStatusLabel guarantees at compile time that every status
// has a text; this list lets the test check that the texts differ.
const statuses: ShowStatus[] = [
  'running',
  'ended',
  'in-development',
  'to-be-determined',
  'unknown',
];

describe.each([['nb-NO'], ['en-US']])('showStatusLabel in %s', (tag) => {
  beforeEach(() => setDeviceLocales([tag]));

  it('gives every status its own text', () => {
    const labels = statuses.map(showStatusLabel);

    expect(labels.every((label) => label.length > 0)).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('showStatusLabel', () => {
  it('follows the language of the phone', () => {
    setDeviceLocales(['nb-NO']);
    expect(showStatusLabel('running')).toBe('Pågår');

    setDeviceLocales(['en-US']);
    expect(showStatusLabel('running')).toBe('Running');
  });
});
