import { cacheLife, cacheTag } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import {
  aggregateTopGenresFromMediaCounts,
  discoverRecommendedMovies,
  getCachedDailyTrendingMovies,
} from '@/lib/tmdb/discover'
import type {
  FeaturedRecommendationItem,
  MediaType,
  WatchedGenreStat,
  WatchedMediaCount,
} from '@/types'

export const WATCHED_STATS_CACHE_TAG = 'watched-stats'

interface RawWatchedMediaCountRow {
  tmdb_id: number
  media_type: MediaType
  watch_count: number | string
}

interface WatchedMediaCountsResult {
  counts: WatchedMediaCount[]
  hasError: boolean
}

async function getWatchedMediaCounts(): Promise<WatchedMediaCountsResult> {
  'use cache'
  cacheTag(WATCHED_STATS_CACHE_TAG)

  const supabase = createPublicClient()
  const { data, error } = await supabase.rpc('get_watched_media_counts')

  if (error) {
    console.error('Fout bij ophalen bekeken media-aantallen:', error.message)
    cacheLife('minutes')
    return { counts: [], hasError: true }
  }

  cacheLife('hours')

  const counts = ((data as RawWatchedMediaCountRow[] | null) ?? [])
    .map((row) => ({
      tmdb_id: Number(row.tmdb_id),
      media_type: row.media_type,
      watch_count: Number(row.watch_count),
    }))
    .filter((row) => row.watch_count > 0)

  return { counts, hasError: false }
}

export async function getTopWatchedGenres(
  limit: number = 3
): Promise<WatchedGenreStat[]> {
  'use cache'
  cacheTag(WATCHED_STATS_CACHE_TAG)

  const { counts, hasError } = await getWatchedMediaCounts()
  if (hasError) {
    cacheLife('minutes')
    return []
  }

  cacheLife('hours')
  return aggregateTopGenresFromMediaCounts(counts, limit)
}

export async function getGenreBasedRecommendations(
  limit: number = 4
): Promise<FeaturedRecommendationItem[]> {
  'use cache'
  cacheTag(WATCHED_STATS_CACHE_TAG)

  const [topGenres, watchedResult, trendingMovies] = await Promise.all([
    getTopWatchedGenres(3),
    getWatchedMediaCounts(),
    getCachedDailyTrendingMovies(),
  ])

  const heroMovie =
    trendingMovies.find((movie) => movie.backdrop_path) ?? trendingMovies[0]

  const recommendations = await discoverRecommendedMovies({
    topGenres,
    watchedCounts: watchedResult.counts,
    excludeHeroMovieId: heroMovie?.id ?? null,
    limit,
  })

  if (watchedResult.hasError || recommendations.length === 0) {
    cacheLife('minutes')
    return recommendations
  }

  cacheLife('hours')
  return recommendations
}
