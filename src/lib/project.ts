import { sanitize } from './storage';
import type { AppData } from '../types';

const APP_ID = 'nursery-badge-studio';
const FORMAT_VERSION = 1;

/** Downloads everything (settings, staff, photos) as one JSON backup file. */
export function downloadProject(data: AppData) {
  const file = { app: APP_ID, version: FORMAT_VERSION, savedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const slug = (data.nurseryName || 'nursery').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'nursery'}-badges-backup.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Reads a backup file's text. Throws with a user-facing message if it isn't one. */
export function parseProject(text: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not a badge backup');
  }
  const file = parsed as { app?: unknown; data?: unknown };
  if (!file || typeof file !== 'object' || file.app !== APP_ID || !file.data) {
    throw new Error('That file is not a badge backup');
  }
  return sanitize(file.data);
}
