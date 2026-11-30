import { IdCard, Pencil, UserRound } from 'lucide-react';
import type { BadgeSettings, StaffMember } from '../types';

interface Props {
  settings: BadgeSettings;
  staff: StaffMember[];
  canEdit: boolean;
  onEdit: (id: number) => void;
}

/* A4 sheet layout, all in mm. Badges are ISO ID-1 card size and sit edge to edge,
   so one straight cut along each mark line separates them. */
const SHEET = { w: 210, h: 297 };
const BADGE = { w: 85.6, h: 54 };
const COLS = 2;
const ROWS = 5;
const PER_SHEET = COLS * ROWS;
const GRID = { w: COLS * BADGE.w, h: ROWS * BADGE.h };
const ORIGIN = { x: (SHEET.w - GRID.w) / 2, y: (SHEET.h - GRID.h) / 2 };
const MARK = { gap: 2, len: 5 };

const xs = Array.from({ length: COLS + 1 }, (_, i) => ORIGIN.x + i * BADGE.w);
const ys = Array.from({ length: ROWS + 1 }, (_, i) => ORIGIN.y + i * BADGE.h);
const right = ORIGIN.x + GRID.w;
const bottom = ORIGIN.y + GRID.h;

function CutMarks() {
  const before = (edge: number) => [edge - MARK.gap - MARK.len, edge - MARK.gap];
  const after = (edge: number) => [edge + MARK.gap, edge + MARK.gap + MARK.len];
  return (
    <svg className="cut-marks" viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} aria-hidden="true">
      {xs.map((x) =>
        [before(ORIGIN.y), after(bottom)].map(([y1, y2]) => <line key={`v${x}-${y1}`} x1={x} x2={x} y1={y1} y2={y2} />),
      )}
      {ys.map((y) =>
        [before(ORIGIN.x), after(right)].map(([x1, x2]) => <line key={`h${y}-${x1}`} x1={x1} x2={x2} y1={y} y2={y} />),
      )}
    </svg>
  );
}

function Badge({ member, settings }: { member: StaffMember; settings: BadgeSettings }) {
  return (
    <div className="badge" style={settings.logoSrc ? { backgroundImage: `url("${settings.logoSrc}")` } : undefined}>
      <div className="badge-header">
        <div className="badge-nursery-name">{settings.nurseryName || 'Your Nursery'}</div>
        {settings.motto && <div className="badge-motto">{settings.motto}</div>}
      </div>
      <div className="badge-body">
        <div className="badge-photo">
          {member.photoSrc ? (
            <img src={member.photoSrc} alt={member.name} />
          ) : (
            <UserRound className="no-photo" strokeWidth={1.25} aria-hidden="true" />
          )}
        </div>
        <div className="badge-info">
          <div className="badge-name">{member.name}</div>
          <div className="badge-divider" />
          <div className="badge-role">{member.role}</div>
          <div className="badge-sublabel">STAFF MEMBER</div>
        </div>
      </div>
    </div>
  );
}

const chunk = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

export function BadgePreview({ settings, staff, canEdit, onEdit }: Props) {
  const sheets = staff.length ? chunk(staff, PER_SHEET) : [[]];

  return (
    <main className="preview-area">
      <div className="preview-label">
        {staff.length
          ? `${staff.length} badge${staff.length === 1 ? '' : 's'} · ${sheets.length} A4 sheet${sheets.length === 1 ? '' : 's'} · cut along the marks`
          : 'A4 print preview'}
      </div>

      {sheets.map((members, i) => (
        <div key={i} className="sheet" aria-label={`Sheet ${i + 1} of ${sheets.length}`}>
          <CutMarks />
          {members.length === 0 ? (
            <div className="empty-state">
              <IdCard size={48} strokeWidth={1.25} aria-hidden="true" />
              <p>No staff members yet</p>
              <small>Add a staff member in the sidebar to see their badge here.</small>
            </div>
          ) : (
            <div className="badge-grid" style={{ left: `${ORIGIN.x}mm`, top: `${ORIGIN.y}mm` }}>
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
