import type {
  FilterGenre,
  FilterMediaType,
  FilterOption,
  FilterSortOrder,
  FilterableMediaItem,
  MediaFilters,
  MediaSortGroup,
  RawMediaFilterParams,
  SortFilterOption,
} from '@/types'
import { formatReleaseYear } from './format'
import {
  getGenreLabelById,
  isValidFilterGenre,
  matchesGenreFilter,
  normalizeGenreForType,
} from './genre-options'

export const RATING_FILTER_MIN = 0
export const RATING_FILTER_MAX = 10
export const RATING_FILTER_STEP = 0.5

export const DEFAULT_MEDIA_FILTERS: MediaFilters = {
  type: 'all',
  genre: 'all',
  sort: 'title',
  minRating: RATING_FILTER_MIN,
  maxRating: RATING_FILTER_MAX,
}

export const MEDIA_TYPE_OPTIONS: FilterOption<FilterMediaType>[] = [
  { value: 'all', label: 'Alles' },
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Series' },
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
    value: 'desc',
    label: 'Datum',
    ariaLabel: 'Sorteer op nieuwste releasedatum',
  },
]

export function parseMediaFilters(
  params?: RawMediaFilterParams | null
): MediaFilters {
  const rawType = typeof params?.type === 'string' ? params.type : ''
  const rawGenre = typeof params?.genre === 'string' ? params.genre : ''
  const rawSort = typeof params?.sort === 'string' ? params.sort : ''

  const type: FilterMediaType =
    rawType === 'movie' || rawType === 'tv' ? rawType : DEFAULT_MEDIA_FILTERS.type

  const parsedGenre: FilterGenre = isValidFilterGenre(rawGenre)
    ? rawGenre
    : DEFAULT_MEDIA_FILTERS.genre

  const genre = normalizeGenreForType(parsedGenre, type)

  const sort: FilterSortOrder =
    rawSort === 'title' ||
      rawSort === 'genre' ||
      rawSort === 'desc' ||
      rawSort === 'asc'
      ? rawSort
      : DEFAULT_MEDIA_FILTERS.sort

  const parsedMin = parseRatingBound(
    params?.minRating,
    DEFAULT_MEDIA_FILTERS.minRating
  )
  const parsedMax = parseRatingBound(
    params?.maxRating,
    DEFAULT_MEDIA_FILTERS.maxRating
  )

  return {
    type,
    genre,
    sort,
    minRating: Math.min(parsedMin, parsedMax),
    maxRating: Math.max(parsedMin, parsedMax),
  }
}

export function preFilterMediaCandidates<T extends FilterableMediaItem>(
  items: T[],
  filters: Pick<MediaFilters, 'type' | 'minRating' | 'maxRating'>
): T[] {
  return items.filter((item) => matchesTypeAndRating(item, filters))
}

export function filterAndSortMedia<T extends FilterableMediaItem>(
  items: T[],
  filters: Partial<MediaFilters> = {}
): T[] {
  const activeFilters: MediaFilters = {
    ...DEFAULT_MEDIA_FILTERS,
    ...filters,
  }

  const filteredItems = items.filter(
    (item) =>
      matchesTypeAndRating(item, activeFilters) &&
      matchesGenreFilter(item.genre_ids, activeFilters.genre)
  )

  return filteredItems.sort((itemA, itemB) =>
    compareMediaItems(itemA, itemB, activeFilters.sort)
  )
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

function parseRatingBound(rawValue: unknown, fallback: number): number {
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return fallback
  }

  const parsed = Number(rawValue)
  if (!Number.isFinite(parsed)) {
    return fallback
  }

  const stepped = Math.round(parsed / RATING_FILTER_STEP) * RATING_FILTER_STEP
  return Math.min(RATING_FILTER_MAX, Math.max(RATING_FILTER_MIN, stepped))
}

function matchesTypeAndRating(
  item: FilterableMediaItem,
  filters: Pick<MediaFilters, 'type' | 'minRating' | 'maxRating'>
): boolean {
  if (filters.type !== 'all' && item.media_type !== filters.type) {
    return false
  }

  if (
    filters.minRating <= RATING_FILTER_MIN &&
    filters.maxRating >= RATING_FILTER_MAX
  ) {
    return true
  }

  const voteAverage = item.vote_average
  if (
    typeof voteAverage !== 'number' ||
    !Number.isFinite(voteAverage) ||
    voteAverage <= 0
  ) {
    return filters.minRating <= RATING_FILTER_MIN
  }

  const roundedRating = Math.round(voteAverage * 10) / 10
  return (
    roundedRating >= filters.minRating && roundedRating <= filters.maxRating
  )
}

function compareMediaItems(
  itemA: FilterableMediaItem,
  itemB: FilterableMediaItem,
  sort: FilterSortOrder
): number {
  if (sort === 'genre') {
    return compareByLeadingGenre(itemA, itemB)
  }

  if (sort === 'asc' || sort === 'desc') {
    return compareByReleaseDate(itemA, itemB, sort)
  }

  return compareByTitle(itemA, itemB)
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

  const genreDiff = labelA.localeCompare(labelB, 'nl-NL', {
    sensitivity: 'base',
  })
  return genreDiff !== 0 ? genreDiff : compareByTitle(itemA, itemB)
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
