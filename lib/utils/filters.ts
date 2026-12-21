import type {
  FilterGenre,
  FilterMediaType,
  FilterOption,
  FilterPeriod,
  FilterSortOrder,
  FilterableMediaItem,
  MediaFilters,
  MediaSortGroup,
  RawMediaFilterParams,
  SortFilterOption,
} from '@/types'
import { formatReleaseYear } from './format'

export const DEFAULT_MEDIA_FILTERS: MediaFilters = {
  type: 'all',
  genre: 'all',
  sort: 'title',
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

export const SORT_ORDER_OPTIONS: SortFilterOption[] = [
  {
    value: 'title',
    label: 'A-Z',
    ariaLabel: 'Sorteer alfabetisch van A tot Z',
  },
  {
    value: 'genre',
    label: 'Genre',
    ariaLabel: 'Sorteer op hoofdgenre',
  },
  {
    value: 'rating',
    label: 'Rating',
    ariaLabel: 'Sorteer op hoogste beoordeling',
  },
  {
    value: 'desc',
    label: 'Datum',
    ariaLabel: 'Sorteer op nieuwste releasedatum',
  },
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
    rawSort === 'title' ||
      rawSort === 'genre' ||
      rawSort === 'rating' ||
      rawSort === 'desc' ||
      rawSort === 'asc'
      ? rawSort
      : DEFAULT_MEDIA_FILTERS.sort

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
      const releaseTime = Date.parse(item.release_date)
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

function compareByTitle(
  itemA: FilterableMediaItem,
  itemB: FilterableMediaItem
): number {
  const titleA = (itemA.title ?? '').trim()
  const titleB = (itemB.title ?? '').trim()

  if (!titleA && !titleB) return 0
  if (!titleA) return 1
  if (!titleB) return -1

  return titleA.localeCompare(titleB, 'nl-NL', {
    sensitivity: 'base',
    numeric: true,
  })
}

function compareByReleaseDate(
  itemA: FilterableMediaItem,
  itemB: FilterableMediaItem,
  direction: 'asc' | 'desc'
): number {
  const timeA = itemA.release_date ? Date.parse(itemA.release_date) : NaN
  const timeB = itemB.release_date ? Date.parse(itemB.release_date) : NaN

  const isInvalidA = isNaN(timeA)
  const isInvalidB = isNaN(timeB)

  if (isInvalidA && isInvalidB) return compareByTitle(itemA, itemB)
  if (isInvalidA) return 1
  if (isInvalidB) return -1

  const dateDiff = direction === 'asc' ? timeA - timeB : timeB - timeA
  return dateDiff !== 0 ? dateDiff : compareByTitle(itemA, itemB)
}

function compareByLeadingGenre(
  itemA: FilterableMediaItem,
  itemB: FilterableMediaItem
): number {
  const firstGenreIdA = itemA.genre_ids?.[0]
  const firstGenreIdB = itemB.genre_ids?.[0]

  const labelA =
    typeof firstGenreIdA === 'number' ? getGenreLabelById(firstGenreIdA) : null
  const labelB =
    typeof firstGenreIdB === 'number' ? getGenreLabelById(firstGenreIdB) : null

  if (!labelA && !labelB) return compareByTitle(itemA, itemB)
  if (!labelA) return 1
  if (!labelB) return -1

  const genreDiff = labelA.localeCompare(labelB, 'nl-NL', { sensitivity: 'base' })
  return genreDiff !== 0 ? genreDiff : compareByTitle(itemA, itemB)
}

function compareByRating(
  itemA: FilterableMediaItem,
  itemB: FilterableMediaItem
): number {
  const ratingA =
    typeof itemA.vote_average === 'number' &&
      Number.isFinite(itemA.vote_average) &&
      itemA.vote_average > 0
      ? itemA.vote_average
      : null
  const ratingB =
    typeof itemB.vote_average === 'number' &&
      Number.isFinite(itemB.vote_average) &&
      itemB.vote_average > 0
      ? itemB.vote_average
      : null

  if (ratingA === null && ratingB === null) return compareByTitle(itemA, itemB)
  if (ratingA === null) return 1
  if (ratingB === null) return -1

  const ratingDiff = ratingB - ratingA
  return ratingDiff !== 0 ? ratingDiff : compareByTitle(itemA, itemB)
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

  const filteredItems = items.filter((item) => {
    if (!matchesTypeAndPeriod(item)) {
      return false
    }

    return matchesGenreFilter(item.genre_ids, activeFilters.genre)
  })

  const boundedItems =
    activeFilters.period === 'last_10'
      ? filteredItems
        .sort((itemA, itemB) => compareByReleaseDate(itemA, itemB, 'desc'))
        .slice(0, 10)
      : filteredItems

  return boundedItems.sort((itemA, itemB) => {
    if (activeFilters.sort === 'genre') {
      return compareByLeadingGenre(itemA, itemB)
    }

    if (activeFilters.sort === 'rating') {
      return compareByRating(itemA, itemB)
    }

    if (activeFilters.sort === 'asc' || activeFilters.sort === 'desc') {
      return compareByReleaseDate(itemA, itemB, activeFilters.sort)
    }

    return compareByTitle(itemA, itemB)
  })
}

function resolveSortGroupMeta(
  item: FilterableMediaItem,
  sort: FilterSortOrder
): { key: string; heading: string } {
  if (sort === 'genre') {
    const firstGenreId = item.genre_ids?.[0]
    const genreLabel =
      typeof firstGenreId === 'number' ? getGenreLabelById(firstGenreId) : null

    if (!genreLabel) {
      return { key: 'genre-unknown', heading: 'Overig' }
    }

    return {
      key: `genre-${genreLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      heading: genreLabel,
    }
  }

  if (sort === 'rating') {
    const rawRating =
      typeof item.vote_average === 'number' &&
      Number.isFinite(item.vote_average) &&
      item.vote_average > 0
        ? item.vote_average
        : null

    if (rawRating === null) {
      return { key: 'rating-none', heading: 'Geen beoordeling' }
    }

    const roundedRating = Math.min(10, Math.round(rawRating * 10) / 10)
    const upperBound = Math.min(10, Math.max(1, Math.ceil(roundedRating)))
    const heading =
      upperBound === 1
        ? '0 – 1'
        : `${(upperBound - 1 + 0.1).toFixed(1)} – ${upperBound}`

    return {
      key: `rating-${upperBound}`,
      heading,
    }
  }

  if (sort === 'desc' || sort === 'asc') {
    const timestamp = item.release_date ? Date.parse(item.release_date) : NaN
    const releaseYear = !isNaN(timestamp)
      ? formatReleaseYear(item.release_date, '')
      : ''

    if (!releaseYear) {
      return { key: 'year-unknown', heading: 'Onbekend jaar' }
    }

    return {
      key: `year-${releaseYear}`,
      heading: releaseYear,
    }
  }

  const trimmedTitle = (item.title ?? '').trim()
  if (!trimmedTitle) {
    return { key: 'letter-unknown', heading: 'Overig' }
  }

  const baseFirstChar = trimmedTitle
    .charAt(0)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()

  if (/^[A-Z]$/.test(baseFirstChar)) {
    return {
      key: `letter-${baseFirstChar}`,
      heading: baseFirstChar,
    }
  }

  return {
    key: 'letter-0-9',
    heading: '0 – 9',
  }
}

export function groupMediaBySort<T extends FilterableMediaItem>(
  items: T[],
  sort: FilterSortOrder = DEFAULT_MEDIA_FILTERS.sort
): MediaSortGroup<T>[] {
  if (items.length === 0) {
    return []
  }

  const groupsByKey = new Map<string, MediaSortGroup<T>>()

  for (const item of items) {
    const { key, heading } = resolveSortGroupMeta(item, sort)
    const existingGroup = groupsByKey.get(key)

    if (existingGroup) {
      existingGroup.items.push(item)
    } else {
      groupsByKey.set(key, {
        key,
        heading,
        items: [item],
      })
    }
  }

  return Array.from(groupsByKey.values())
}
