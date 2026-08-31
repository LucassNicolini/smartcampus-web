export type UserRole = 'SUPER_ADMIN' | 'UNIVERSITY_ADMIN' | 'EDITOR' | 'VIEWER'
export type ActivityKind = 'PROJECT' | 'ACTION'
export type ActivityStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED'
export type MetricValueType = 'NUMBER' | 'INTEGER' | 'BOOLEAN' | 'TEXT'
export type MetricAggregation = 'SUM' | 'AVG' | 'MIN' | 'MAX' | 'LAST' | 'COUNT'
export type MetricChartType = 'LINE' | 'BAR' | 'AREA'
export type RecordSource = 'MANUAL' | 'DEVICE' | 'IMPORT'
export type Granularity = 'hour' | 'day' | 'week' | 'month'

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
  country: string
  timezone: string
  websiteUrl: string | null
  contactEmail: string | null
  logoUrl: string | null
  primaryColor: string
  mapImageUrl: string | null
  mapImageWidth: number | null
  mapImageHeight: number | null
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
  | 'country'
  | 'logoUrl'
  | 'primaryColor'
  | 'mapImageUrl'
  | 'mapImageWidth'
  | 'mapImageHeight'
  | 'mapDescription'
  | 'websiteUrl'
>

export type AppUser = {
  id: string
  slug: string
  name: string
  email: string
  role: UserRole
  jobTitle: string | null
  avatarUrl: string | null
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
  position: number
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

export type ActivityMetric = {
  id: string
  activityId: string
  templateId: string | null
  key: string
  label: string
  description: string | null
  unit: string | null
  valueType: MetricValueType
  aggregation: MetricAggregation
  chartType: MetricChartType
  colorHex: string
  targetValue: number | null
  isRequired: boolean
  position: number
  _count?: { records: number }
}

export type MetricTemplate = {
  id: string
  universityId: string
  slug: string
  name: string
  description: string | null
  unit: string | null
  valueType: MetricValueType
  aggregation: MetricAggregation
  chartType: MetricChartType
  colorHex: string
  isActive: boolean
  _count?: { metrics: number }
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
  coverImageUrl: string | null
  locationLabel: string | null
  mapX: number | null
  mapY: number | null
  startDate: string | null
  endDate: string | null
  isPublic: boolean
  createdAt: string
  updatedAt: string
  categories: Category[]
  metrics: ActivityMetric[]
  responsibles: {
    id: string
    name: string
    email: string
    jobTitle: string | null
    avatarUrl: string | null
  }[]
  university?: { id: string; slug: string; name: string; mapImageUrl: string | null }
  _count?: { records: number }
}

export type MapActivity = {
  id: string
  slug: string
  title: string
  summary: string | null
  kind: ActivityKind
  status: ActivityStatus
  coverImageUrl?: string | null
  locationLabel: string | null
  mapX: number | null
  mapY: number | null
  startDate?: string | null
  endDate?: string | null
  categories: (Category | PublicCategory)[]
  metrics?: { id: string; key: string; label: string; unit: string | null; colorHex: string }[]
  _count?: { records: number }
}

export type ActivityRecord = {
  id: string
  numericValue: number | null
  textValue: string | null
  boolValue: boolean | null
  recordedAt: string
  source: RecordSource
  note: string | null
  metric: {
    id: string
    key: string
    label: string
    unit: string | null
    valueType?: MetricValueType
    colorHex?: string
  }
  activity?: { id: string; slug: string; title: string }
  createdBy?: { id: string; name: string } | null
}

export type MetricSummary = {
  metricId: string
  key: string
  label: string
  unit: string | null
  valueType: MetricValueType
  aggregation: MetricAggregation
  chartType: MetricChartType
  colorHex: string
  targetValue: number | null
  total: number
  average: number | null
  min: number | null
  max: number | null
  last: number | null
  count: number
  firstRecordAt: string | null
  lastRecordAt: string | null
  highlight: number | null
  series: { bucket: string; value: number; count: number }[]
}

export type ActivityDashboard = {
  activityId: string
  granularity: Granularity
  from: string | null
  to: string | null
  totals: { records: number; metrics: number; lastRecordAt: string | null }
  metrics: MetricSummary[]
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
    records: number
    recordsInPeriod: number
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
  recordsSeries: { bucket: string; total: number }[]
  recentActivities: Activity[]
  recentRecords: ActivityRecord[]
}

export type IngestToken = {
  id: string
  name: string
  slug: string
  prefix: string
  activityId: string | null
  lastUsedAt: string | null
  revokedAt: string | null
  createdAt: string
  activity: { id: string; slug: string; title: string } | null
  token?: string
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
