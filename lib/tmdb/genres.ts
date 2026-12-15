import { cache } from 'react'
import {
  DEFAULT_MEDIA_FILTERS,
  filterAndSortMedia,
  getGenreLabelById,
  preFilterMediaCandidates,
} from '@/lib/utils'
import type {
  FilterableMediaItem,
  Genre,
  MediaFilters,
  MediaType,
  WatchedGenreStat,
  WatchedMediaCount,
} from '@/types'
import { fetchFromTmdb } from './client'

const TMDB_GENRE_REVALIDATE_SECONDS = 604800
const TMDB_GENRE_CONCURRENCY = 8
const TMDB_MAX_LAZY_GENRE_ITEMS = 250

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
