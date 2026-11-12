import type { ActivityType, UserRole } from './types'

const typeByRole: Partial<Record<UserRole, ActivityType>> = {
  ACTION_MANAGER: 'ACTION',
  PROJECT_MANAGER: 'PROJECT',
}

export function isAdministrator(role: UserRole | null | undefined): boolean {
  return role === 'SUPER_ADMIN' || role === 'UNIVERSITY_ADMIN'
}

export function managedActivityType(role: UserRole | null | undefined): ActivityType | undefined {
  return role ? typeByRole[role] : undefined
}

/**
 * Mesma regra da API: gestão de ações só mexe em ações, gestão de projetos só em projetos.
 */
export function canManageActivityType(role: UserRole | null | undefined, type: ActivityType): boolean {
  if (!role) return false
  const allowed = typeByRole[role]
  return !allowed || allowed === type
}
