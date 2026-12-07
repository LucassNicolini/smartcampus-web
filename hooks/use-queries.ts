'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/lib/api-client'
import { queryKeys } from '@/lib/query-keys'
import { useApi } from '@/hooks/use-api'
import type {
  Activity,
  ActivityType,
  ActivityMovement,
  Category,
  Collection,
  DashboardOverview,
  MapActivity,
  MovementSeriesPoint,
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
  type?: ActivityType
  status?: string
  categories?: string[]
  startFrom?: string
  endTo?: string
  sort?: 'recent' | 'title' | 'movements'
}

export function useUniversity() {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.university, cacheScope],
    queryFn: () => request<University>('/universities/current'),
    enabled: isReady,
  })
}

export type UniversityUpdateInput = Partial<Omit<University, '_count'>>

export function useUpdateUniversity() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: UniversityUpdateInput) =>
      request<University>('/universities/current', { method: 'PATCH', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.university })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })
}

export function useDashboardOverview(days = 30) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.dashboardOverview(days), cacheScope],
    queryFn: () => request<DashboardOverview>('/dashboard/overview', { query: { days } }),
    enabled: isReady,
  })
}

export function useActivities(params: ActivityListParams = {}) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.activities(params), cacheScope],
    queryFn: () =>
      request<Paginated<Activity>>('/activities', {
        query: {
          page: params.page,
          perPage: params.perPage,
          search: params.search,
          type: params.type,
          status: params.status,
          categories: params.categories,
          startFrom: params.startFrom,
          endTo: params.endTo,
          sort: params.sort,
        },
      }),
    enabled: isReady,
  })
}

export function useActivitiesMap(params: { search?: string; categories?: string[] } = {}) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.activitiesMap(params), cacheScope],
    queryFn: () =>
      request<Collection<MapActivity>>('/activities/map', {
        query: { search: params.search, categories: params.categories },
      }),
    enabled: isReady,
  })
}

export function useActivity(slug: string) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.activity(slug), cacheScope],
    queryFn: () => request<Activity>(`/activities/slug/${slug}`),
    enabled: isReady && Boolean(slug),
  })
}

export type ActivityInput = {
  title: string
  summary?: string | null
  description?: string | null
  type: ActivityType
  status: string
  externalUrl?: string | null
  locationLabel?: string | null
  mapX?: number | null
  mapY?: number | null
  startDate?: string | null
  endDate?: string | null
  isPublic: boolean
  responsibleIds?: string[]
  categoryIds: string[]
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
  const { request, cacheScope } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: { mapX: number | null; mapY: number | null; locationLabel?: string | null }
    }) => request<Activity>(`/activities/${id}/location`, { method: 'PUT', body }),
    onSuccess: (activity) => {
      queryClient.setQueryData([...queryKeys.activity(activity.slug), cacheScope], activity)
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })
}

export function useActivityMovements(
  activityId: string | undefined,
  params: { page?: number; perPage?: number } = {},
) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.activityMovements(activityId ?? 'none', params), cacheScope],
    queryFn: () =>
      request<
        Paginated<ActivityMovement> & { totalQuantity: number; series: MovementSeriesPoint[] }
      >(`/activities/${activityId}/movements`, { query: params }),
    enabled: isReady && Boolean(activityId),
  })
}

export type MovementListParams = {
  page?: number
  perPage?: number
  search?: string
  activityId?: string
  createdById?: string
  from?: string
  to?: string
}

export function useMovements(params: MovementListParams = {}) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.movements(params), cacheScope],
    queryFn: () =>
      request<Paginated<ActivityMovement> & { totalQuantity: number }>('/movements', {
        query: params,
      }),
    enabled: isReady,
  })
}

export type MovementInput = {
  name: string
  description: string
  quantity: number
  movedAt: string
}

export function useCreateMovement() {
  const { request } = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ activityId, body }: { activityId: string; body: MovementInput }) =>
      request<ActivityMovement>(`/activities/${activityId}/movements`, { method: 'POST', body }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['movements'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })
}

export function useCategory(id: string) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.category(id), cacheScope],
    queryFn: () => request<Category>(`/categories/${id}`),
    enabled: isReady && Boolean(id),
  })
}

export function useCategories(scope: 'all' | 'system' | 'custom' = 'all') {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.categories({ scope }), cacheScope],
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

export function useUser(id: string) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.user(id), cacheScope],
    queryFn: () => request<AppUser>(`/users/${id}`),
    enabled: isReady && Boolean(id),
  })
}

export function useUsers(
  params: {
    page?: number
    perPage?: number
    search?: string
    role?: string
    isActive?: boolean
  } = {},
  enabled = true,
) {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.users(params), cacheScope],
    queryFn: () => request<Paginated<AppUser>>('/users', { query: params }),
    enabled: isReady && enabled,
  })
}

export type UserInput = {
  name: string
  email: string
  password?: string
  role: string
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

export function useUploadsConfig() {
  const { request, isReady, cacheScope } = useApi()

  return useQuery({
    queryKey: [...queryKeys.uploadsConfig, cacheScope],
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

export function usePublicCategories(slug: string, params: { type?: ActivityType } = {}) {
  return useQuery({
    queryKey: queryKeys.publicCategories(slug, params),
    queryFn: () =>
      apiRequest<Collection<PublicCategory>>(`/public/universities/${slug}/categories`, {
        query: { type: params.type },
      }),
    enabled: Boolean(slug),
  })
}

export function usePublicActivities(
  slug: string,
  params: { search?: string; categories?: string[]; type?: ActivityType } = {},
) {
  return useQuery({
    queryKey: queryKeys.publicActivities(slug, params),
    queryFn: () =>
      apiRequest<{ university: PublicUniversity; data: MapActivity[] }>(
        `/public/universities/${slug}/activities`,
        { query: { search: params.search, categories: params.categories, type: params.type } },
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

export function usePublicActivityMovements(university: string, activity: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.publicActivityMovements(university, activity),
    queryFn: async ({ signal }) => {
      type Response = Collection<ActivityMovement> & {
        total: number
        totalQuantity: number
        series: MovementSeriesPoint[]
      }
      const path = `/public/universities/${university}/activities/${activity}/movements`
      const result = await apiRequest<Response>(path, { query: { limit: 200 }, signal })
      const data = [...result.data]

      for (let offset = data.length; offset < result.total; offset += 200) {
        const page = await apiRequest<Response>(path, {
          query: { limit: 200, offset },
          signal,
        })
        data.push(...page.data)
      }

      return { ...result, data }
    },
    enabled: enabled && Boolean(university && activity),
  })
}
