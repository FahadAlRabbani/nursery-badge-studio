import { Download, FolderOpen, RotateCcw, ShieldCheck } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { readAsText, takeFile } from '../lib/files';

interface Props {
  onBackup: () => void;
  onRestore: (fileText: string) => void;
  onResetAll: () => void;
  onError: (message: string) => void;
}

export function ProjectSection({ onBackup, onRestore, onResetAll, onError }: Props) {
  const onFilePicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = takeFile(e);
    if (!file) return;
    try {
      onRestore(await readAsText(file));
    } catch {
      onError('Could not read backup file');
    }
  };

  return (
    <section className="sidebar-section project-section">
      <p className="privacy-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>
          <strong>Your data stays on this device.</strong> Nothing is uploaded. Save a backup to keep a copy or move to
          another computer.
        </span>
      </p>
      <div className="button-pair">
        <button type="button" className="btn btn-secondary" onClick={onBackup}>
          <Download size={15} aria-hidden="true" /> Save backup
        </button>
        <label className="btn btn-secondary file-button">
          <FolderOpen size={15} aria-hidden="true" /> Open backup
          <input type="file" accept=".json,application/json" onChange={onFilePicked} />
        </label>
      </div>
      <button type="button" className="btn btn-danger-outline block" onClick={onResetAll}>
        <RotateCcw size={15} aria-hidden="true" /> Reset all settings &amp; staff
      </button>
    </section>
  );
}
