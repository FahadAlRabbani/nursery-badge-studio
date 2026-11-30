import { IdCard, Pencil } from 'lucide-react';
import { LAYOUTS } from '../lib/constants';
import type { BadgeSettings, StaffMember } from '../types';
import { Badge } from './Badge';

interface Props {
  settings: BadgeSettings;
  staff: StaffMember[];
  canEdit: boolean;
  onEdit: (id: number) => void;
}

/* A4 sheet layout, all in mm. Badges sit edge to edge, so one straight cut
   along each mark line separates them. */
const SHEET = { w: 210, h: 297 };
const MARK = { gap: 2, len: 5 };

interface Grid {
  w: number;
  h: number;
  cols: number;
  rows: number;
  x: number;
  y: number;
}

function gridFor(layout: BadgeSettings['layout']): Grid {
  const { w, h, cols, rows } = LAYOUTS[layout];
  return { w, h, cols, rows, x: (SHEET.w - cols * w) / 2, y: (SHEET.h - rows * h) / 2 };
}

function CutMarks({ grid }: { grid: Grid }) {
  const xs = Array.from({ length: grid.cols + 1 }, (_, i) => grid.x + i * grid.w);
  const ys = Array.from({ length: grid.rows + 1 }, (_, i) => grid.y + i * grid.h);
  const right = grid.x + grid.cols * grid.w;
  const bottom = grid.y + grid.rows * grid.h;
  const before = (edge: number) => [edge - MARK.gap - MARK.len, edge - MARK.gap];
  const after = (edge: number) => [edge + MARK.gap, edge + MARK.gap + MARK.len];
  return (
    <svg className="cut-marks" viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} aria-hidden="true">
      {xs.map((x) =>
        [before(grid.y), after(bottom)].map(([y1, y2]) => <line key={`v${x}-${y1}`} x1={x} x2={x} y1={y1} y2={y2} />),
      )}
      {ys.map((y) =>
        [before(grid.x), after(right)].map(([x1, x2]) => <line key={`h${y}-${x1}`} x1={x1} x2={x2} y1={y} y2={y} />),
      )}
    </svg>
  );
}

const chunk = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function BadgePreview({ settings, staff, canEdit, onEdit }: Props) {
  const grid = gridFor(settings.layout);
  const sheets = staff.length ? chunk(staff, grid.cols * grid.rows) : [[]];

  return (
    <main className="preview-area">
      <div className="preview-label">
        {staff.length
          ? `${plural(staff.length, 'badge')} · ${plural(sheets.length, 'A4 sheet')} · cut along the marks`
          : 'A4 print preview'}
      </div>

      {sheets.map((members, i) => (
        <div key={i} className="sheet" aria-label={`Sheet ${i + 1} of ${sheets.length}`}>
          <CutMarks grid={grid} />
          {members.length === 0 ? (
            <div className="empty-state">
              <IdCard size={48} strokeWidth={1.25} aria-hidden="true" />
              <p>No staff members yet</p>
              <small>Add a staff member in the sidebar to see their badge here.</small>
            </div>
          ) : (
            <div
              className="badge-grid"
              style={{
                left: `${grid.x}mm`,
                top: `${grid.y}mm`,
                gridTemplateColumns: `repeat(${grid.cols}, ${grid.w}mm)`,
                gridAutoRows: `${grid.h}mm`,
              }}
            >
              {members.map((s) => (
                <div key={s.id} className="badge-wrap">
                  {canEdit && (
                    <button type="button" className="badge-edit-btn" onClick={() => onEdit(s.id)}>
                      <Pencil size={12} aria-hidden="true" /> Edit
                    </button>
                  )}
                  <Badge member={s} settings={settings} />
                </div>
              ))}
            </div>
          )}
          {sheets.length > 1 && <div className="sheet-number">{`${i + 1} / ${sheets.length}`}</div>}
        </div>
      ))}
    </main>
  );
}
