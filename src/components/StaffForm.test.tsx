import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { StaffForm } from './StaffForm';

const PHOTO = 'data:image/png;base64,AAAA';
const member = { id: 7, name: 'Amina Khan', role: 'Room Leader', photoSrc: PHOTO };

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn(); // not implemented in jsdom
});

function setup(editing: typeof member | null = null) {
  const onSave = vi.fn();
  render(<StaffForm editing={editing} onSave={onSave} onCancel={vi.fn()} onError={vi.fn()} />);
  return { onSave, user: userEvent.setup() };
}

const resetButton = () => screen.getByRole('button', { name: /reset/i });

describe('StaffForm', () => {
  it('Reset is disabled until something changes, then clears a new member form', async () => {
    const { user } = setup();
    expect(resetButton()).toHaveProperty('disabled', true);

    await user.type(screen.getByLabelText('Full name'), 'Ben');
    await user.type(screen.getByLabelText('Job title'), 'Cook');
    expect(resetButton()).toHaveProperty('disabled', false);

    await user.click(resetButton());
    expect(screen.getByLabelText<HTMLInputElement>('Full name').value).toBe('');
    expect(screen.getByLabelText<HTMLInputElement>('Job title').value).toBe('');
  });

  it('Remove photo clears the photo but keeps the other fields', async () => {
    const { user, onSave } = setup(member);
    expect(screen.getByAltText('Selected photo')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /remove photo/i }));

    expect(screen.queryByAltText('Selected photo')).toBeNull();
    expect(screen.queryByRole('button', { name: /remove photo/i })).toBeNull();
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(onSave).toHaveBeenCalledWith({ name: 'Amina Khan', role: 'Room Leader', photoSrc: null });
  });

  it('Reset restores the saved values (including the photo) when editing', async () => {
    const { user } = setup(member);
    await user.click(screen.getByRole('button', { name: /remove photo/i }));
    await user.clear(screen.getByLabelText('Full name'));
    await user.type(screen.getByLabelText('Full name'), 'Someone Else');

    await user.click(resetButton());

    expect(screen.getByLabelText<HTMLInputElement>('Full name').value).toBe('Amina Khan');
    expect(screen.getByAltText<HTMLImageElement>('Selected photo').src).toBe(PHOTO);
  });

  it('does not save without a name', async () => {
    const { user, onSave } = setup();
    await user.click(screen.getByRole('button', { name: /add to badges/i }));
    expect(onSave).not.toHaveBeenCalled();
  });
});
