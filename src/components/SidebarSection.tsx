import { ChevronRight, type LucideIcon } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

interface Props {
  /** Stable key used to remember whether the section is open. */
  id: string;
  title: string;
  icon: LucideIcon;
  /** Small extra next to the title, e.g. a count. */
  badge?: ReactNode;
  /** Buttons shown at the right of the header, e.g. a reset icon. */
  actions?: ReactNode;
  defaultOpen?: boolean;
  grow?: boolean;
  children: ReactNode;
}

const storageKey = (id: string) => `nbs.section.${id}`;

function readOpen(id: string, fallback: boolean) {
  try {
    const v = localStorage.getItem(storageKey(id));
    return v === null ? fallback : v === '1';
  } catch {
    return fallback;
  }
}

/** Collapsible sidebar section. Content stays mounted while collapsed, so half-filled forms survive. */
export function SidebarSection({ id, title, icon: Icon, badge, actions, defaultOpen = true, grow, children }: Props) {
  const [open, setOpen] = useState(() => readOpen(id, defaultOpen));
  const bodyId = useId();

  const toggle = () => {
    const next = !open;
    setOpen(next);
    try {
      localStorage.setItem(storageKey(id), next ? '1' : '0');
    } catch {
      /* remembering is optional */
    }
  };

  return (
    <section className={'sidebar-section' + (grow && open ? ' grow' : '') + (open ? '' : ' collapsed')}>
      <div className="section-header">
        <h2 className="section-title">
          <button type="button" className="section-toggle" aria-expanded={open} aria-controls={bodyId} onClick={toggle}>
            <ChevronRight size={15} className="chevron" aria-hidden="true" />
            <Icon size={15} aria-hidden="true" />
            {title}
            {badge}
          </button>
        </h2>
        {open && actions}
      </div>
      <div id={bodyId} className="section-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}
