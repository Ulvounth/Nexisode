import { spacing } from '@/theme';

// Smoke test: confirms that Jest runs under jest-expo and resolves the `@/` alias.
describe('theme', () => {
  it('has an ascending spacing scale', () => {
    expect(spacing.sm).toBeLessThan(spacing.md);
    expect(spacing.md).toBeLessThan(spacing.lg);
  });
});
