'use server'

import { cache } from 'react'
import {
  DEFAULT_MEDIA_FILTERS,
  filterAndSortMedia,
  preFilterMediaCandidates,
} from '@/lib/utils'
import type {
  FilterableMediaItem,
  Genre,
  MediaFilters,
  MediaType,
  TimeWindow,
  TvShow,
  Movie,
  MovieDetails,
  TvShowDetails,
  SearchItem,
  SearchMovieItem,
  SearchTvItem,
} from '@/types'
import { fetchFromTmdb } from './client'

const TMDB_GENRE_REVALIDATE_SECONDS = 604800
const TMDB_GENRE_CONCURRENCY = 8
const TMDB_MAX_LAZY_GENRE_ITEMS = 250

interface FindByIdResponse {
  movie_results?: SearchMovieItem[]
  tv_results?: SearchTvItem[]
}

export const getTrendingTv = cache(async (range: TimeWindow = 'day'): Promise<TvShow[]> => {
  const data = await fetchFromTmdb<{ results?: TvShow[] }>(`/trending/tv/${range}`)
  return data.results || []
})

export const getTrendingMovies = cache(async (range: TimeWindow = 'day'): Promise<Movie[]> => {
  const data = await fetchFromTmdb<{ results?: Movie[] }>(`/trending/movie/${range}`)
  return data.results || []
})

export const getMovieDetails = cache(async (
  id: string | number
): Promise<MovieDetails | null> => {
  const normalizedId = String(id).trim()
  if (!normalizedId) {
    return null
  }

  return fetchFromTmdb<MovieDetails>(
    `/movie/${encodeURIComponent(normalizedId)}`,
    {},
    { allowNotFound: true }
  )
})

export const getTvDetails = cache(async (
  id: string | number
): Promise<TvShowDetails | null> => {
  const normalizedId = String(id).trim()
  if (!normalizedId) {
    return null
  }

  return fetchFromTmdb<TvShowDetails>(
    `/tv/${encodeURIComponent(normalizedId)}`,
    {},
    { allowNotFound: true }
  )
})

export async function searchMulti(query: string): Promise<SearchItem[]> {
  const trimmed = query?.trim()
  if (!trimmed) {
    return []
  }

  if (/^tt\d{7,10}$/i.test(trimmed)) {
    const data = await fetchFromTmdb<FindByIdResponse>(
      `/find/${encodeURIComponent(trimmed)}`,
      { external_source: 'imdb_id' },
      { revalidate: 3600, allowNotFound: true }
    )

    if (!data) {
      return []
    }

    return [
      ...(data.movie_results || []),
      ...(data.tv_results || []),
    ]
  }

  const data = await fetchFromTmdb<{ results?: SearchItem[] }>(
    '/search/multi',
    {
      query: trimmed,
      include_adult: 'false',
      page: '1',
    },
    { revalidate: 60 }
  )

  return (data.results || []).filter(
    (item): item is SearchItem => item.media_type === 'movie' || item.media_type === 'tv'
  )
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

export async function filterMediaWithLazyGenres<
  T extends FilterableMediaItem & { tmdb_id: number }
>(items: T[], activeFilters: MediaFilters): Promise<T[]> {
  if (!Array.isArray(items) || items.length === 0) {
    return []
  }

  if (!activeFilters || activeFilters.genre === DEFAULT_MEDIA_FILTERS.genre) {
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
