import { FileSpreadsheet, Pencil, Plus, Trash2, UserPlus, UserRound, Users } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { parseStaffCsv } from '../lib/csv';
import { readAsText, takeFile } from '../lib/files';
import type { StaffDraft, StaffMember } from '../types';
import { SidebarSection } from './SidebarSection';
import { StaffForm } from './StaffForm';
import type { ToastInput } from './Toasts';

interface Props {
  staff: StaffMember[];
  formOpen: boolean;
  editing: StaffMember | null;
  onOpenNew: () => void;
  onEdit: (id: number) => void;
  onRemove: (id: number) => void;
  onSave: (draft: StaffDraft) => void;
  onCloseForm: () => void;
  onImport: (drafts: StaffDraft[]) => void;
  onNotify: (toast: ToastInput) => void;
}

export function StaffSection(props: Props) {
  const { staff, formOpen, editing, onOpenNew, onEdit, onRemove, onSave, onCloseForm, onImport, onNotify } = props;
  const notifyError = (message: string) => onNotify({ message, tone: 'error' });
  const isEmpty = staff.length === 0;

  const onCsvPicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = takeFile(e);
    if (!file) return;
    try {
      const result = parseStaffCsv(await readAsText(file));
      if (!result.ok) {
        notifyError(result.error);
        return;
      }
      onImport(result.staff);
    } catch {
      notifyError('Could not read CSV file');
    }
  };

  return (
    <SidebarSection
      id="staff"
      title="Staff members"
      icon={Users}
      grow
      badge={!isEmpty && <span className="count-pill">{staff.length}</span>}
    >
      {!isEmpty && (
        <ul className="staff-list">
          {staff.map((s) => (
            <li key={s.id} className="staff-item">
              <span className="staff-thumb">
                {s.photoSrc ? <img src={s.photoSrc} alt="" /> : <UserRound size={16} aria-hidden="true" />}
              </span>
              <span className="staff-item-info">
                <strong>{s.name}</strong>
                <span>
                  {s.role}
                  {s.staffId && ` · ${s.staffId}`}
                </span>
              </span>
              {s.firstAider && (
                <span className="first-aid-dot" title="First aider" aria-label="First aider">
                  +
                </span>
              )}
              <button
                type="button"
                className="btn-icon"
                title="Edit"
                aria-label={`Edit ${s.name}`}
                disabled={formOpen}
                onClick={() => onEdit(s.id)}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                title="Remove"
                aria-label={`Remove ${s.name}`}
                onClick={() => onRemove(s.id)}
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {formOpen ? (
        // key remounts the form so its fields start from the right member
        <StaffForm
          key={editing?.id ?? 'new'}
          editing={editing}
          onSave={onSave}
          onCancel={onCloseForm}
          onError={notifyError}
        />
      ) : isEmpty ? (
        <button type="button" className="first-staff-cta" onClick={onOpenNew}>
          <span className="cta-icon" aria-hidden="true">
            <UserPlus size={20} />
          </span>
          <span className="cta-text">
            <strong>Add your first staff member</strong>
            Name, job title and a photo. Their badge appears straight away.
          </span>
        </button>
      ) : (
        <button type="button" className="btn btn-primary block" onClick={onOpenNew}>
          <Plus size={16} aria-hidden="true" /> Add staff member
        </button>
      )}

      <label className="btn btn-secondary block file-button">
        <FileSpreadsheet size={16} aria-hidden="true" /> {isEmpty ? 'Or import staff from CSV' : 'Import staff from CSV'}
        <input type="file" accept=".csv,text/csv" onChange={onCsvPicked} />
      </label>
      <p className="hint-text">
        Columns: <strong>name</strong>, <strong>role</strong>, and optional <strong>photo_url</strong>,{' '}
        <strong>staff_id</strong>, <strong>first_aider</strong> (yes/no).
      </p>
    </SidebarSection>
  );
}
