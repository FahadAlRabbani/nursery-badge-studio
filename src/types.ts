export interface StaffMember {
  id: number;
  name: string;
  role: string;
  photoSrc: string | null;
  /** Optional, printed on the badge when set. */
  staffId: string;
  /** Adds a "First Aider" marker to the badge. */
  firstAider: boolean;
}

export type BadgeLayout = 'landscape-left' | 'landscape-right' | 'portrait';

export interface BadgeSettings {
  nurseryName: string;
  motto: string;
  logoSrc: string | null;
  primaryColor: string;
  layout: BadgeLayout;
  logoSizeMm: number;
  nameSizePt: number;
  roleSizePt: number;
  sublabelSizePt: number;
}

export interface AppData extends BadgeSettings {
  staff: StaffMember[];
  nextId: number;
}

export type StaffDraft = Omit<StaffMember, 'id'>;
