import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type {
  ActivityKind,
  ActivityStatus,
  Granularity,
  MetricAggregation,
  MetricValueType,
  RecordSource,
  UserRole,
} from './types'

const numberFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const compactFormatter = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-'
  return numberFormatter.format(value)
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-'
  if (Math.abs(value) < 10000) return numberFormatter.format(value)
  return compactFormatter.format(value)
}

export function formatValueWithUnit(
  value: number | null | undefined,
  unit?: string | null,
): string {
  const formatted = formatNumber(value)
  if (formatted === '-') return formatted
  return unit ? `${formatted} ${unit}` : formatted
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const date = typeof value === 'string' ? parseISO(value) : value
  return format(date, "dd 'de' MMM 'de' yyyy", { locale: ptBR })
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const date = typeof value === 'string' ? parseISO(value) : value
  return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const date = typeof value === 'string' ? parseISO(value) : value
  return formatDistanceToNow(date, { locale: ptBR, addSuffix: true })
}

export function formatBucket(value: string, granularity: Granularity): string {
  const date = parseISO(value)

  if (granularity === 'hour') return format(date, 'dd/MM HH:mm', { locale: ptBR })
  if (granularity === 'month') return format(date, 'MMM/yy', { locale: ptBR })
  if (granularity === 'week') return format(date, "'sem' dd/MM", { locale: ptBR })

  return format(date, 'dd/MM', { locale: ptBR })
}

export const activityKindLabels: Record<ActivityKind, string> = {
  PROJECT: 'Projeto',
  ACTION: 'Ação',
}

export const activityStatusLabels: Record<ActivityStatus, string> = {
  DRAFT: 'Rascunho',
  ACTIVE: 'Em andamento',
  PAUSED: 'Pausado',
  COMPLETED: 'Concluído',
}

export const activityStatusStyles: Record<ActivityStatus, string> = {
  DRAFT: 'bg-muted text-muted-foreground',
  ACTIVE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  PAUSED: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300',
  COMPLETED: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300',
}

export const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super administrador',
  UNIVERSITY_ADMIN: 'Administrador',
  ACTION_MANAGER: 'Gerenciamento de ações',
  PROJECT_MANAGER: 'Gerenciamento de projetos',
}

export const valueTypeLabels: Record<MetricValueType, string> = {
  NUMBER: 'Número decimal',
  INTEGER: 'Número inteiro',
  BOOLEAN: 'Sim / Não',
  TEXT: 'Texto',
}

export const aggregationLabels: Record<MetricAggregation, string> = {
  SUM: 'Soma',
  AVG: 'Média',
  MIN: 'Mínimo',
  MAX: 'Máximo',
  LAST: 'Último valor',
  COUNT: 'Quantidade de registros',
}

export const chartTypeLabels: Record<'LINE' | 'BAR' | 'AREA', string> = {
  LINE: 'Linha',
  BAR: 'Barra',
  AREA: 'Área',
}

export const sourceLabels: Record<RecordSource, string> = {
  MANUAL: 'Manual',
  DEVICE: 'Dispositivo',
  IMPORT: 'Importação',
}

export const granularityLabels: Record<Granularity, string> = {
  hour: 'Por hora',
  day: 'Por dia',
  week: 'Por semana',
  month: 'Por mês',
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
