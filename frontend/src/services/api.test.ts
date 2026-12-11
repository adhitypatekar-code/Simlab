import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUTH_TOKEN_KEY,
  clearLegacyLearningCache,
  getProgress,
} from './api';

describe('student-scoped API state', () => {
  const storage = new Map<string, string>();
  const storageReads: string[] = [];
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    storage.clear();
    storageReads.length = 0;
    vi.stubGlobal('window', {
      localStorage: {
        getItem(key: string) {
          storageReads.push(key);
          return storage.get(key) ?? null;
        },
        setItem(key: string, value: string) {
          storage.set(key, value);
        },
        removeItem(key: string) {
          storage.delete(key);
        },
      },
    });
    fetchMock = vi.fn(async () => new Response(JSON.stringify({ topics: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('uses the currently signed-in account token for each progress request', async () => {
    storage.set(AUTH_TOKEN_KEY, 'student-a-token');
    await getProgress();

    storage.set(AUTH_TOKEN_KEY, 'student-b-token');
    await getProgress();

    const firstHeaders = new Headers(fetchMock.mock.calls[0][1]?.headers);
    const secondHeaders = new Headers(fetchMock.mock.calls[1][1]?.headers);
    expect(firstHeaders.get('Authorization')).toBe('Bearer student-a-token');
    expect(secondHeaders.get('Authorization')).toBe('Bearer student-b-token');
    expect(storageReads).toEqual([AUTH_TOKEN_KEY, AUTH_TOKEN_KEY]);
  });

  it('clears only legacy shared learning caches when the account changes', () => {
    storage.set(AUTH_TOKEN_KEY, 'student-token');
    storage.set('simulab_learning_progress', 'legacy-progress');
    storage.set('simulab_quiz_history', 'legacy-quizzes');
    storage.set('simulab_activity_history', 'legacy-activities');
    storage.set('simulab_learning_sessions', 'legacy-sessions');
    storage.set('simulab_reduced_motion', 'true');

    clearLegacyLearningCache();

    expect(storage.has(AUTH_TOKEN_KEY)).toBe(true);
    expect(storage.has('simulab_reduced_motion')).toBe(true);
    expect(storage.has('simulab_learning_progress')).toBe(false);
    expect(storage.has('simulab_quiz_history')).toBe(false);
    expect(storage.has('simulab_activity_history')).toBe(false);
    expect(storage.has('simulab_learning_sessions')).toBe(false);
  });
});
