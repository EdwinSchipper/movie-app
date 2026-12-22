import { cache } from 'react'
import {
  DEFAULT_MEDIA_FILTERS,
  filterAndSortMedia,
  groupMediaBySort,
  parseMediaFilters,
  preFilterMediaCandidates,
} from '@/lib/utils'
import type {
  FilterableMediaItem,
  Genre,
  MediaFilters,
  MediaSearchParams,
  MediaSortGroup,
  MediaType,
} from '@/types'
import { fetchFromTmdb } from './client'

const TMDB_GENRE_REVALIDATE_SECONDS = 604800
const TMDB_GENRE_CONCURRENCY = 8
export const TMDB_MAX_LAZY_GENRE_ITEMS = 250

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

export async function enrichMediaItemsWithGenres<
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
