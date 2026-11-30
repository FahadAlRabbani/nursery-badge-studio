import { describe, expect, it } from 'vitest';
import { contrast, isLightColour, textOn, themeVars } from './color';

describe('colour contrast', () => {
  it('uses white text on dark colours and dark text on light ones', () => {
    expect(textOn('#2e7d32')).toBe('#ffffff');
    expect(textOn('#1565c0')).toBe('#ffffff');
    expect(textOn('#ffeb3b')).toBe('#1a1a1a');
    expect(textOn('#ffffff')).toBe('#1a1a1a');
    expect(isLightColour('#ffeb3b')).toBe(true);
    expect(isLightColour('#2e7d32')).toBe(false);
  });

  it('keeps name and role text readable on white even for a pale theme colour', () => {
    const vars = themeVars('#fff59d') as Record<string, string>;
    expect(contrast(vars['--primary-dark'], '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars['--primary-mid'], '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });

  it('computes WCAG contrast', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrast('#777777', '#777777')).toBeCloseTo(1);
  });
});
