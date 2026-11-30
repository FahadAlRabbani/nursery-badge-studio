import { Check, Info, Palette } from 'lucide-react';
import { isLightColour, textOn } from '../lib/color';
import { THEMES } from '../lib/constants';

interface Props {
  color: string;
  onChange: (hex: string) => void;
}

export function ColourSection({ color, onChange }: Props) {
  return (
    <section className="sidebar-section">
      <h2 className="section-title">
        <Palette size={15} aria-hidden="true" /> Badge colour
      </h2>

      <div className="theme-swatches">
        {THEMES.map((t) => (
          <button
            key={t.hex}
            type="button"
            className={'swatch' + (t.hex === color ? ' active' : '')}
            style={{ background: t.hex, color: textOn(t.hex) }}
            title={t.name}
            aria-label={t.name}
            aria-pressed={t.hex === color}
            onClick={() => onChange(t.hex)}
          >
            {t.hex === color && <Check size={14} strokeWidth={3} aria-hidden="true" />}
          </button>
        ))}
      </div>

      <label className="custom-color-row">
        <input type="color" value={color} onChange={(e) => onChange(e.target.value)} />
        <span>Custom colour</span>
        <code>{color.toUpperCase()}</code>
      </label>

      {isLightColour(color) && (
        <p className="hint">
          <Info size={14} aria-hidden="true" />
          Light colour: badge header text switches to dark so it stays readable.
        </p>
      )}
    </section>
  );
}
