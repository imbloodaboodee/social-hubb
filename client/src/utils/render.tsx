import { UserPublicResponse, UserRequest } from '../services/user';

type RoleBadgeKey = 'ADMIN' | 'MODERATOR' | 'USER';

const renderRoleBadge = (author: UserPublicResponse | UserRequest) => {
  if (!author?.role) return null;
  const normalizedRole = author.role.toUpperCase() as RoleBadgeKey;
  const ROLE_BADGE_STYLES: Record<
    RoleBadgeKey,
    { label: string; classes: string }
  > = {
    ADMIN: {
      label: 'Admin',
      classes: 'border-purple-200 bg-purple-100 text-purple-700',
    },
    MODERATOR: {
      label: 'Quản trị viên',
      classes: 'border-teal-200 bg-teal-100 text-teal-700',
    },
    USER: {
      label: 'Thành viên',
      classes: 'border-blue-200 bg-blue-100 text-blue-700',
    },
  };
  const badge = ROLE_BADGE_STYLES[normalizedRole] || ROLE_BADGE_STYLES.USER;

  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${badge.classes}`}
    >
      {badge.label}
    </span>
  );
};

export default renderRoleBadge;
