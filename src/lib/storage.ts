import { get, set } from 'idb-keyval';
import { DEFAULT_DATA, isLayout, SIZE_LIMITS, STAFF_ID_MAX } from './constants';
import { normalizePhoto } from './csv';
import type { AppData, StaffMember } from '../types';

/** Drafts live in IndexedDB, which holds far more than localStorage's ~5 MB. */
const DB_KEY = 'nursery-badge-studio.draft';
/** Where the original single-file app (and v2.0 of this one) kept drafts. Migrated on first load. */
const LEGACY_KEY = 'nursery-badge-studio.v1';

const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback);

const num = (v: unknown, key: keyof typeof SIZE_LIMITS) => {
  const { min, max, fallback } = SIZE_LIMITS[key];
  return typeof v === 'number' && v >= min && v <= max ? v : fallback;
};

const isHexColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

function toStaff(raw: unknown): StaffMember | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (!Number.isInteger(s.id) || typeof s.name !== 'string') return null;
  return {
    id: s.id as number,
    name: s.name,
    role: str(s.role, ''),
    photoSrc: typeof s.photoSrc === 'string' ? normalizePhoto(s.photoSrc) : null,
    // Added in v2.2; older drafts simply don't have them.
    staffId: str(s.staffId, '').slice(0, STAFF_ID_MAX),
    firstAider: s.firstAider === true,
  };
}

/** Turns whatever was stored into valid AppData, dropping anything malformed. */
export function sanitize(raw: unknown): AppData {
  if (!raw || typeof raw !== 'object') throw new Error('Draft is not an object');
  const saved = raw as Record<string, unknown>;
  const staff = Array.isArray(saved.staff)
    ? saved.staff.map(toStaff).filter((s): s is StaffMember => s !== null)
    : [];
  const maxId = staff.reduce((m, s) => Math.max(m, s.id), 0);
  const nextId = Number.isInteger(saved.nextId) ? Math.max(saved.nextId as number, maxId + 1) : maxId + 1;

  return {
    nurseryName: str(saved.nurseryName, DEFAULT_DATA.nurseryName),
    motto: str(saved.motto, DEFAULT_DATA.motto),
    logoSrc: typeof saved.logoSrc === 'string' ? normalizePhoto(saved.logoSrc) : null,
    primaryColor: isHexColor(saved.primaryColor) ? saved.primaryColor : DEFAULT_DATA.primaryColor,
    layout: isLayout(saved.layout) ? saved.layout : DEFAULT_DATA.layout,
    logoSizeMm: num(saved.logoSizeMm, 'logoSizeMm'),
    nameSizePt: num(saved.nameSizePt, 'nameSizePt'),
    roleSizePt: num(saved.roleSizePt, 'roleSizePt'),
    sublabelSizePt: num(saved.sublabelSizePt, 'sublabelSizePt'),
    staff,
    nextId,
  };
}

export type LoadResult = { data: AppData; status: 'none' | 'loaded' | 'invalid' | 'unavailable' };

function readLegacy(): unknown {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function clearLegacy() {
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* nothing to clear */
  }
}

export async function loadDraft(): Promise<LoadResult> {
  let raw: unknown;
  try {
    raw = await get(DB_KEY);
  } catch (err) {
    console.error('IndexedDB unavailable', err);
    return { data: DEFAULT_DATA, status: 'unavailable' };
  }

  const fromLegacy = raw === undefined;
  if (fromLegacy) raw = readLegacy();
  if (raw === undefined) return { data: DEFAULT_DATA, status: 'none' };

  try {
    const data = sanitize(raw);
    // Move an old localStorage draft into IndexedDB once, then free the localStorage space.
    if (fromLegacy && (await saveDraft(data))) clearLegacy();
    return { data, status: 'loaded' };
  } catch (err) {
    console.error('Could not read saved draft', err);
    return { data: DEFAULT_DATA, status: 'invalid' };
  }
}

/** Resolves false when the browser refuses to store the draft. */
export async function saveDraft(data: AppData): Promise<boolean> {
  try {
    await set(DB_KEY, data);
    return true;
  } catch (err) {
    console.error('Autosave failed', err);
    return false;
  }
}
