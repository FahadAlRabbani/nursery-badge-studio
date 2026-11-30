import { Check, CircleAlert, FileDown, LoaderCircle, Printer, Sprout } from 'lucide-react';

export type SaveState = { kind: 'idle' | 'saving' | 'saved' | 'error'; message: string };

interface Props {
  save: SaveState;
  onExportPdf: () => void;
}

const SAVE_ICON = { idle: null, saving: LoaderCircle, saved: Check, error: CircleAlert };

export function TopBar({ save, onExportPdf }: Props) {
  const SaveIcon = SAVE_ICON[save.kind];
  return (
    <header className="top-bar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Sprout size={20} />
        </span>
        <h1>NurseryBadge Studio</h1>
        <span className="brand-tagline">Staff badges for your nursery</span>
      </div>
      <div className="top-bar-actions">
        <span className={`save-status save-${save.kind}`} role="status">
          {SaveIcon && <SaveIcon size={14} aria-hidden="true" className={save.kind === 'saving' ? 'spin' : ''} />}
          {save.message}
        </span>
        <button type="button" className="btn btn-on-primary-outline" onClick={onExportPdf}>
          <FileDown size={16} aria-hidden="true" /> Save as PDF
        </button>
        <button type="button" className="btn btn-on-primary" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Print
        </button>
      </div>
    </header>
  );
}
