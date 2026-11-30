import type { ChangeEvent } from 'react';

function read(file: File, as: 'dataUrl' | 'text'): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    if (as === 'dataUrl') reader.readAsDataURL(file);
    else reader.readAsText(file);
  });
}

export const readAsDataUrl = (file: File) => read(file, 'dataUrl');
export const readAsText = (file: File) => read(file, 'text');

/**
 * Takes the chosen file from a file input and clears the input,
 * so picking the same file again (e.g. after removing it) still fires onChange.
 */
export function takeFile(event: ChangeEvent<HTMLInputElement>): File | null {
  const file = event.target.files?.[0] ?? null;
  event.target.value = '';
  return file;
}
