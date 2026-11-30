import { DEFAULT_ROLE, STAFF_ID_MAX } from './constants';
import type { StaffDraft } from '../types';

export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  rows.push(row);
  return rows;
}

const normalizeHeader = (h: string) => h.trim().toLowerCase().replace(/\s+/g, '_');

const findHeader = (headers: string[], names: string[]) =>
  names.map((n) => headers.indexOf(n)).find((i) => i >= 0) ?? -1;

/** Only allow web URLs and inline image data as photo sources. */
export function normalizePhoto(value: string): string | null {
  const v = value.trim();
  return /^https?:\/\//i.test(v) || /^data:image\//i.test(v) ? v : null;
}

const isYes = (v: string) => /^(y|yes|true|1|x|✓)$/i.test(v);

export type CsvResult = { ok: true; staff: StaffDraft[] } | { ok: false; error: string };

export function parseStaffCsv(text: string): CsvResult {
  const rows = parseCsvRows(text).filter((r) => r.some((c) => c.trim() !== ''));
  if (rows.length < 2) return { ok: false, error: 'CSV is empty or missing rows' };

  const headers = rows[0].map(normalizeHeader);
  const nameIdx = findHeader(headers, ['name', 'full_name', 'staff_name', 'employee_name']);
  const roleIdx = findHeader(headers, ['role', 'job_title', 'title', 'position']);
  const photoIdx = findHeader(headers, ['photo_url', 'photo', 'image_url', 'image', 'photo_link']);
  const idIdx = findHeader(headers, ['staff_id', 'employee_id', 'id', 'staff_number', 'employee_number']);
  const firstAidIdx = findHeader(headers, ['first_aider', 'first_aid', 'firstaider']);
  if (nameIdx === -1) return { ok: false, error: 'CSV needs a name column' };

  const cell = (row: string[], idx: number) => (idx >= 0 ? (row[idx] ?? '').trim() : '');

  const staff = rows
    .slice(1)
    .map((row): StaffDraft => ({
      name: cell(row, nameIdx),
      role: cell(row, roleIdx) || DEFAULT_ROLE,
      photoSrc: normalizePhoto(cell(row, photoIdx)),
      staffId: cell(row, idIdx).slice(0, STAFF_ID_MAX),
      firstAider: isYes(cell(row, firstAidIdx)),
    }))
    .filter((s) => s.name);

  return { ok: true, staff };
}
