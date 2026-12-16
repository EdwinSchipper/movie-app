import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getTrendingMovies } from '@/lib/tmdb'
import {
  aggregateTopGenresFromMediaCounts,
  discoverRecommendedMovies,
} from '@/lib/tmdb/genres'
import type {
  FeaturedRecommendationItem,
  MediaType,
  WatchedGenreStat,
  WatchedMediaCount,
} from '@/types'

interface RawWatchedMediaCountRow {
  tmdb_id: number
  media_type: MediaType
  watch_count: number | string
}

const getWatchedMediaCounts = cache(async (): Promise<WatchedMediaCount[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_watched_media_counts')

  if (error) {
    console.error('Fout bij ophalen bekeken media-aantallen:', error.message)
    return []
  }

  return ((data as RawWatchedMediaCountRow[] | null) ?? [])
    .map((row) => ({
      tmdb_id: Number(row.tmdb_id),
      media_type: row.media_type,
      watch_count: Number(row.watch_count),
    }))
    .filter((row) => row.watch_count > 0)
})

export const getTopWatchedGenres = cache(async (
  limit: number = 3
): Promise<WatchedGenreStat[]> => {
  const normalizedCounts = await getWatchedMediaCounts()
  return aggregateTopGenresFromMediaCounts(normalizedCounts, limit)
})

export const getGenreBasedRecommendations = cache(async (
  limit: number = 4
): Promise<FeaturedRecommendationItem[]> => {
  const [topGenres, watchedCounts, trendingMovies] = await Promise.all([
    getTopWatchedGenres(3),
    getWatchedMediaCounts(),
    getTrendingMovies('day'),
  ])

  const heroMovie =
    trendingMovies.find((movie) => movie.backdrop_path) ?? trendingMovies[0]

  return discoverRecommendedMovies({
    topGenres,
    watchedCounts,
    excludeHeroMovieId: heroMovie?.id ?? null,
    limit,
  })
})
