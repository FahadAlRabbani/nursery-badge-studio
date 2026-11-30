import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_DATA } from './constants';

// In-memory stand-in for IndexedDB (jsdom has none).
const db = new Map<string, unknown>();
vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key: string) => db.get(key)),
  set: vi.fn(async (key: string, value: unknown) => void db.set(key, value)),
}));

const { loadDraft, saveDraft } = await import('./storage');

const LEGACY_KEY = 'nursery-badge-studio.v1';

beforeEach(() => {
  db.clear();
  localStorage.clear();
});

describe('loadDraft', () => {
  it('returns defaults when nothing is saved', async () => {
    expect(await loadDraft()).toEqual({ data: DEFAULT_DATA, status: 'none' });
  });

  it('round-trips a saved draft', async () => {
    const data = {
      ...DEFAULT_DATA,
      nurseryName: 'Lote Tree',
      layout: 'portrait' as const,
      staff: [{ id: 3, name: 'A', role: 'B', photoSrc: null, staffId: '0042', firstAider: true }],
      nextId: 4,
    };
    expect(await saveDraft(data)).toBe(true);
    expect(await loadDraft()).toEqual({ data, status: 'loaded' });
  });

  it('migrates an old localStorage draft into IndexedDB and clears localStorage', async () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify({ nurseryName: 'Old Nursery', staff: [] }));

    const result = await loadDraft();

    expect(result.status).toBe('loaded');
    expect(result.data.nurseryName).toBe('Old Nursery');
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect((await loadDraft()).data.nurseryName).toBe('Old Nursery');
  });

  it('drops malformed fields and unsafe photo sources', async () => {
    await saveDraft({
      ...DEFAULT_DATA,
      primaryColor: 'red; background:url(x)',
      logoSizeMm: 999,
      layout: 'diagonal',
      staff: [
        { id: 1, name: 'Ok', role: 'R', photoSrc: 'javascript:alert(1)', firstAider: 'yes', staffId: 12345678901234567890 },
        { id: 'x', name: 'Bad id' },
      ],
      nextId: 1,
    } as never);

    const { data } = await loadDraft();

    expect(data.primaryColor).toBe(DEFAULT_DATA.primaryColor);
    expect(data.logoSizeMm).toBe(DEFAULT_DATA.logoSizeMm);
    expect(data.layout).toBe(DEFAULT_DATA.layout);
    expect(data.staff).toEqual([{ id: 1, name: 'Ok', role: 'R', photoSrc: null, staffId: '', firstAider: false }]);
    expect(data.nextId).toBe(2); // never reuses an existing id
  });

  it('reports an unreadable legacy draft as invalid', async () => {
    localStorage.setItem(LEGACY_KEY, '"just a string"');
    expect((await loadDraft()).status).toBe('invalid');
  });
});
