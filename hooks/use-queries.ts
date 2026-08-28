'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/lib/api-client'
import { queryKeys } from '@/lib/query-keys'
import { useApi } from '@/hooks/use-api'
import type {
  Activity,
  ActivityDashboard,
  ActivityMetric,
  ActivityRecord,
  Category,
  Collection,
  DashboardOverview,
  Granularity,
  IngestToken,
  MapActivity,
  MetricTemplate,
  Paginated,
  PublicCategory,
  PublicUniversity,
  University,
  AppUser,
} from '@/lib/types'

export type ActivityListParams = {
  page?: number
  perPage?: number
  search?: string
  kind?: string
  status?: string
  categories?: string[]
  sort?: 'recent' | 'title' | 'records'
}

export function useUniversity() {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.university,
    queryFn: () => request<University>('/universities/current'),
    enabled: isReady,
  })
}

export function useUpdateUniversity() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: Partial<University>) =>
      request<University>('/universities/current', { method: 'PATCH', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.university })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })
}

export function useUpdateUniversityMap() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: {
      mapImageUrl: string
      mapImageWidth?: number
      mapImageHeight?: number
      mapDescription?: string
    }) => request<University>('/universities/current/map', { method: 'PUT', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.university })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })
}

export function useDashboardOverview(days = 30) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.dashboardOverview(days),
    queryFn: () => request<DashboardOverview>('/dashboard/overview', { query: { days } }),
    enabled: isReady,
  })
}

export function useActivities(params: ActivityListParams = {}) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.activities(params),
    queryFn: () =>
      request<Paginated<Activity>>('/activities', {
        query: {
          page: params.page,
          perPage: params.perPage,
          search: params.search,
          kind: params.kind,
          status: params.status,
          categories: params.categories,
          sort: params.sort,
        },
      }),
    enabled: isReady,
  })
}

export function useActivitiesMap(params: { search?: string; categories?: string[] } = {}) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.activitiesMap(params),
    queryFn: () =>
      request<Collection<MapActivity>>('/activities/map', {
        query: { search: params.search, categories: params.categories },
      }),
    enabled: isReady,
  })
}

export function useActivity(slug: string) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.activity(slug),
    queryFn: () => request<Activity>(`/activities/slug/${slug}`),
    enabled: isReady && Boolean(slug),
  })
}

export function useActivityDashboard(
  activityId: string | undefined,
  params: { granularity: Granularity },
) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.activityDashboard(activityId ?? 'none', params),
    queryFn: () =>
      request<ActivityDashboard>(`/activities/${activityId}/dashboard`, {
        query: { granularity: params.granularity },
      }),
    enabled: isReady && Boolean(activityId),
  })
}

export type ActivityMetricInput = {
  templateId?: string | null
  key?: string
  label: string
  unit?: string | null
  valueType: string
  aggregation: string
  chartType: string
  colorHex: string
  targetValue?: number | null
  position?: number
}

export type ActivityInput = {
  title: string
  summary?: string | null
  description?: string | null
  kind: string
  status: string
  locationLabel?: string | null
  mapX?: number | null
  mapY?: number | null
  startDate?: string | null
  endDate?: string | null
  isPublic: boolean
  responsibleId?: string | null
  categoryIds: string[]
  metrics?: ActivityMetricInput[]
}

export function useCreateActivity() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ActivityInput) => request<Activity>('/activities', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateActivity() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<ActivityInput> }) =>
      request<Activity>(`/activities/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateActivityLocation() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: { mapX: number; mapY: number; locationLabel?: string | null }
    }) => request<Activity>(`/activities/${id}/location`, { method: 'PUT', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export function useDeleteActivity() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/activities/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useCategories(scope: 'all' | 'system' | 'custom' = 'all') {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.categories({ scope }),
    queryFn: () => request<Collection<Category>>('/categories', { query: { scope } }),
    enabled: isReady,
  })
}

export type CategoryInput = {
  name: string
  description?: string | null
  colorHex: string
  iconUrl: string
  isActive?: boolean
}

export function useCreateCategory() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CategoryInput) => request<Category>('/categories', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateCategory() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<CategoryInput> }) =>
      request<Category>(`/categories/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useDeleteCategory() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUsers(
  params: { page?: number; perPage?: number; search?: string; role?: string } = {},
) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.users(params),
    queryFn: () => request<Paginated<AppUser>>('/users', { query: params }),
    enabled: isReady,
  })
}

export type UserInput = {
  name: string
  email: string
  password?: string
  role: string
  jobTitle?: string | null
  isActive?: boolean
}

export function useCreateUser() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: UserInput) => request<AppUser>('/users', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateUser() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<UserInput> }) =>
      request<AppUser>(`/users/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useDeleteUser() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useMetricTemplates() {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.metricTemplates(),
    queryFn: () => request<Collection<MetricTemplate>>('/metrics/templates'),
    enabled: isReady,
  })
}

export type MetricTemplateInput = {
  name: string
  description?: string | null
  unit?: string | null
  valueType: string
  aggregation: string
  chartType: string
  colorHex: string
}

export function useCreateMetricTemplate() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MetricTemplateInput) =>
      request<MetricTemplate>('/metrics/templates', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['metric-templates'] })
    },
  })
}

export function useDeleteMetricTemplate() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/metrics/templates/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['metric-templates'] })
    },
  })
}

export function useRestoreMetricTemplates() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      request<{ created: number }>('/metrics/templates/restore-defaults', { method: 'POST' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['metric-templates'] })
    },
  })
}

export function useAddActivityMetric() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ activityId, body }: { activityId: string; body: ActivityMetricInput }) =>
      request<ActivityMetric>(`/metrics/activity/${activityId}`, { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export function useDeleteActivityMetric() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/metrics/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export function useRecords(
  params: { activityId?: string; metricId?: string; page?: number; perPage?: number } = {},
) {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.records(params),
    queryFn: () => request<Paginated<ActivityRecord>>('/records', { query: params }),
    enabled: isReady,
  })
}

export function useCreateRecord() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: {
      activityId: string
      metricId?: string
      metricKey?: string
      value: number | string | boolean
      recordedAt?: string
      note?: string | null
    }) => request<{ data: ActivityRecord[] }>('/records', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['records'] })
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteRecord() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/records/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['records'] })
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useIngestTokens() {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.ingestTokens,
    queryFn: () => request<Collection<IngestToken>>('/ingest-tokens'),
    enabled: isReady,
  })
}

export function useCreateIngestToken() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: { name: string; activityId?: string | null }) =>
      request<IngestToken>('/ingest-tokens', { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.ingestTokens })
    },
  })
}

export function useRevokeIngestToken() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      request<IngestToken>(`/ingest-tokens/${id}/revoke`, { method: 'POST' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.ingestTokens })
    },
  })
}

export function useDeleteIngestToken() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => request<void>(`/ingest-tokens/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.ingestTokens })
    },
  })
}

export function useUploadsConfig() {
  const { request, isReady } = useApi()

  return useQuery({
    queryKey: queryKeys.uploadsConfig,
    queryFn: () =>
      request<{
        enabled: boolean
        bucket: string | null
        publicUrl: string | null
        maxSize: number
      }>('/uploads/config'),
    enabled: isReady,
  })
}

export function usePublicUniversity(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicUniversity(slug),
    queryFn: () => apiRequest<PublicUniversity>(`/public/universities/${slug}`),
    enabled: Boolean(slug),
  })
}

export function usePublicCategories(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicCategories(slug),
    queryFn: () =>
      apiRequest<Collection<PublicCategory>>(`/public/universities/${slug}/categories`),
    enabled: Boolean(slug),
  })
}

export function usePublicActivities(
  slug: string,
  params: { search?: string; categories?: string[] } = {},
) {
  return useQuery({
    queryKey: queryKeys.publicActivities(slug, params),
    queryFn: () =>
      apiRequest<{ university: PublicUniversity; data: MapActivity[] }>(
        `/public/universities/${slug}/activities`,
        { query: { search: params.search, categories: params.categories } },
      ),
    enabled: Boolean(slug),
  })
}

export function usePublicActivity(university: string, activity: string) {
  return useQuery({
    queryKey: queryKeys.publicActivity(university, activity),
    queryFn: () =>
      apiRequest<{ university: PublicUniversity; activity: Activity }>(
        `/public/universities/${university}/activities/${activity}`,
      ),
    enabled: Boolean(university && activity),
  })
}

export function usePublicActivityDashboard(
  university: string,
  activity: string,
  params: { granularity: Granularity },
) {
  return useQuery({
    queryKey: queryKeys.publicActivityDashboard(university, activity, params),
    queryFn: () =>
      apiRequest<ActivityDashboard>(
        `/public/universities/${university}/activities/${activity}/dashboard`,
        { query: { granularity: params.granularity } },
      ),
    enabled: Boolean(university && activity),
  })
}

export function usePublicActivityRecords(university: string, activity: string) {
  return useQuery({
    queryKey: queryKeys.publicActivityRecords(university, activity),
    queryFn: () =>
      apiRequest<Collection<ActivityRecord>>(
        `/public/universities/${university}/activities/${activity}/records`,
        { query: { limit: 20 } },
      ),
    enabled: Boolean(university && activity),
  })
}
