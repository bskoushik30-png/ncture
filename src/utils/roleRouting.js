export const roleHomePaths = {
  'Super Admin': '/dashboard',
  'Operations Manager': '/procurement',
  'Risk Manager': '/risk',
  'Compliance Officer': '/compliance',
  Auditor: '/audit',
  Employee: '/employee',
};

export const getRoleHomePath = (role) => roleHomePaths[role] || '/dashboard';
