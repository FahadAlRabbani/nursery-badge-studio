import { Camera, Check, Pencil, RotateCcw, Trash2, UserPlus, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { STAFF_ID_MAX } from '../lib/constants';
import { readAsDataUrl, takeFile } from '../lib/files';
import { prepareCropSource } from '../lib/image';
import type { StaffDraft, StaffMember } from '../types';
import { PhotoCropDialog } from './PhotoCropDialog';

interface Props {
  /** The member being edited, or null when adding a new one. */
  editing: StaffMember | null;
  onSave: (draft: StaffDraft) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

const EMPTY: StaffDraft = { name: '', role: '', photoSrc: null, staffId: '', firstAider: false };

export function StaffForm({ editing, onSave, onCancel, onError }: Props) {
  // In edit mode "Reset" goes back to the member's saved values; in add mode it clears the form.
  const initial: StaffDraft = editing
    ? {
        name: editing.name,
        role: editing.role,
        photoSrc: editing.photoSrc,
        staffId: editing.staffId,
        firstAider: editing.firstAider,
      }
    : EMPTY;

  const [draft, setDraft] = useState<StaffDraft>(initial);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);

  const isDirty = (Object.keys(initial) as (keyof StaffDraft)[]).some((k) => draft[k] !== initial[k]);

  const onPhotoPicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = takeFile(e);
    if (!file) return;
    try {
      // Open the crop dialog; the draft only changes once the user confirms a crop.
      setCropSrc(await prepareCropSource(await readAsDataUrl(file)));
    } catch {
      onError('Could not read photo file');
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      nameRef.current?.focus();
      return;
    }
    onSave({ ...draft, name, role: draft.role.trim(), staffId: draft.staffId.trim() });
  };

  const reset = () => {
    setDraft(initial);
    nameRef.current?.focus();
  };

  return (
    <>
      {cropSrc && (
        <PhotoCropDialog
          src={cropSrc}
          onDone={(photoSrc) => {
            setDraft((d) => ({ ...d, photoSrc }));
            setCropSrc(null);
          }}
          onCancel={() => setCropSrc(null)}
          onError={(m) => {
            onError(m);
            setCropSrc(null);
          }}
        />
      )}
      <form
        ref={formRef}
        className="add-staff-form"
        onSubmit={submit}
        onReset={(e) => {
          e.preventDefault();
          reset();
        }}
      >
        <div className="form-head">
          <span className="form-mode-label">
            {editing ? <Pencil size={14} aria-hidden="true" /> : <UserPlus size={14} aria-hidden="true" />}
            {editing ? `Editing ${editing.name}` : 'New staff member'}
          </span>
          <button type="button" className="btn-icon" onClick={onCancel} title="Close" aria-label="Close form">
            <X size={16} />
          </button>
        </div>

        <div className="photo-row">
          <label className="photo-upload-mini">
            <span className="photo-preview-mini">
              {draft.photoSrc ? <img src={draft.photoSrc} alt="Selected photo" /> : <Camera size={18} aria-hidden="true" />}
            </span>
            <span>{draft.photoSrc ? 'Change photo' : 'Upload photo'}</span>
            <input type="file" accept="image/*" onChange={onPhotoPicked} />
          </label>
          {draft.photoSrc && (
            <button
              type="button"
              className="btn-link-danger"
              onClick={() => setDraft((d) => ({ ...d, photoSrc: null }))}
            >
              <Trash2 size={13} aria-hidden="true" /> Remove photo
            </button>
          )}
        </div>

        <input
          ref={nameRef}
          type="text"
          placeholder="Full name"
          aria-label="Full name"
          value={draft.name}
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Job title (e.g. Nursery Nurse)"
          aria-label="Job title"
          value={draft.role}
          onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
        />
        <div className="form-extras">
          <input
            type="text"
            placeholder="Staff ID (optional)"
            aria-label="Staff ID"
            maxLength={STAFF_ID_MAX}
            value={draft.staffId}
            onChange={(e) => setDraft((d) => ({ ...d, staffId: e.target.value }))}
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.firstAider}
              onChange={(e) => setDraft((d) => ({ ...d, firstAider: e.target.checked }))}
            />
            First aider
          </label>
        </div>

        <div className="form-row">
          <button type="reset" className="btn btn-secondary" disabled={!isDirty} title="Reset form">
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
          <button type="submit" className="btn btn-primary grow">
            <Check size={15} aria-hidden="true" /> {editing ? 'Save changes' : 'Add to badges'}
          </button>
        </div>
      </form>
    </>
  );
}
