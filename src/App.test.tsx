import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const db = new Map<string, unknown>();
vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key: string) => db.get(key)),
  set: vi.fn(async (key: string, value: unknown) => void db.set(key, value)),
}));

const { default: App } = await import('./App');

const DRAFT_KEY = 'nursery-badge-studio.draft';

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  db.clear();
  localStorage.clear();
});

const savedDraft = () => db.get(DRAFT_KEY) as { nurseryName: string; staff: { name: string }[] } | undefined;
const staffNames = () => screen.queryAllByRole('listitem').map((li) => within(li).getByRole('strong').textContent);

async function addStaff(user: ReturnType<typeof userEvent.setup>, name: string) {
  // The first time it's the larger "Add your first staff member" button.
  await user.click(screen.getByRole('button', { name: /add (your first )?staff member/i }));
  await user.type(screen.getByLabelText('Full name'), name);
  await user.click(screen.getByRole('button', { name: /add to badges/i }));
}

async function renderApp() {
  const user = userEvent.setup();
  render(<App />);
  const nurseryName = await screen.findByLabelText<HTMLInputElement>('Nursery Name');
  return { user, nurseryName };
}

describe('App', () => {
  it('shows a first-staff prompt when the list is empty', async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole('button', { name: /add your first staff member/i }));
    await user.type(screen.getByLabelText('Full name'), 'Amina');
    await user.click(screen.getByRole('button', { name: /add to badges/i }));

    expect(screen.queryByRole('button', { name: /add your first staff member/i })).toBeNull();
    expect(screen.getByRole('button', { name: /^add staff member$/i })).toBeTruthy();
  });

  it('switching layout re-flows the A4 sheets', async () => {
    const { user } = await renderApp();
    for (const name of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']) await addStaff(user, name);
    expect(screen.getByText('10 badges · 1 A4 sheet · cut along the marks')).toBeTruthy();

    await user.click(screen.getByRole('radio', { name: /portrait/i }));
    expect(screen.getByText('10 badges · 2 A4 sheets · cut along the marks')).toBeTruthy();
    expect(document.querySelectorAll('.badge--portrait')).toHaveLength(10);
    await waitFor(() => expect(db.get(DRAFT_KEY)).toMatchObject({ layout: 'portrait' }));
  });

  it('collapses a sidebar section and remembers it', async () => {
    const { user } = await renderApp();
    const toggle = screen.getByRole('button', { name: /nursery branding/i });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    await user.click(toggle);

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    // Content stays mounted (so half-typed values survive) but sits inside the hidden body.
    expect(screen.getByLabelText('Nursery Name').closest('[hidden]')).not.toBeNull();
    expect(localStorage.getItem('nbs.section.branding')).toBe('0');
  });

  it('adds staff and autosaves', async () => {
    const { user, nurseryName } = await renderApp();
    await user.clear(nurseryName);
    await user.type(nurseryName, 'Lote Tree');
    await addStaff(user, 'Amina');
    await addStaff(user, 'Ben');

    expect(screen.getAllByText('Lote Tree')).toHaveLength(2); // one per badge
    expect(screen.getByText(/2 badges · 1 A4 sheet/)).toBeTruthy();
    await waitFor(() => expect(savedDraft()?.staff).toHaveLength(2));
  });

  it('Reset all asks first, clears everything, and can be undone', async () => {
    const { user, nurseryName } = await renderApp();
    await user.clear(nurseryName);
    await user.type(nurseryName, 'Lote Tree');
    await addStaff(user, 'Amina');

    await user.click(screen.getByRole('button', { name: /reset all settings/i }));
    const dialog = screen.getByRole('dialog', { name: 'Reset everything?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(nurseryName.value).toBe('Lote Tree');

    await user.click(screen.getByRole('button', { name: /reset all settings/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset all' }));
    expect(nurseryName.value).toBe('Your Nursery');
    expect(screen.getByText('No staff members yet')).toBeTruthy();
    await waitFor(() => expect(savedDraft()).toMatchObject({ nurseryName: 'Your Nursery', staff: [] }));

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(nurseryName.value).toBe('Lote Tree');
    expect(staffNames()).toEqual(['Amina']);
  });

  it('removing a staff member can be undone and returns them to the same place', async () => {
    const { user } = await renderApp();
    await addStaff(user, 'Amina');
    await addStaff(user, 'Ben');
    await addStaff(user, 'Cara');

    await user.click(screen.getByRole('button', { name: 'Remove Ben' }));
    expect(staffNames()).toEqual(['Amina', 'Cara']);
    expect(screen.getByText('Removed Ben')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(staffNames()).toEqual(['Amina', 'Ben', 'Cara']);
  });

  it('restores from a backup file and rejects other files', async () => {
    const { user, nurseryName } = await renderApp();
    const input = screen.getByTitle('Restore from a backup file').querySelector('input')!;

    await user.upload(input, new File(['{"hello":1}'], 'other.json', { type: 'application/json' }));
    expect(await screen.findByText('That file is not a badge backup')).toBeTruthy();

    const backup = {
      app: 'nursery-badge-studio',
      version: 1,
      data: { nurseryName: 'From Backup', staff: [{ id: 1, name: 'Dee', role: 'Cook', photoSrc: null }], nextId: 2 },
    };
    await user.upload(input, new File([JSON.stringify(backup)], 'b.json', { type: 'application/json' }));

    await waitFor(() => expect(nurseryName.value).toBe('From Backup'));
    expect(staffNames()).toEqual(['Dee']);
    expect(screen.getByText('Opened backup: 1 staff member')).toBeTruthy();
  });

  it('loads a previously saved draft', async () => {
    db.set(DRAFT_KEY, {
      nurseryName: 'Saved Nursery',
      staff: [{ id: 1, name: 'Cara', role: 'Cook', photoSrc: null }],
      nextId: 2,
    });
    render(<App />);

    expect(await screen.findByDisplayValue('Saved Nursery')).toBeTruthy();
    expect(screen.getByText('Draft restored')).toBeTruthy();
    expect(staffNames()).toEqual(['Cara']);
  });
});
