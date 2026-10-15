import type { ActivityKind, UserRole } from './types'

const kindByRole: Partial<Record<UserRole, ActivityKind>> = {
  ACTION_MANAGER: 'ACTION',
  PROJECT_MANAGER: 'PROJECT',
}

export function isAdministrator(role: UserRole | null | undefined): boolean {
  return role === 'SUPER_ADMIN' || role === 'UNIVERSITY_ADMIN'
}

export function managedActivityKind(role: UserRole | null | undefined): ActivityKind | undefined {
  return role ? kindByRole[role] : undefined
}

/**
 * Mesma regra da API: gestão de ações só mexe em ações, gestão de projetos só em projetos.
 */
export function canManageKind(role: UserRole | null | undefined, kind: ActivityKind): boolean {
  if (!role) return false
  const allowed = kindByRole[role]
  return !allowed || allowed === kind
}
