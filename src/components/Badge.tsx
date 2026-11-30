import { UserRound } from 'lucide-react';
import type { BadgeSettings, StaffMember } from '../types';

/** The standard first-aid sign: white cross on green. */
function FirstAidMark() {
  return (
    <span className="badge-first-aider">
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <rect width="10" height="10" rx="1.5" fill="#00843d" />
        <path d="M4 2h2v2h2v2H6v2H4V6H2V4h2z" fill="#fff" />
      </svg>
      FIRST AIDER
    </span>
  );
}

export function Badge({ member, settings }: { member: StaffMember; settings: BadgeSettings }) {
  return (
    <div
      className={`badge badge--${settings.layout}`}
      style={settings.logoSrc ? { backgroundImage: `url("${settings.logoSrc}")` } : undefined}
    >
      <div className="badge-header">
        <div className="badge-nursery-name">{settings.nurseryName || 'Your Nursery'}</div>
        {settings.motto && <div className="badge-motto">{settings.motto}</div>}
      </div>
      <div className="badge-body">
        <div className="badge-photo">
          {member.photoSrc ? (
            <img src={member.photoSrc} alt={member.name} />
          ) : (
            <UserRound className="no-photo" strokeWidth={1.25} aria-hidden="true" />
          )}
        </div>
        <div className="badge-info">
          <div className="badge-name">{member.name}</div>
          <div className="badge-divider" />
          <div className="badge-role">{member.role}</div>
          <div className="badge-sublabel">STAFF MEMBER</div>
          {(member.staffId || member.firstAider) && (
            <div className="badge-extras">
              {member.staffId && <span className="badge-staff-id">ID {member.staffId}</span>}
              {member.firstAider && <FirstAidMark />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
