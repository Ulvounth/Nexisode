import { QueryObserver } from '@tanstack/react-query';

import { TvmazeError } from '@/tvmaze';

import { createQueryClient } from './queryClient';

describe('createQueryClient', () => {
  it('does not retry a failing query (the TVmaze module owns retry, D-014)', async () => {
    const client = createQueryClient();
    const queryFn = jest
      .fn<Promise<string>, []>()
      .mockRejectedValue(new TvmazeError('timeout', 'No response'));
    const observer = new QueryObserver(client, {
      queryKey: ['test'],
      queryFn,
    });

    // With Query's default retry (3 attempts with backoff) this would not
    // settle within Jest's timeout.
    const result = await new Promise((resolve) => {
      const unsubscribe = observer.subscribe((state) => {
        if (state.status === 'error') {
          unsubscribe();
          resolve(state);
        }
      });
    });

    expect(result).toMatchObject({ status: 'error' });
    expect(queryFn).toHaveBeenCalledTimes(1);
    client.clear();
  });

  it('keeps the old data when a refetch fails (screens check data before isError)', async () => {
    const client = createQueryClient();
    const queryFn = jest
      .fn<Promise<string>, []>()
      .mockResolvedValueOnce('old data')
      .mockRejectedValue(new TvmazeError('network', 'No connection'));
    const observer = new QueryObserver(client, {
      queryKey: ['test'],
      queryFn,
    });
    const unsubscribe = observer.subscribe(() => undefined);

    await observer.refetch();
    expect(observer.getCurrentResult()).toMatchObject({
      status: 'success',
      data: 'old data',
    });

    await observer.refetch();
    // The query is in the error state, but the last good data is still there.
    expect(observer.getCurrentResult()).toMatchObject({
      status: 'error',
      isError: true,
      data: 'old data',
    });

    unsubscribe();
    client.clear();
  });

  it('treats data as fresh for as long as TVmaze caches it', () => {
    const client = createQueryClient();

    expect(client.getDefaultOptions().queries?.staleTime).toBe(60 * 60 * 1000);
    client.clear();
  });
});
