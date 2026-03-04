/** Mirrors backend RolePermissionSeeder – used when API returns empty permissions (e.g. guard mismatch) */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ['view patients', 'view appointments', 'view queue', 'view encounters', 'view lab orders', 'view imaging orders', 'view prescriptions', 'view drugs', 'view invoices', 'view reports', 'create portal account'],
  hospital_admin: ['view patients', 'view appointments', 'view queue', 'view encounters', 'view lab orders', 'view imaging orders', 'view prescriptions', 'view drugs', 'view invoices', 'view reports', 'create portal account'],
  doctor: ['view patients', 'view appointments', 'view queue', 'view encounters', 'view lab orders', 'view imaging orders', 'view prescriptions', 'view reports'],
  nurse: ['view patients', 'view appointments', 'view queue', 'view encounters', 'view reports'],
  receptionist: ['view patients', 'view appointments', 'view queue', 'create portal account', 'view reports'],
  lab_technician: ['view lab orders'],
  radiology_technician: ['view imaging orders'],
  pharmacist: ['view prescriptions', 'view drugs'],
  cashier: ['view invoices'],
  accountant: ['view invoices', 'view reports'],
  patient: ['view patients', 'create portal account'],
}

export function getEffectivePermissions(permissions: string[] | undefined, roles: { name: string }[] | undefined): string[] {
  if (permissions?.length) return permissions
  return roles?.flatMap((r) => ROLE_PERMISSIONS[r.name] ?? []) ?? []
}
