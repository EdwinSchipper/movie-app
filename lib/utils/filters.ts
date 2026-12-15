import type {
  FilterGenre,
  FilterMediaType,
  FilterOption,
  FilterPeriod,
  FilterSortOrder,
  FilterableMediaItem,
  MediaFilters,
  RawMediaFilterParams,
} from '@/types'
import { formatReleaseYear } from './format'

export const DEFAULT_MEDIA_FILTERS: MediaFilters = {
  type: 'all',
  genre: 'all',
  sort: 'desc',
  period: 'all',
}

export const MEDIA_TYPE_OPTIONS: FilterOption<FilterMediaType>[] = [
  { value: 'all', label: 'Alles' },
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Series' },
]

export const MOVIE_GENRE_OPTIONS: FilterOption<FilterGenre>[] = [
  { value: 'all', label: 'Alle genres' },
  { value: '28', label: 'Actie' },
  { value: '16', label: 'Animatie' },
  { value: '12', label: 'Avontuur' },
  { value: '99', label: 'Documentaire' },
  { value: '18', label: 'Drama' },
  { value: '10751', label: 'Familie' },
  { value: '14', label: 'Fantasy' },
  { value: '36', label: 'Geschiedenis' },
  { value: '27', label: 'Horror' },
  { value: '35', label: 'Komedie' },
  { value: '80', label: 'Misdaad' },
  { value: '10402', label: 'Muziek' },
  { value: '9648', label: 'Mysterie' },
  { value: '10752', label: 'Oorlog' },
  { value: '10749', label: 'Romantiek' },
  { value: '878', label: 'Sciencefiction' },
  { value: '53', label: 'Thriller' },
  { value: '10770', label: 'TV Film' },
  { value: '37', label: 'Western' },
]

export const TV_GENRE_OPTIONS: FilterOption<FilterGenre>[] = [
  { value: 'all', label: 'Alle genres' },
  { value: '10759', label: 'Actie & Avontuur' },
  { value: '16', label: 'Animatie' },
  { value: '99', label: 'Documentaire' },
  { value: '18', label: 'Drama' },
  { value: '10751', label: 'Familie' },
  { value: '10762', label: 'Kids' },
  { value: '35', label: 'Komedie' },
  { value: '80', label: 'Misdaad' },
  { value: '9648', label: 'Mysterie' },
  { value: '10763', label: 'Nieuws' },
  { value: '10768', label: 'Oorlog & Politiek' },
  { value: '10764', label: 'Reality' },
  { value: '10765', label: 'Sci-Fi & Fantasy' },
  { value: '10766', label: 'Soap' },
  { value: '10767', label: 'Talkshow' },
  { value: '37', label: 'Western' },
]

export const ALL_GENRE_OPTIONS: FilterOption<FilterGenre>[] = [
  { value: 'all', label: 'Alle genres' },
  { value: '28', label: 'Actie' },
  { value: '16', label: 'Animatie' },
  { value: '12', label: 'Avontuur' },
  { value: '99', label: 'Documentaire' },
  { value: '18', label: 'Drama' },
  { value: '10751', label: 'Familie' },
  { value: '14', label: 'Fantasy' },
  { value: '36', label: 'Geschiedenis' },
  { value: '27', label: 'Horror' },
  { value: '10762', label: 'Kids' },
  { value: '35', label: 'Komedie' },
  { value: '80', label: 'Misdaad' },
  { value: '10402', label: 'Muziek' },
  { value: '9648', label: 'Mysterie' },
  { value: '10763', label: 'Nieuws' },
  { value: '10752', label: 'Oorlog' },
  { value: '10764', label: 'Reality' },
  { value: '10749', label: 'Romantiek' },
  { value: '878', label: 'Sciencefiction' },
  { value: '10766', label: 'Soap' },
  { value: '10767', label: 'Talkshow' },
  { value: '53', label: 'Thriller' },
  { value: '10770', label: 'TV Film' },
  { value: '37', label: 'Western' },
]

export const SORT_ORDER_OPTIONS: FilterOption<FilterSortOrder>[] = [
  { value: 'desc', label: 'Nieuwste eerst' },
  { value: 'asc', label: 'Oudste eerst' },
]

export const PERIOD_OPTIONS: FilterOption<FilterPeriod>[] = [
  { value: 'all', label: 'Alle datums' },
  { value: 'last_month', label: 'Afgelopen maand' },
  { value: 'this_year', label: 'Dit jaar' },
  { value: 'last_year', label: 'Vorig jaar' },
  { value: 'last_10', label: 'Laatste 10 titels' },
]

const VALID_FILTER_GENRES = new Set<FilterGenre>([
  ...MOVIE_GENRE_OPTIONS.map((option) => option.value),
  ...TV_GENRE_OPTIONS.map((option) => option.value),
])

const GENRE_LABELS_BY_ID = new Map<number, string>(
  [...MOVIE_GENRE_OPTIONS, ...TV_GENRE_OPTIONS]
    .filter((option) => option.value !== 'all')
    .map((option) => [Number(option.value), option.label])
)

export function getGenreLabelById(genreId: number): string | null {
  return GENRE_LABELS_BY_ID.get(genreId) ?? null
}

const GENRE_EQUIVALENT_IDS: Partial<Record<FilterGenre, number[]>> = {
  '28': [28, 10759],
  '12': [12, 10759],
  '10759': [10759, 28, 12],
  '878': [878, 10765],
  '14': [14, 10765],
  '10765': [10765, 878, 14],
  '10752': [10752, 10768],
  '10768': [10768, 10752],
}

export function getGenreOptionsForType(
  type: FilterMediaType
): FilterOption<FilterGenre>[] {
  if (type === 'movie') return MOVIE_GENRE_OPTIONS
  if (type === 'tv') return TV_GENRE_OPTIONS
  return ALL_GENRE_OPTIONS
}

export function normalizeGenreForType(
  genre: FilterGenre,
  type: FilterMediaType
): FilterGenre {
  if (genre === 'all') return 'all'

  const targetOptions = getGenreOptionsForType(type)
  if (targetOptions.some((option) => option.value === genre)) {
    return genre
  }

  if (type === 'tv') {
    if (genre === '28' || genre === '12') return '10759'
    if (genre === '878' || genre === '14') return '10765'
    if (genre === '10752') return '10768'
    return 'all'
  }

  if (genre === '10759') return '28'
  if (genre === '10765') return '878'
  if (genre === '10768') return '10752'

  return 'all'
}

function isValidFilterGenre(value: string): value is FilterGenre {
  return VALID_FILTER_GENRES.has(value as FilterGenre)
}

function matchesGenreFilter(
  itemGenreIds: number[] | null | undefined,
  selectedGenre: FilterGenre
): boolean {
  if (selectedGenre === 'all') return true
  if (!Array.isArray(itemGenreIds) || itemGenreIds.length === 0) return false

  const acceptedIds = GENRE_EQUIVALENT_IDS[selectedGenre] ?? [Number(selectedGenre)]
  return itemGenreIds.some((id) => acceptedIds.includes(id))
}

export function parseMediaFilters(
  params?: RawMediaFilterParams | null
): MediaFilters {
  const rawType = typeof params?.type === 'string' ? params.type : ''
  const rawGenre = typeof params?.genre === 'string' ? params.genre : ''
  const rawSort = typeof params?.sort === 'string' ? params.sort : ''
  const rawPeriod = typeof params?.period === 'string' ? params.period : ''

  const type: FilterMediaType =
    rawType === 'movie' || rawType === 'tv' ? rawType : DEFAULT_MEDIA_FILTERS.type

  const parsedGenre: FilterGenre = isValidFilterGenre(rawGenre)
    ? rawGenre
    : DEFAULT_MEDIA_FILTERS.genre

  const genre = normalizeGenreForType(parsedGenre, type)

  const sort: FilterSortOrder =
    rawSort === 'asc' || rawSort === 'desc' ? rawSort : DEFAULT_MEDIA_FILTERS.sort

  const period: FilterPeriod =
    rawPeriod === 'last_month' ||
    rawPeriod === 'this_year' ||
    rawPeriod === 'last_year' ||
    rawPeriod === 'last_10'
      ? rawPeriod
      : DEFAULT_MEDIA_FILTERS.period

  return { type, genre, sort, period }
}

function createTypeAndPeriodMatcher(
  filters: Pick<MediaFilters, 'type' | 'period'>
): (item: FilterableMediaItem) => boolean {
  const now = new Date()
  const oneMonthAgo = new Date(now)
  oneMonthAgo.setMonth(now.getMonth() - 1)
  const oneMonthAgoTime = oneMonthAgo.getTime()
  const nowTime = now.getTime()
  const currentYear = now.getFullYear()

  return (item: FilterableMediaItem): boolean => {
    if (filters.type !== 'all' && item.media_type !== filters.type) {
      return false
    }

    if (filters.period === 'last_month') {
      if (!item.release_date || !item.release_date.trim()) return false
      const releaseTime = new Date(item.release_date).getTime()
      if (isNaN(releaseTime)) return false
      return releaseTime >= oneMonthAgoTime && releaseTime <= nowTime
    }

    if (filters.period === 'this_year') {
      const yearStr = formatReleaseYear(item.release_date, '')
      if (!yearStr) return false
      return Number(yearStr) === currentYear
    }

    if (filters.period === 'last_year') {
      const yearStr = formatReleaseYear(item.release_date, '')
      if (!yearStr) return false
      return Number(yearStr) === currentYear - 1
    }

    return true
  }
}

export function preFilterMediaCandidates<T extends FilterableMediaItem>(
  items: T[],
  filters: Pick<MediaFilters, 'type' | 'period'>
): T[] {
  const matchesTypeAndPeriod = createTypeAndPeriodMatcher({
    type: filters.type,
    period: filters.period === 'last_10' ? 'all' : filters.period,
  })

  return items.filter(matchesTypeAndPeriod)
}

export function filterAndSortMedia<T extends FilterableMediaItem>(
  items: T[],
  filters: Partial<MediaFilters> = {}
): T[] {
  const activeFilters: MediaFilters = {
    ...DEFAULT_MEDIA_FILTERS,
    ...filters,
  }

  const matchesTypeAndPeriod = createTypeAndPeriodMatcher(activeFilters)

  const result = items
    .filter((item) => {
      if (!matchesTypeAndPeriod(item)) {
        return false
      }

      return matchesGenreFilter(item.genre_ids, activeFilters.genre)
    })
    .sort((itemA, itemB) => {
      const timeA = itemA.release_date ? new Date(itemA.release_date).getTime() : NaN
      const timeB = itemB.release_date ? new Date(itemB.release_date).getTime() : NaN

      const isInvalidA = isNaN(timeA)
      const isInvalidB = isNaN(timeB)

      if (isInvalidA && isInvalidB) return 0
      if (isInvalidA) return 1
      if (isInvalidB) return -1

      return activeFilters.sort === 'asc' ? timeA - timeB : timeB - timeA
    })

  if (activeFilters.period === 'last_10') {
    return result.slice(0, 10)
  }

  return result
}
