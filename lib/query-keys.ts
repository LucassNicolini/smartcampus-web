export const queryKeys = {
  session: ['session'] as const,
  university: ['university', 'current'] as const,
  universities: (params?: unknown) => ['universities', params ?? {}] as const,
  dashboardOverview: (days: number) => ['dashboard', 'overview', days] as const,
  activities: (params?: unknown) => ['activities', 'list', params ?? {}] as const,
  activitiesMap: (params?: unknown) => ['activities', 'map', params ?? {}] as const,
  activity: (slug: string) => ['activities', 'detail', slug] as const,
  movements: (params?: unknown) => ['movements', params ?? {}] as const,
  activityMovements: (id: string, params?: unknown) =>
    ['activities', 'movements', id, params ?? {}] as const,
  categories: (params?: unknown) => ['categories', params ?? {}] as const,
  category: (id: string) => ['categories', 'detail', id] as const,
  users: (params?: unknown) => ['users', params ?? {}] as const,
  user: (id: string) => ['users', 'detail', id] as const,
  uploadsConfig: ['uploads', 'config'] as const,
  publicUniversities: ['public', 'universities'] as const,
  publicUniversity: (slug: string) => ['public', 'university', slug] as const,
  publicCategories: (slug: string, params?: unknown) =>
    ['public', 'categories', slug, params ?? {}] as const,
  publicActivities: (slug: string, params?: unknown) =>
    ['public', 'activities', slug, params ?? {}] as const,
  publicActivity: (university: string, activity: string) =>
    ['public', 'activity', university, activity] as const,
  publicActivityMovements: (university: string, activity: string) =>
    ['public', 'activity-movements', university, activity] as const,
}

export const realtimeInvalidations: Record<string, string[][]> = {
  'movement.created': [['activities'], ['movements'], ['dashboard'], ['public']],
  'activity.created': [['activities'], ['dashboard'], ['public'], ['categories']],
  'activity.updated': [['activities'], ['dashboard'], ['public'], ['categories']],
  'category.changed': [['categories'], ['public'], ['dashboard']],
  'university.updated': [['university'], ['public']],
}
