import { cache } from 'react'
import { cacheLife } from 'next/cache'
import {
  DEFAULT_MEDIA_FILTERS,
  MOVIE_GENRE_OPTIONS,
  filterAndSortMedia,
  getGenreLabelById,
  groupMediaBySort,
  parseMediaFilters,
  preFilterMediaCandidates,
} from '@/lib/utils'
import type {
  FeaturedRecommendationItem,
  FilterableMediaItem,
  Genre,
  MediaFilters,
  MediaSearchParams,
  MediaSortGroup,
  MediaType,
  Movie,
  WatchedGenreStat,
  WatchedMediaCount,
} from '@/types'
import { fetchFromTmdb } from './client'

const TMDB_GENRE_REVALIDATE_SECONDS = 604800
const TMDB_DISCOVER_REVALIDATE_SECONDS = 3600
const TMDB_GENRE_CONCURRENCY = 8
const TMDB_MAX_LAZY_GENRE_ITEMS = 250

const VALID_MOVIE_GENRE_IDS = new Set<number>(
  MOVIE_GENRE_OPTIONS
    .filter((option) => option.value !== 'all')
    .map((option) => Number(option.value))
)

const TV_TO_MOVIE_GENRE_IDS: Record<number, number[]> = {
  10759: [28, 12],
  10765: [878, 14],
  10768: [10752],
  10762: [10751],
}

interface TmdbDiscoverMovieRow {
  id: number
  title: string
  poster_path?: string | null
  backdrop_path?: string | null
  release_date?: string | null
  vote_average?: number | null
  overview?: string | null
  genre_ids?: number[] | null
}

const getMediaGenreIds = cache(async (
  tmdbId: number,
  mediaType: MediaType
): Promise<number[]> => {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0 || (mediaType !== 'movie' && mediaType !== 'tv')) {
    return []
  }

  const endpoint =
    mediaType === 'tv'
      ? `/tv/${encodeURIComponent(String(tmdbId))}`
      : `/movie/${encodeURIComponent(String(tmdbId))}`

  try {
    const details = await fetchFromTmdb<{ genres?: Genre[] }>(
      endpoint,
      {},
      { revalidate: TMDB_GENRE_REVALIDATE_SECONDS, allowNotFound: true }
    )

    if (!details || !Array.isArray(details.genres)) {
      return []
    }

    return details.genres
      .map((genre) => genre.id)
      .filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id > 0)
  } catch (error) {
    console.warn(
      `Kon TMDB genres niet ophalen voor ${mediaType}:${tmdbId}:`,
      error instanceof Error ? error.message : 'Onbekende fout'
    )
    return []
  }
})

async function enrichMediaItemsWithGenres<
  T extends { tmdb_id: number; media_type: MediaType; genre_ids?: number[] | null }
>(items: T[]): Promise<T[]> {
  if (
    items.length === 0 ||
    items.every((item) => Array.isArray(item.genre_ids) && item.genre_ids.length > 0)
  ) {
    return items
  }

  const enriched = new Array<T>(items.length)
  let cursor = 0
  const workerCount = Math.min(TMDB_GENRE_CONCURRENCY, items.length)

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < items.length) {
        const currentIndex = cursor
        cursor += 1
        const item = items[currentIndex]

        if (Array.isArray(item.genre_ids) && item.genre_ids.length > 0) {
          enriched[currentIndex] = item
          continue
        }

        const fetchedGenreIds = await getMediaGenreIds(item.tmdb_id, item.media_type)
        enriched[currentIndex] = {
          ...item,
          genre_ids: fetchedGenreIds,
        }
      }
    })
  )

  return enriched
}

async function filterMediaWithLazyGenres<
  T extends FilterableMediaItem & { tmdb_id: number }
>(items: T[], activeFilters: MediaFilters): Promise<T[]> {
  if (!Array.isArray(items) || items.length === 0) {
    return []
  }

  const needsGenreEnrichment =
    Boolean(activeFilters) &&
    (activeFilters.genre !== DEFAULT_MEDIA_FILTERS.genre ||
      activeFilters.sort === 'genre')

  if (!activeFilters || !needsGenreEnrichment) {
    return filterAndSortMedia(items, activeFilters)
  }

  const preFilteredCandidates = preFilterMediaCandidates(items, activeFilters).slice(
    0,
    TMDB_MAX_LAZY_GENRE_ITEMS
  )

  if (preFilteredCandidates.length === 0) {
    return []
  }

  const enrichedCandidates = await enrichMediaItemsWithGenres(preFilteredCandidates)
  return filterAndSortMedia(enrichedCandidates, activeFilters)
}

export async function resolveFilteredMediaGroups<
  T extends FilterableMediaItem & { tmdb_id: number }
>(
  items: T[],
  searchParams?: MediaSearchParams
): Promise<MediaSortGroup<T>[]> {
  if (!Array.isArray(items) || items.length === 0) {
    return []
  }

  const resolvedParams = searchParams ? await searchParams : undefined
  const activeFilters = parseMediaFilters(resolvedParams)
  const sortedItems = await filterMediaWithLazyGenres(items, activeFilters)

  return groupMediaBySort(sortedItems, activeFilters.sort)
}

export async function getCachedDailyTrendingMovies(): Promise<Movie[]> {
  'use cache'

  try {
    const data = await fetchFromTmdb<{ results?: Movie[] }>('/trending/movie/day')
    const results = data.results ?? []

    if (results.length === 0) {
      cacheLife('minutes')
      return []
    }

    cacheLife('hours')
    return results
  } catch (error) {
    console.warn(
      'Kon dagelijkse trending films niet ophalen:',
      error instanceof Error ? error.message : 'Onbekende fout'
    )
    cacheLife('minutes')
    return []
  }
}

function resolveDiscoverMovieGenreIds(topGenres: WatchedGenreStat[]): number[] {
  const movieGenreIds: number[] = []

  for (const stat of topGenres) {
    const candidates = VALID_MOVIE_GENRE_IDS.has(stat.genreId)
      ? [stat.genreId]
      : (TV_TO_MOVIE_GENRE_IDS[stat.genreId] ?? [])

    for (const candidateId of candidates) {
      if (!movieGenreIds.includes(candidateId)) {
        movieGenreIds.push(candidateId)
      }
    }
  }

  return movieGenreIds
}

function buildMovieGenreLabels(
  genreIds: number[] | null | undefined,
  preferredGenreIds: Set<number>,
  maxLabels: number = 2
): string[] {
  if (!Array.isArray(genreIds) || genreIds.length === 0) {
    return []
  }

  const orderedIds = [...genreIds].sort((idA, idB) => {
    const aPreferred = preferredGenreIds.has(idA) ? 0 : 1
    const bPreferred = preferredGenreIds.has(idB) ? 0 : 1
    return aPreferred - bPreferred
  })

  const labels: string[] = []
  for (const genreId of orderedIds) {
    const label = getGenreLabelById(genreId)
    if (label && !labels.includes(label)) {
      labels.push(label)
    }
    if (labels.length >= maxLabels) {
      break
    }
  }

  return labels
}

export async function discoverRecommendedMovies(options: {
  topGenres: WatchedGenreStat[]
  watchedCounts?: WatchedMediaCount[]
  excludeHeroMovieId?: number | null
  limit?: number
}): Promise<FeaturedRecommendationItem[]> {
  const normalizedLimit = Number.isFinite(options.limit) ? Math.trunc(options.limit ?? 4) : 4
  const safeLimit = Math.min(12, Math.max(1, normalizedLimit))

  const discoverGenreIds = resolveDiscoverMovieGenreIds(options.topGenres).slice(0, 2)
  const preferredGenreSet = new Set<number>(discoverGenreIds)

  const queryParams: Record<string, string> = {
    sort_by: 'popularity.desc',
    'vote_average.gte': '7.2',
    'vote_count.gte': '400',
    include_adult: 'false',
    page: '1',
  }

  if (discoverGenreIds.length > 0) {
    queryParams.with_genres = discoverGenreIds.join('|')
  }

  let results: TmdbDiscoverMovieRow[] = []

  try {
    const data = await fetchFromTmdb<{ results?: TmdbDiscoverMovieRow[] }>(
      '/discover/movie',
      queryParams,
      { revalidate: TMDB_DISCOVER_REVALIDATE_SECONDS }
    )
    results = data.results ?? []
  } catch (error) {
    console.warn(
      'Kon aanbevolen films via TMDB Discover niet ophalen:',
      error instanceof Error ? error.message : 'Onbekende fout'
    )
    return []
  }

  const candidates = results.filter(
    (movie) =>
      Boolean(movie.backdrop_path) &&
      movie.id !== options.excludeHeroMovieId
  )

  const watchedMovieIds = new Set<number>(
    (options.watchedCounts ?? [])
      .filter((row) => row.media_type === 'movie')
      .map((row) => row.tmdb_id)
  )

  const freshMovies = candidates.filter((movie) => !watchedMovieIds.has(movie.id))
  const alreadyWatchedMovies = candidates.filter((movie) => watchedMovieIds.has(movie.id))
  const selectedMovies = [...freshMovies, ...alreadyWatchedMovies].slice(0, safeLimit)

  return selectedMovies.map((movie): FeaturedRecommendationItem => ({
    tmdb_id: movie.id,
    media_type: 'movie',
    title: movie.title,
    poster_path: movie.poster_path ?? null,
    backdrop_path: movie.backdrop_path ?? null,
    release_date: movie.release_date ?? null,
    vote_average: movie.vote_average ?? null,
    overview: movie.overview ?? null,
    genreLabels: buildMovieGenreLabels(movie.genre_ids, preferredGenreSet, 2),
  }))
}

export async function aggregateTopGenresFromMediaCounts(
  items: WatchedMediaCount[],
  limit: number = 3
): Promise<WatchedGenreStat[]> {
  if (!Array.isArray(items) || items.length === 0) {
    return []
  }

  const validItems: (WatchedMediaCount & { genre_ids?: number[] | null })[] = items
    .filter(
      (item) =>
        Number.isInteger(item.tmdb_id) &&
        item.tmdb_id > 0 &&
        (item.media_type === 'movie' || item.media_type === 'tv') &&
        Number.isFinite(item.watch_count) &&
        item.watch_count > 0
    )
    .slice(0, TMDB_MAX_LAZY_GENRE_ITEMS)

  if (validItems.length === 0) {
    return []
  }

  const totalWatchedItems = validItems.reduce((sum, item) => sum + item.watch_count, 0)
  if (totalWatchedItems <= 0) {
    return []
  }

  const enrichedItems = await enrichMediaItemsWithGenres(validItems)
  const countsByGenreId = new Map<number, number>()

  for (const item of enrichedItems) {
    const uniqueGenreIds = new Set(item.genre_ids ?? [])
    for (const genreId of uniqueGenreIds) {
      countsByGenreId.set(genreId, (countsByGenreId.get(genreId) ?? 0) + item.watch_count)
    }
  }

  const normalizedLimit = Number.isFinite(limit) ? Math.trunc(limit) : 3
  const safeLimit = Math.min(25, Math.max(1, normalizedLimit))

  return Array.from(countsByGenreId.entries())
    .map(([genreId, watchedCount]): WatchedGenreStat => ({
      genreId,
      genreName: getGenreLabelById(genreId) ?? `Genre ${genreId}`,
      watchedCount,
      percentage: Math.min(100, Math.max(0, Math.round((watchedCount / totalWatchedItems) * 100))),
    }))
    .sort((genreA, genreB) => {
      if (genreB.watchedCount !== genreA.watchedCount) {
        return genreB.watchedCount - genreA.watchedCount
      }
      return genreA.genreName.localeCompare(genreB.genreName, 'nl-NL')
    })
    .slice(0, safeLimit)
}
