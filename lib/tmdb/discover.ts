import { cacheLife } from 'next/cache'
import {
  getGenreLabelById,
  resolveMovieGenreIdsForStat,
} from '@/lib/utils'
import type {
  FeaturedRecommendationItem,
  Movie,
  WatchedGenreStat,
  WatchedMediaCount,
} from '@/types'
import { fetchFromTmdb } from './client'
import {
  TMDB_MAX_LAZY_GENRE_ITEMS,
  enrichMediaItemsWithGenres,
} from './enrichment'

const TMDB_DISCOVER_REVALIDATE_SECONDS = 3600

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

interface DiscoverRecommendedMoviesOptions {
  topGenres: WatchedGenreStat[]
  watchedCounts?: WatchedMediaCount[]
  excludeHeroMovieId?: number | null
  limit?: number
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

export async function discoverRecommendedMovies(
  options: DiscoverRecommendedMoviesOptions
): Promise<FeaturedRecommendationItem[]> {
  const normalizedLimit = Number.isFinite(options.limit)
    ? Math.trunc(options.limit ?? 4)
    : 4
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
      Boolean(movie.backdrop_path) && movie.id !== options.excludeHeroMovieId
  )

  const watchedMovieIds = new Set<number>(
    (options.watchedCounts ?? [])
      .filter((row) => row.media_type === 'movie')
      .map((row) => row.tmdb_id)
  )

  const freshMovies = candidates.filter((movie) => !watchedMovieIds.has(movie.id))
  const alreadyWatchedMovies = candidates.filter((movie) =>
    watchedMovieIds.has(movie.id)
  )
  const selectedMovies = [...freshMovies, ...alreadyWatchedMovies].slice(
    0,
    safeLimit
  )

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

  const totalWatchedItems = validItems.reduce(
    (sum, item) => sum + item.watch_count,
    0
  )
  if (totalWatchedItems <= 0) {
    return []
  }

  const enrichedItems = await enrichMediaItemsWithGenres(validItems)
  const countsByGenreId = new Map<number, number>()

  for (const item of enrichedItems) {
    const uniqueGenreIds = new Set(item.genre_ids ?? [])
    for (const genreId of uniqueGenreIds) {
      countsByGenreId.set(
        genreId,
        (countsByGenreId.get(genreId) ?? 0) + item.watch_count
      )
    }
  }

  const normalizedLimit = Number.isFinite(limit) ? Math.trunc(limit) : 3
  const safeLimit = Math.min(25, Math.max(1, normalizedLimit))

  return Array.from(countsByGenreId.entries())
    .map(([genreId, watchedCount]): WatchedGenreStat => ({
      genreId,
      genreName: getGenreLabelById(genreId) ?? `Genre ${genreId}`,
      watchedCount,
      percentage: Math.min(
        100,
        Math.max(0, Math.round((watchedCount / totalWatchedItems) * 100))
      ),
    }))
    .sort((genreA, genreB) => {
      if (genreB.watchedCount !== genreA.watchedCount) {
        return genreB.watchedCount - genreA.watchedCount
      }
      return genreA.genreName.localeCompare(genreB.genreName, 'nl-NL')
    })
    .slice(0, safeLimit)
}

function resolveDiscoverMovieGenreIds(topGenres: WatchedGenreStat[]): number[] {
  const movieGenreIds: number[] = []

  for (const stat of topGenres) {
    for (const candidateId of resolveMovieGenreIdsForStat(stat.genreId)) {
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
