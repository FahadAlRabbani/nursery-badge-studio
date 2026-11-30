import { useEffect, useState } from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Slider plus number box. The box only commits in-range values while typing and clamps on blur. */
export function SizeControl({ label, value, min, max, step, onChange }: Props) {
  const [text, setText] = useState(String(value));

  useEffect(() => setText(String(value)), [value]);

  const commitTyped = (raw: string) => {
    setText(raw);
    const n = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(n) && n >= min && n <= max) onChange(n);
  };

  const commitOnBlur = () => {
    const n = Number(text);
    const next = text.trim() === '' || !Number.isFinite(n) ? value : clamp(n, min, max);
    onChange(next);
    setText(String(next));
  };

  return (
    <div className="size-row">
      <span className="size-label">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={`${label} slider`}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <input
        type="number"
        className="size-number"
        min={min}
        max={max}
        step={step}
        value={text}
        aria-label={label}
        onChange={(e) => commitTyped(e.target.value)}
        onBlur={commitOnBlur}
      />
    </div>
  );
}
