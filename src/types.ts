export interface StaffMember {
  id: number;
  name: string;
  role: string;
  photoSrc: string | null;
}

export interface BadgeSettings {
  nurseryName: string;
  motto: string;
  logoSrc: string | null;
  primaryColor: string;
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
