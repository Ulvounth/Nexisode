import * as SecureStore from 'expo-secure-store';
import type { SupportedStorage } from '@supabase/supabase-js';

// SecureStore keeps values in the iOS Keychain and the Android Keystore, but
// iOS has refused values above about 2048 bytes, and a Supabase session is
// larger than that. The session is therefore split into chunks stored under
// `<key>.0`, `<key>.1` and so on.
//
// `<key>.count` holds the number of chunks. It reads `7` when the value is
// complete and `w7` while a write is in progress. The number is always the
// most chunks that may exist, so every chunk can be found and removed, even
// after a write that was interrupted.
//
// The length counts UTF-16 units, and one unit takes at most 3 bytes in UTF-8,
// so a chunk is at most 1800 bytes. Normally the text is ASCII.
const CHUNK_LENGTH = 600;
// A session is a few KB. This limit only stops a corrupt count from looping.
const MAX_CHUNKS = 100;

// `THIS_DEVICE_ONLY` keeps the session out of backups restored to another
// device. Android ignores the option.
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

// supabase-js 2.118 reads and writes the session without a lock, so calls can
// overlap: a request may read the session while a token refresh writes it. A
// reader that saw a half-written value would treat the user as signed out, and
// a request would go out without the user's token. Running one operation at a
// time rules that out. Only this adapter touches these keys, and the app is a
// single process, so a queue in memory is enough.
let queueTail: Promise<unknown> = Promise.resolve();

function serialized<T>(task: () => Promise<T>): Promise<T> {
  const result = queueTail.then(task);
  // A failed task must not stop the tasks queued after it.
  queueTail = result.catch(() => undefined);
  return result;
}

/**
 * Where Supabase Auth keeps the session between app launches.
 *
 * A write that is interrupted reads back as "no session", so the user has to
 * sign in again. It never reads back as a mix of old and new chunks, and
 * `removeItem` removes every chunk.
 */
export const secureSessionStorage: SupportedStorage = {
  getItem: (key) => serialized(() => readValue(key)),
  setItem: (key, value) => serialized(() => writeValue(key, value)),
  removeItem: (key) => serialized(() => deleteValue(key)),
};

type CountRecord = {
  /** The most chunks that may exist for the key. */
  bound: number;
  /** False while a write is in progress, or when the count is unreadable. */
  complete: boolean;
};

async function readRecord(key: string): Promise<CountRecord | null> {
  const raw = await SecureStore.getItemAsync(countKey(key), OPTIONS);
  if (raw === null) {
    return null;
  }
  const complete = !raw.startsWith('w');
  const digits = complete ? raw : raw.slice(1);
  if (!/^\d{1,3}$/.test(digits) || Number(digits) > MAX_CHUNKS) {
    // Unreadable. Assume the worst, so that nothing is left behind.
    return { bound: MAX_CHUNKS, complete: false };
  }
  return { bound: Number(digits), complete };
}

async function readValue(key: string): Promise<string | null> {
  const record = await readRecord(key);
  if (record === null || !record.complete) {
    return null;
  }
  const parts = await Promise.all(
    Array.from({ length: record.bound }, (_, index) =>
      SecureStore.getItemAsync(chunkKey(key, index), OPTIONS),
    ),
  );
  const chunks: string[] = [];
  for (const part of parts) {
    if (part === null) {
      // A chunk is missing, e.g. after an interrupted removal.
      return null;
    }
    chunks.push(part);
  }
  return chunks.join('');
}

async function writeValue(key: string, value: string): Promise<void> {
  const chunks = splitIntoChunks(value);
  if (chunks.length > MAX_CHUNKS) {
    throw new Error('Value is too large for secure session storage');
  }
  const previous = await readRecord(key);
  const bound = Math.max(previous?.bound ?? 0, chunks.length);

  // From here until the last line, the value reads back as null.
  await SecureStore.setItemAsync(countKey(key), `w${bound}`, OPTIONS);
  for (const [index, chunk] of chunks.entries()) {
    await SecureStore.setItemAsync(chunkKey(key, index), chunk, OPTIONS);
  }
  // Leftovers from an earlier, longer value.
  for (let index = chunks.length; index < bound; index++) {
    await SecureStore.deleteItemAsync(chunkKey(key, index), OPTIONS);
  }
  await SecureStore.setItemAsync(countKey(key), String(chunks.length), OPTIONS);
}

async function deleteValue(key: string): Promise<void> {
  const record = await readRecord(key);
  if (record === null) {
    return;
  }
  // Chunks first and the count last: if this is interrupted, the count still
  // says where the chunks are, and a retry finishes the job.
  for (let index = 0; index < record.bound; index++) {
    await SecureStore.deleteItemAsync(chunkKey(key, index), OPTIONS);
  }
  await SecureStore.deleteItemAsync(countKey(key), OPTIONS);
}

function splitIntoChunks(value: string): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < value.length) {
    let end = Math.min(start + CHUNK_LENGTH, value.length);
    // Never cut a surrogate pair (an emoji, for example) in half. Each half is
    // invalid text on its own and would be corrupted by the native encoder.
    if (end < value.length && isHighSurrogate(value.charCodeAt(end - 1))) {
      end -= 1;
    }
    chunks.push(value.slice(start, end));
    start = end;
  }
  return chunks;
}

function isHighSurrogate(codeUnit: number): boolean {
  return codeUnit >= 0xd800 && codeUnit <= 0xdbff;
}
