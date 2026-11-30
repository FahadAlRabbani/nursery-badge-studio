import { describe, expect, it } from 'vitest';
import { parseCsvRows, parseStaffCsv } from './csv';

describe('parseCsvRows', () => {
  it('handles quoted cells with commas, escaped quotes and CRLF line endings', () => {
    expect(parseCsvRows('a,"b, c","say ""hi"""\r\n1,2,3')).toEqual([
      ['a', 'b, c', 'say "hi"'],
      ['1', '2', '3'],
    ]);
  });
});

describe('parseStaffCsv', () => {
  it('reads name, role and photo columns using header aliases', () => {
    const result = parseStaffCsv(
      'Full Name,Job Title,Photo URL\nAmina Khan,Room Leader,https://example.com/a.jpg\nBen Ross,,',
    );
    expect(result).toEqual({
      ok: true,
      staff: [
        { name: 'Amina Khan', role: 'Room Leader', photoSrc: 'https://example.com/a.jpg', staffId: '', firstAider: false },
        { name: 'Ben Ross', role: 'Staff Member', photoSrc: null, staffId: '', firstAider: false },
      ],
    });
  });

  it('reads optional staff ID and first aider columns', () => {
    const result = parseStaffCsv('name,Staff ID,First Aider\nAmina,0042,Yes\nBen,0043,no\nCara,,1');
    expect(result.ok && result.staff.map(({ name, staffId, firstAider }) => ({ name, staffId, firstAider }))).toEqual([
      { name: 'Amina', staffId: '0042', firstAider: true },
      { name: 'Ben', staffId: '0043', firstAider: false },
      { name: 'Cara', staffId: '', firstAider: true },
    ]);
  });

  it('skips rows without a name and blank lines', () => {
    const result = parseStaffCsv('name,role\n,Cook\n\nCara,Cook\n');
    expect(result.ok && result.staff.map((s) => s.name)).toEqual(['Cara']);
  });

  it('rejects photo values that are not web or image-data URLs', () => {
    const result = parseStaffCsv('name,photo\nDan,javascript:alert(1)\nEve,data:text/html;base64,AAAA');
    expect(result.ok && result.staff.map((s) => s.photoSrc)).toEqual([null, null]);
  });

  it('reports a missing name column', () => {
    expect(parseStaffCsv('role\nCook')).toEqual({ ok: false, error: 'CSV needs a name column' });
  });

  it('reports an empty file', () => {
    expect(parseStaffCsv('name\n')).toEqual({ ok: false, error: 'CSV is empty or missing rows' });
  });
});
