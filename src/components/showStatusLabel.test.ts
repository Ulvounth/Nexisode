import type { ShowStatus } from '@/domain/show';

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

describe('showStatusLabel', () => {
  it('gives every status its own text', () => {
    const labels = statuses.map(showStatusLabel);

    expect(labels.every((label) => label.length > 0)).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
