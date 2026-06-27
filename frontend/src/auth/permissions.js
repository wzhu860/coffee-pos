const adminRoles = ['Admin'];
const managementRoles = ['Admin', 'Manager'];

export function canManageUsers(role) {
  return adminRoles.includes(role);
}

export function canManageMenu(role) {
  return managementRoles.includes(role);
}

export function canManageAddOns(role) {
  return managementRoles.includes(role);
}

export function canEditCompanyProfile(role) {
  return managementRoles.includes(role);
}
