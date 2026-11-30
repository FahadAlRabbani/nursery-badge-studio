import { useEffect, useState } from 'react';
import { loadDraft, type LoadResult } from './lib/storage';
import { Studio } from './Studio';

/** Loads the saved draft from IndexedDB, then shows the editor. */
export default function App() {
  const [initial, setInitial] = useState<LoadResult | null>(null);

  useEffect(() => {
    let active = true;
    loadDraft().then((result) => {
      if (active) setInitial(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return initial ? <Studio initial={initial} /> : <div className="app-loading">Loading…</div>;
}
