export const getDashboardPath = (role) => {
  const paths = {
    ADMIN: '/dashboard/admin',
    INSPECTOR: '/dashboard/inspector',
    USER: '/dashboard/user',
  };
  return paths[role] || '/dashboard/user';
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  INSPECTOR: 'Inspector',
  USER: 'User',
};
