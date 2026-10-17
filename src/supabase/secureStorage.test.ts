import * as SecureStore from 'expo-secure-store';

import { secureSessionStorage } from './secureStorage';

// An in-memory stand-in for the native store. Jest cannot reach the Keychain
// or the Keystore, so these tests check our chunking logic, not SecureStore.
const mockStore = new Map<string, string>();
// Every native call in order, e.g. `get:<key>` and `set:<key>`.
const calls: string[] = [];

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'when-unlocked-this-device-only',
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const KEY = 'sb-example-auth-token';
// iOS has refused values above about 2048 bytes (see secureStorage.ts).
const MAX_VALUE_BYTES = 2048;

const byteLength = (value: string) => new TextEncoder().encode(value).length;

const storeGet = async (key: string) => {
  calls.push(`get:${key}`);
  return mockStore.get(key) ?? null;
};
const storeSet = async (key: string, value: string) => {
  calls.push(`set:${key}`);
  mockStore.set(key, value);
};
const storeDelete = async (key: string) => {
  calls.push(`delete:${key}`);
  mockStore.delete(key);
};

const sortedKeys = () => [...mockStore.keys()].sort();

beforeEach(() => {
  mockStore.clear();
  calls.length = 0;
  jest
    .mocked(SecureStore.getItemAsync)
    .mockReset()
    .mockImplementation(storeGet);
  jest
    .mocked(SecureStore.setItemAsync)
    .mockReset()
    .mockImplementation(storeSet);
  jest
    .mocked(SecureStore.deleteItemAsync)
    .mockReset()
    .mockImplementation(storeDelete);
});

describe('secureSessionStorage', () => {
  it('returns null when nothing is stored', async () => {
    expect(await secureSessionStorage.getItem(KEY)).toBeNull();
  });

  it('reads back a small value', async () => {
    await secureSessionStorage.setItem(KEY, '{"access_token":"abc"}');
    expect(await secureSessionStorage.getItem(KEY)).toBe(
      '{"access_token":"abc"}',
    );
  });

  it('reads back a value that is much larger than one chunk', async () => {
    const session = JSON.stringify({
      access_token: 'a'.repeat(1200),
      refresh_token: 'r'.repeat(40),
      user: { email: 'someone@example.com', metadata: 'm'.repeat(2000) },
    });
    await secureSessionStorage.setItem(KEY, session);
    expect(await secureSessionStorage.getItem(KEY)).toBe(session);
  });

  it('keeps every stored value below the size SecureStore can take', async () => {
    await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
    for (const value of mockStore.values()) {
      expect(byteLength(value)).toBeLessThanOrEqual(MAX_VALUE_BYTES);
    }
    expect(mockStore.size).toBeGreaterThan(2);
  });

  it('keeps chunks below the limit when every character takes 3 bytes', async () => {
    const value = '€'.repeat(3000);
    await secureSessionStorage.setItem(KEY, value);
    for (const stored of mockStore.values()) {
      expect(byteLength(stored)).toBeLessThanOrEqual(MAX_VALUE_BYTES);
    }
    expect(await secureSessionStorage.getItem(KEY)).toBe(value);
  });

  it('does not cut a surrogate pair in half at a chunk boundary', async () => {
    // The emoji is two UTF-16 units and starts at index 599, so a plain cut
    // at 600 would split it.
    const value = `${'a'.repeat(599)}😀${'b'.repeat(700)}`;
    await secureSessionStorage.setItem(KEY, value);
    for (const stored of mockStore.values()) {
      expect(stored).not.toMatch(/[\uD800-\uDBFF]$/);
      expect(stored).not.toMatch(/^[\uDC00-\uDFFF]/);
    }
    expect(await secureSessionStorage.getItem(KEY)).toBe(value);
  });

  it('removes leftover chunks when a shorter value replaces a longer one', async () => {
    await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
    await secureSessionStorage.setItem(KEY, 'short');
    expect(await secureSessionStorage.getItem(KEY)).toBe('short');
    expect(sortedKeys()).toEqual([`${KEY}.0`, `${KEY}.count`]);
  });

  it('removes everything on removeItem', async () => {
    await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
    await secureSessionStorage.removeItem(KEY);
    expect(mockStore.size).toBe(0);
    expect(await secureSessionStorage.getItem(KEY)).toBeNull();
  });

  it('does not fail when removing something that is not stored', async () => {
    await expect(secureSessionStorage.removeItem(KEY)).resolves.toBeUndefined();
  });

  it('keeps different keys apart', async () => {
    await secureSessionStorage.setItem('key-one', 'one'.repeat(500));
    await secureSessionStorage.setItem('key-two', 'two');
    await secureSessionStorage.removeItem('key-two');
    expect(await secureSessionStorage.getItem('key-one')).toBe(
      'one'.repeat(500),
    );
  });

  describe('when calls overlap', () => {
    it('runs one operation at a time, so a read never sees a half-written value', async () => {
      await secureSessionStorage.setItem(KEY, 'old'.repeat(500));
      calls.length = 0;

      // Both start in the same tick, like a token refresh that writes the
      // session while a request reads it.
      const writing = secureSessionStorage.setItem(KEY, 'new'.repeat(500));
      const reading = secureSessionStorage.getItem(KEY);
      await writing;

      expect(await reading).toBe('new'.repeat(500));
      // The reader's first chunk read comes after the writer's last write.
      expect(calls.indexOf(`get:${KEY}.0`)).toBeGreaterThan(
        calls.lastIndexOf(`set:${KEY}.count`),
      );
    });

    it('keeps running queued operations after one has failed', async () => {
      jest.mocked(SecureStore.setItemAsync).mockImplementationOnce(async () => {
        throw new Error('disk full');
      });

      const failing = secureSessionStorage.setItem(KEY, 'first');
      const next = secureSessionStorage.setItem(KEY, 'second');

      await expect(failing).rejects.toThrow('disk full');
      await next;
      expect(await secureSessionStorage.getItem(KEY)).toBe('second');
    });
  });

  describe('when a write is interrupted', () => {
    // Lets the marker and the first chunk through, then fails on the next
    // write, as if the app was killed.
    const interruptAfterFirstChunk = () =>
      jest
        .mocked(SecureStore.setItemAsync)
        .mockImplementationOnce(storeSet)
        .mockImplementationOnce(storeSet)
        .mockImplementationOnce(async () => {
          throw new Error('killed');
        });

    it('reads back null, never a mix of old and new chunks', async () => {
      await secureSessionStorage.setItem(KEY, 'old'.repeat(500));
      interruptAfterFirstChunk();

      await expect(
        secureSessionStorage.setItem(KEY, 'new'.repeat(500)),
      ).rejects.toThrow('killed');
      expect(await secureSessionStorage.getItem(KEY)).toBeNull();
    });

    it('leaves nothing behind after removeItem', async () => {
      await secureSessionStorage.setItem(KEY, 'old'.repeat(2000));
      interruptAfterFirstChunk();
      await expect(
        secureSessionStorage.setItem(KEY, 'new'.repeat(2000)),
      ).rejects.toThrow('killed');
      expect(mockStore.size).toBeGreaterThan(2);

      await secureSessionStorage.removeItem(KEY);
      expect(mockStore.size).toBe(0);
    });

    it('is cleaned up by the next, shorter write', async () => {
      await secureSessionStorage.setItem(KEY, 'old'.repeat(2000));
      interruptAfterFirstChunk();
      await expect(
        secureSessionStorage.setItem(KEY, 'new'.repeat(2000)),
      ).rejects.toThrow('killed');

      await secureSessionStorage.setItem(KEY, 'short');
      expect(await secureSessionStorage.getItem(KEY)).toBe('short');
      expect(sortedKeys()).toEqual([`${KEY}.0`, `${KEY}.count`]);
    });

    it('keeps the old value when the marker itself cannot be written', async () => {
      await secureSessionStorage.setItem(KEY, 'old');
      jest.mocked(SecureStore.setItemAsync).mockImplementationOnce(async () => {
        throw new Error('disk full');
      });

      await expect(secureSessionStorage.setItem(KEY, 'new')).rejects.toThrow(
        'disk full',
      );
      expect(await secureSessionStorage.getItem(KEY)).toBe('old');
    });
  });

  describe('when the stored data is damaged', () => {
    it('reads back null when a chunk is missing', async () => {
      await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
      mockStore.delete(`${KEY}.1`);
      expect(await secureSessionStorage.getItem(KEY)).toBeNull();
    });

    it('finishes a removal that was interrupted', async () => {
      await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
      // Chunks are deleted before the count, so an interruption leaves the
      // count behind.
      mockStore.delete(`${KEY}.0`);
      expect(await secureSessionStorage.getItem(KEY)).toBeNull();

      await secureSessionStorage.removeItem(KEY);
      expect(mockStore.size).toBe(0);
    });

    it.each([
      ['not a number', 'abc'],
      ['negative', '-1'],
      ['too large', '101'],
      ['far too large', '99999999999'],
      ['marked as being written', 'w3'],
      ['marked as being written but unreadable', 'wabc'],
    ])('reads back null when the count is %s', async (_label, count) => {
      await secureSessionStorage.setItem(KEY, 'hello');
      mockStore.set(`${KEY}.count`, count);
      expect(await secureSessionStorage.getItem(KEY)).toBeNull();
    });

    it('removes every chunk even when the count is unreadable', async () => {
      await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
      mockStore.set(`${KEY}.count`, 'abc');

      await secureSessionStorage.removeItem(KEY);
      expect(mockStore.size).toBe(0);
    });

    it('cleans up leftovers on the next write even when the count is unreadable', async () => {
      await secureSessionStorage.setItem(KEY, 'x'.repeat(5000));
      mockStore.set(`${KEY}.count`, 'abc');

      await secureSessionStorage.setItem(KEY, 'short');
      expect(await secureSessionStorage.getItem(KEY)).toBe('short');
      expect(sortedKeys()).toEqual([`${KEY}.0`, `${KEY}.count`]);
    });
  });

  it('refuses a value that would need more chunks than the limit', async () => {
    await expect(
      secureSessionStorage.setItem(KEY, 'x'.repeat(600 * 100 + 1)),
    ).rejects.toThrow('too large');
    expect(mockStore.size).toBe(0);
  });

  it('asks for this-device-only keychain access on every call', async () => {
    await secureSessionStorage.setItem(KEY, 'hello');
    await secureSessionStorage.getItem(KEY);
    await secureSessionStorage.removeItem(KEY);

    const options = { keychainAccessible: 'when-unlocked-this-device-only' };
    for (const mock of [
      jest.mocked(SecureStore.setItemAsync),
      jest.mocked(SecureStore.getItemAsync),
      jest.mocked(SecureStore.deleteItemAsync),
    ]) {
      expect(mock).toHaveBeenCalled();
      for (const call of mock.mock.calls) {
        expect(call[call.length - 1]).toEqual(options);
      }
    }
  });
});
