export const queryKeys = {
  session: ['session'] as const,
  university: ['university', 'current'] as const,
  universities: (params?: unknown) => ['universities', params ?? {}] as const,
  dashboardOverview: (days: number) => ['dashboard', 'overview', days] as const,
  activities: (params?: unknown) => ['activities', 'list', params ?? {}] as const,
  activitiesMap: (params?: unknown) => ['activities', 'map', params ?? {}] as const,
  activity: (slug: string) => ['activities', 'detail', slug] as const,
  activityDashboard: (id: string, params?: unknown) =>
    ['activities', 'dashboard', id, params ?? {}] as const,
  activityMetrics: (id: string) => ['activities', 'metrics', id] as const,
  records: (params?: unknown) => ['records', params ?? {}] as const,
  categories: (params?: unknown) => ['categories', params ?? {}] as const,
  users: (params?: unknown) => ['users', params ?? {}] as const,
  metricTemplates: (params?: unknown) => ['metric-templates', params ?? {}] as const,
  ingestTokens: ['ingest-tokens'] as const,
  uploadsConfig: ['uploads', 'config'] as const,
  publicUniversities: ['public', 'universities'] as const,
  publicUniversity: (slug: string) => ['public', 'university', slug] as const,
  publicCategories: (slug: string) => ['public', 'categories', slug] as const,
  publicActivities: (slug: string, params?: unknown) =>
    ['public', 'activities', slug, params ?? {}] as const,
  publicActivity: (university: string, activity: string) =>
    ['public', 'activity', university, activity] as const,
  publicActivityDashboard: (university: string, activity: string, params?: unknown) =>
    ['public', 'activity-dashboard', university, activity, params ?? {}] as const,
  publicActivityRecords: (university: string, activity: string) =>
    ['public', 'activity-records', university, activity] as const,
}

export const realtimeInvalidations: Record<string, string[][]> = {
  'record.created': [['activities'], ['records'], ['dashboard'], ['public']],
  'record.updated': [['activities'], ['records'], ['dashboard'], ['public']],
  'record.deleted': [['activities'], ['records'], ['dashboard'], ['public']],
  'activity.created': [['activities'], ['dashboard'], ['public'], ['categories']],
  'activity.updated': [['activities'], ['dashboard'], ['public'], ['categories']],
  'activity.deleted': [['activities'], ['dashboard'], ['public'], ['categories']],
  'metric.created': [['activities'], ['public']],
  'metric.updated': [['activities'], ['public']],
  'metric.deleted': [['activities'], ['public']],
  'category.changed': [['categories'], ['public'], ['dashboard']],
  'university.updated': [['university'], ['public']],
}
