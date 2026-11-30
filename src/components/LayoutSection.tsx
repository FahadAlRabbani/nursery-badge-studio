import { LayoutTemplate } from 'lucide-react';
import { LAYOUTS } from '../lib/constants';
import type { BadgeLayout } from '../types';
import { SidebarSection } from './SidebarSection';

interface Props {
  layout: BadgeLayout;
  onChange: (layout: BadgeLayout) => void;
}

const OPTIONS = Object.entries(LAYOUTS) as [BadgeLayout, (typeof LAYOUTS)[BadgeLayout]][];

/** Small schematic of a layout: header bar, photo block and text lines. */
function Thumb({ layout }: { layout: BadgeLayout }) {
  return (
    <span className={`layout-thumb layout-thumb--${layout}`} aria-hidden="true">
      <span className="lt-header" />
      <span className="lt-body">
        <span className="lt-photo" />
        <span className="lt-lines">
          <span />
          <span />
          <span />
        </span>
      </span>
    </span>
  );
}

export function LayoutSection({ layout, onChange }: Props) {
  return (
    <SidebarSection id="layout" title="Badge layout" icon={LayoutTemplate}>
      <div className="layout-options" role="radiogroup" aria-label="Badge layout">
        {OPTIONS.map(([key, info]) => (
          <label key={key} className={'layout-option' + (key === layout ? ' active' : '')}>
            <input
              type="radio"
              name="badge-layout"
              value={key}
              checked={key === layout}
              onChange={() => onChange(key)}
            />
            <Thumb layout={key} />
            <span className="layout-name">{info.name}</span>
            <span className="layout-meta">{info.cols * info.rows} per A4</span>
          </label>
        ))}
      </div>
    </SidebarSection>
  );
}
