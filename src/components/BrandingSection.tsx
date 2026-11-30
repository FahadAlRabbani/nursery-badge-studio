import { ImagePlus, RotateCcw, School, Trash2, Type } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { DEFAULT_DATA, SIZE_LIMITS } from '../lib/constants';
import { readAsDataUrl, takeFile } from '../lib/files';
import { prepareLogo } from '../lib/image';
import type { BadgeSettings } from '../types';
import { SizeControl } from './SizeControl';

interface Props {
  settings: BadgeSettings;
  onChange: (patch: Partial<BadgeSettings>) => void;
  onError: (message: string) => void;
}

export function BrandingSection({ settings, onChange, onError }: Props) {
  const onLogoPicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = takeFile(e);
    if (!file) return;
    try {
      // Shrink to print size so large logos don't bloat the saved draft.
      onChange({ logoSrc: await prepareLogo(await readAsDataUrl(file)) });
    } catch {
      onError('Could not read logo file');
    }
  };

  return (
    <>
      <section className="sidebar-section">
        <h2 className="section-title">
          <School size={15} aria-hidden="true" /> Nursery branding
        </h2>

        <div className="field">
          <label htmlFor="nurseryName">Nursery Name</label>
          <input
            id="nurseryName"
            type="text"
            value={settings.nurseryName}
            placeholder="e.g. Lote Tree Nursery"
            onChange={(e) => onChange({ nurseryName: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="nurseryMotto">Motto / Tagline</label>
          <input
            id="nurseryMotto"
            type="text"
            value={settings.motto}
            placeholder="Your nursery motto…"
            onChange={(e) => onChange({ motto: e.target.value })}
          />
        </div>

        <div className="field">
          <span className="field-label">Logo</span>
          <label className="logo-drop">
            {settings.logoSrc ? (
              <img src={settings.logoSrc} alt="Nursery logo" />
            ) : (
              <span className="logo-drop-icon" aria-hidden="true">
                <ImagePlus size={20} />
              </span>
            )}
            <span className="logo-drop-text">
              <strong>{settings.logoSrc ? 'Change logo' : 'Upload logo'}</strong>
              PNG with a transparent background works best
            </span>
            <input type="file" accept="image/*" onChange={onLogoPicked} />
          </label>
          {settings.logoSrc && (
            <button type="button" className="btn-link-danger" onClick={() => onChange({ logoSrc: null })}>
              <Trash2 size={13} aria-hidden="true" /> Remove logo
            </button>
          )}
        </div>

        <div className="field">
          <div className="field-label-row">
            <span className="field-label">Logo size (mm)</span>
            <button
              type="button"
              className="btn-icon"
              title="Reset logo size"
              aria-label="Reset logo size"
              onClick={() => onChange({ logoSizeMm: DEFAULT_DATA.logoSizeMm })}
            >
              <RotateCcw size={14} />
            </button>
          </div>
          <SizeControl
            label="Logo"
            {...SIZE_LIMITS.logoSizeMm}
            value={settings.logoSizeMm}
            onChange={(logoSizeMm) => onChange({ logoSizeMm })}
          />
        </div>
      </section>

      <section className="sidebar-section">
        <div className="section-title-row">
          <h2 className="section-title">
            <Type size={15} aria-hidden="true" /> Text sizes (pt)
          </h2>
          <button
            type="button"
            className="btn-icon"
            title="Reset text sizes"
            aria-label="Reset text sizes"
            onClick={() =>
              onChange({
                nameSizePt: DEFAULT_DATA.nameSizePt,
                roleSizePt: DEFAULT_DATA.roleSizePt,
                sublabelSizePt: DEFAULT_DATA.sublabelSizePt,
              })
            }
          >
            <RotateCcw size={14} />
          </button>
        </div>
        <div className="size-stack">
          <SizeControl
            label="Name"
            {...SIZE_LIMITS.nameSizePt}
            value={settings.nameSizePt}
            onChange={(nameSizePt) => onChange({ nameSizePt })}
          />
          <SizeControl
            label="Role"
            {...SIZE_LIMITS.roleSizePt}
            value={settings.roleSizePt}
            onChange={(roleSizePt) => onChange({ roleSizePt })}
          />
          <SizeControl
            label="Sublabel"
            {...SIZE_LIMITS.sublabelSizePt}
            value={settings.sublabelSizePt}
            onChange={(sublabelSizePt) => onChange({ sublabelSizePt })}
          />
        </div>
      </section>
    </>
  );
}
