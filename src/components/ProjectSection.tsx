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
    // Pinned to the bottom of the sidebar so backup and reset are always one click away.
    <footer className="sidebar-footer">
      <p
        className="privacy-note"
        title="Nothing is uploaded. Save a backup to keep a copy or move to another computer."
      >
        <ShieldCheck size={15} aria-hidden="true" />
        <span>
          <strong>Your data stays on this device.</strong> Nothing is uploaded.
        </span>
      </p>
      <div className="footer-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBackup} title="Download a backup file">
          <Download size={14} aria-hidden="true" /> Backup
        </button>
        <label className="btn btn-secondary btn-sm file-button" title="Restore from a backup file">
          <FolderOpen size={14} aria-hidden="true" /> Restore
          <input type="file" accept=".json,application/json" onChange={onFilePicked} />
        </label>
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={onResetAll}
          title="Reset all settings & staff"
          aria-label="Reset all settings & staff"
        >
          <RotateCcw size={14} aria-hidden="true" /> Reset all
        </button>
      </div>
    </footer>
  );
}
