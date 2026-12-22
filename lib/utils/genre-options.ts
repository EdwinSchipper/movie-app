import type { FilterGenre, FilterMediaType, FilterOption } from '@/types'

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

const COMPOUND_TV_GENRE_IDS = new Set<FilterGenre>(['10759', '10765', '10768'])

export const ALL_GENRE_OPTIONS: FilterOption<FilterGenre>[] = [
  { value: 'all', label: 'Alle genres' },
  ...Array.from(
    new Map(
      [...MOVIE_GENRE_OPTIONS, ...TV_GENRE_OPTIONS]
        .filter(
          (option) =>
            option.value !== 'all' && !COMPOUND_TV_GENRE_IDS.has(option.value)
        )
        .map((option) => [option.value, option])
    ).values()
  ).sort((optionA, optionB) =>
    optionA.label.localeCompare(optionB.label, 'nl-NL')
  ),
]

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

const TV_TO_MOVIE_GENRE_IDS: Record<number, number[]> = {
  10759: [28, 12],
  10765: [878, 14],
  10768: [10752],
  10762: [10751],
}

const VALID_FILTER_GENRES = new Set<FilterGenre>([
  ...MOVIE_GENRE_OPTIONS.map((option) => option.value),
  ...TV_GENRE_OPTIONS.map((option) => option.value),
])

const VALID_MOVIE_GENRE_IDS = new Set<number>(
  MOVIE_GENRE_OPTIONS
    .filter((option) => option.value !== 'all')
    .map((option) => Number(option.value))
)

const GENRE_LABELS_BY_ID = new Map<number, string>(
  [...MOVIE_GENRE_OPTIONS, ...TV_GENRE_OPTIONS]
    .filter((option) => option.value !== 'all')
    .map((option) => [Number(option.value), option.label])
)

export function getGenreLabelById(genreId: number): string | null {
  return GENRE_LABELS_BY_ID.get(genreId) ?? null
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

export function isValidFilterGenre(value: string): value is FilterGenre {
  return VALID_FILTER_GENRES.has(value as FilterGenre)
}

export function matchesGenreFilter(
  itemGenreIds: number[] | null | undefined,
  selectedGenre: FilterGenre
): boolean {
  if (selectedGenre === 'all') return true
  if (!Array.isArray(itemGenreIds) || itemGenreIds.length === 0) return false

  const acceptedIds =
    GENRE_EQUIVALENT_IDS[selectedGenre] ?? [Number(selectedGenre)]
  return itemGenreIds.some((id) => acceptedIds.includes(id))
}

export function resolveMovieGenreIdsForStat(genreId: number): number[] {
  if (VALID_MOVIE_GENRE_IDS.has(genreId)) {
    return [genreId]
  }
  return TV_TO_MOVIE_GENRE_IDS[genreId] ?? []
}
