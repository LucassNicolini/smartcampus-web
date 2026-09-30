export type UserRole = 'SUPER_ADMIN' | 'UNIVERSITY_ADMIN' | 'ACTION_MANAGER' | 'PROJECT_MANAGER'
export type ActivityKind = 'PROJECT' | 'ACTION'
export type ActivityStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED'

export type Paginated<T> = {
  data: T[]
  meta: { page: number; perPage: number; total: number; totalPages: number }
}

export type Collection<T> = { data: T[] }

export type University = {
  id: string
  slug: string
  name: string
  acronym: string | null
  city: string | null
  state: string | null
  timezone: string
  contactEmail: string | null
  logoUrl: string | null
  mapImageUrl: string | null
  mapDescription: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: { activities: number; users: number; categories: number }
}

export type PublicUniversity = Pick<
  University,
  | 'id'
  | 'slug'
  | 'name'
  | 'acronym'
  | 'city'
  | 'state'
  | 'logoUrl'
  | 'mapImageUrl'
  | 'mapDescription'
>

export type AppUser = {
  id: string
  slug: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  lastLoginAt: string | null
  universityId: string | null
  createdAt: string
  updatedAt: string
  _count?: { responsibleFor: number }
}

export type Category = {
  id: string
  universityId: string | null
  slug: string
  name: string
  description: string | null
  colorHex: string
  iconUrl: string | null
  sdgNumber: number | null
  isSystem: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: { activities: number }
}

export type PublicCategory = {
  id: string
  slug: string
  name: string
  colorHex: string
  iconUrl: string | null
  sdgNumber: number | null
  isSystem: boolean
  total: number
}

export type Activity = {
  id: string
  universityId: string
  slug: string
  title: string
  summary: string | null
  description: string | null
  kind: ActivityKind
  status: ActivityStatus
  externalUrl: string | null
  locationLabel: string | null
  mapX: number | null
  mapY: number | null
  startDate: string | null
  endDate: string | null
  isPublic: boolean
  createdAt: string
  updatedAt: string
  categories: Category[]
  responsibles: {
    id: string
    name: string
    email: string
  }[]
  university?: { id: string; slug: string; name: string; mapImageUrl: string | null }
  _count?: { movements: number }
  movementsTotal?: number
}

export type MapActivity = {
  id: string
  slug: string
  title: string
  summary: string | null
  kind: ActivityKind
  status: ActivityStatus
  externalUrl?: string | null
  locationLabel: string | null
  mapX: number | null
  mapY: number | null
  startDate?: string | null
  endDate?: string | null
  categories: (Category | PublicCategory)[]
  _count?: { movements: number }
  movementsTotal?: number
}

export type MovementSeriesPoint = { bucket: string; count: number; quantity: number }

export type ActivityMovement = {
  id: string
  activityId?: string
  name: string
  description: string
  quantity: number
  movedAt: string
  createdAt?: string
  createdBy?: { id: string; name: string } | null
  activity?: { id: string; slug: string; title: string }
}

export type DashboardOverview = {
  period: { days: number; since: string }
  totals: {
    activities: number
    projects: number
    actions: number
    pinnedOnMap: number
    users: number
    customCategories: number
    movements: number
    movementsInPeriod: number
  }
  byStatus: { status: ActivityStatus; total: number }[]
  byKind: { kind: ActivityKind; total: number }[]
  topCategories: {
    id: string
    name: string
    slug: string
    colorHex: string
    iconUrl: string | null
    sdgNumber: number | null
    total: number
  }[]
  movementsSeries: { bucket: string; total: number; quantity: number }[]
  recentActivities: Activity[]
  recentMovements: ActivityMovement[]
}

export type RealtimeEvent = {
  event: string
  channel?: string
  universityId?: string
  activityId?: string
  payload?: unknown
  at?: string
  channels?: string[]
}
