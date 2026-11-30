import { useEffect, useState, type CSSProperties } from 'react';
import { BadgePreview } from './components/BadgePreview';
import { BrandingSection, TextSizeSection } from './components/BrandingSection';
import { ColourSection } from './components/ColourSection';
import { ConfirmDialog, type ConfirmRequest } from './components/ConfirmDialog';
import { LayoutSection } from './components/LayoutSection';
import { ProjectSection } from './components/ProjectSection';
import { StaffSection } from './components/StaffSection';
import { ToastRegion, useToasts } from './components/Toasts';
import { TopBar, type SaveState } from './components/TopBar';
import { DEFAULT_DATA, DEFAULT_ROLE } from './lib/constants';
import { themeVars } from './lib/color';
import { downloadProject, parseProject } from './lib/project';
import { saveDraft, type LoadResult } from './lib/storage';
import type { AppData, BadgeSettings, StaffDraft } from './types';

const INITIAL_SAVE: Record<LoadResult['status'], SaveState> = {
  none: { kind: 'idle', message: 'Ready' },
  loaded: { kind: 'saved', message: 'Draft restored' },
  invalid: { kind: 'error', message: 'Saved draft was unreadable' },
  unavailable: { kind: 'error', message: 'Saving unavailable in this browser' },
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The badge editor. Rendered by App once the saved draft has loaded. */
export function Studio({ initial }: { initial: LoadResult }) {
  const [data, setData] = useState<AppData>(initial.data);
  const [save, setSave] = useState<SaveState>(INITIAL_SAVE[initial.status]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);
  const { toasts, notify, dismiss } = useToasts();

  const notifyError = (message: string) => notify({ message, tone: 'error' });

  // Debounced autosave; skipped until something changes so the restored status stays visible.
  useEffect(() => {
    if (data === initial.data) return;
    setSave({ kind: 'saving', message: 'Saving…' });
    let superseded = false;
    const timer = setTimeout(async () => {
      const ok = await saveDraft(data);
      if (superseded) return; // a newer save will report its own status
      setSave(ok ? { kind: 'saved', message: 'Saved' } : { kind: 'error', message: 'Not saved: storage full' });
    }, 250);
    return () => {
      superseded = true;
      clearTimeout(timer);
    };
  }, [data, initial.data]);

  /** Replaces all data and offers an Undo back to what was there before. */
  const replaceAllWithUndo = (next: AppData, message: string) => {
    const previous = data;
    closeForm();
    setData(next);
    notify({ message, tone: 'success', action: { label: 'Undo', run: () => setData(previous) } });
  };

  const updateSettings = (patch: Partial<BadgeSettings>) => setData((d) => ({ ...d, ...patch }));

  const openNew = () => {
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (id: number) => {
    setEditingId(id);
    setFormOpen(true);
  };

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
  }

  const saveStaff = (draft: StaffDraft) => {
    const member = { ...draft, role: draft.role || DEFAULT_ROLE };
    setData((d) =>
      editingId !== null
        ? { ...d, staff: d.staff.map((s) => (s.id === editingId ? { ...s, ...member } : s)) }
        : { ...d, staff: [...d.staff, { id: d.nextId, ...member }], nextId: d.nextId + 1 },
    );
    closeForm();
  };

  const removeStaff = (id: number) => {
    const index = data.staff.findIndex((s) => s.id === id);
    if (index < 0) return;
    const removed = data.staff[index];
    if (id === editingId) closeForm();
    setData((d) => ({ ...d, staff: d.staff.filter((s) => s.id !== id) }));
    notify({
      message: `Removed ${removed.name}`,
      action: {
        label: 'Undo',
        // Put the member back in the same place without touching other changes made since.
        run: () =>
          setData((d) =>
            d.staff.some((s) => s.id === id)
              ? d
              : { ...d, staff: [...d.staff.slice(0, index), removed, ...d.staff.slice(index)] },
          ),
      },
    });
  };

  const importStaff = (drafts: StaffDraft[]) => {
    setData((d) => ({
      ...d,
      staff: [...d.staff, ...drafts.map((s, i) => ({ id: d.nextId + i, ...s }))],
      nextId: d.nextId + drafts.length,
    }));
    notify({ message: `Imported ${plural(drafts.length, 'staff member')}`, tone: 'success' });
  };

  const resetAll = () =>
    setConfirm({
      title: 'Reset everything?',
      message: `This clears the nursery name, logo, colour, sizes and ${plural(data.staff.length, 'staff member')}. You can undo straight afterwards.`,
      confirmLabel: 'Reset all',
      // New object (not DEFAULT_DATA itself) so autosave always sees a change and overwrites the stored draft.
      onConfirm: () => replaceAllWithUndo({ ...DEFAULT_DATA }, 'Everything was reset'),
    });

  const restoreBackup = (text: string) => {
    let restored: AppData;
    try {
      restored = parseProject(text);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Could not open backup');
      return;
    }
    replaceAllWithUndo(restored, `Opened backup: ${plural(restored.staff.length, 'staff member')}`);
  };

  const exportPdf = () => {
    const originalTitle = document.title;
    const slug = (data.nurseryName || 'nursery').trim().toLowerCase().replace(/\s+/g, '-');
    document.title = `${slug}-badges`;
    notify({ message: 'Choose "Save as PDF" as the printer, with margins set to None' });
    window.print();
    document.title = originalTitle;
  };

  const cssVars = {
    ...themeVars(data.primaryColor),
    '--logo-size': `${data.logoSizeMm}mm`,
    '--name-size': `${data.nameSizePt}pt`,
    '--role-size': `${data.roleSizePt}pt`,
    '--sublabel-size': `${data.sublabelSizePt}pt`,
  } as CSSProperties;

  const editing = editingId !== null ? (data.staff.find((s) => s.id === editingId) ?? null) : null;

  return (
    <div className="app" style={cssVars}>
      <TopBar save={save} onExportPdf={exportPdf} />
      <div className="app-body">
        <aside className="sidebar">
          <div className="sidebar-scroll">
          <BrandingSection settings={data} onChange={updateSettings} onError={notifyError} />
          <LayoutSection layout={data.layout} onChange={(layout) => updateSettings({ layout })} />
          <ColourSection color={data.primaryColor} onChange={(primaryColor) => updateSettings({ primaryColor })} />
          <TextSizeSection settings={data} onChange={updateSettings} />
          <StaffSection
            staff={data.staff}
            formOpen={formOpen}
            editing={editing}
            onOpenNew={openNew}
            onEdit={openEdit}
            onRemove={removeStaff}
            onSave={saveStaff}
            onCloseForm={closeForm}
            onImport={importStaff}
            onNotify={notify}
          />
          </div>
          <ProjectSection
            onBackup={() => downloadProject(data)}
            onRestore={restoreBackup}
            onResetAll={resetAll}
            onError={notifyError}
          />
        </aside>
        <BadgePreview settings={data} staff={data.staff} canEdit={!formOpen} onEdit={openEdit} />
      </div>
      {confirm && <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />}
      <ToastRegion toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
