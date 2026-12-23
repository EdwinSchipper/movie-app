'use client'

import { useEffect, useState } from 'react'
import { getWatchlistIds } from '@/lib/watchlist'
import type { MediaType } from '@/types'

export interface UseWatchlistIdsResult {
  isAuthenticated: boolean
  isSaved: boolean
  setSaved: (nextSaved: boolean) => void
}

export function useWatchlistIds(
  mediaType: MediaType,
  tmdbId: number,
  initialSaved: boolean = false
): UseWatchlistIdsResult {
  const itemKey = `${mediaType}:${tmdbId}`
  const [isSaved, setIsSaved] = useState(initialSaved)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    let isMounted = true

    function syncFromCache() {
      loadWatchlistCache().then((cache) => {
        if (!isMounted) return
        setIsAuthenticated(cache.isAuthenticated)
        setIsSaved(cache.ids.has(itemKey))
      })
    }

    syncFromCache()
    listeners.add(syncFromCache)

    return () => {
      isMounted = false
      listeners.delete(syncFromCache)
    }
  }, [itemKey])

  function setSaved(nextSaved: boolean) {
    setIsSaved(nextSaved)
    setWatchlistItemSaved(mediaType, tmdbId, nextSaved)
  }

  return { isAuthenticated, isSaved, setSaved }
}

export function setWatchlistItemSaved(
  mediaType: MediaType,
  tmdbId: number,
  nextSaved: boolean
): void {
  const itemKey = `${mediaType}:${tmdbId}`

  loadWatchlistCache().then((cache) => {
    if (cache.ids.has(itemKey) === nextSaved) return

    if (nextSaved) {
      cache.ids.add(itemKey)
    } else {
      cache.ids.delete(itemKey)
    }

    for (const notify of listeners) {
      notify()
    }
  })
}

interface WatchlistCache {
  isAuthenticated: boolean
  ids: Set<string>
}

let watchlistCachePromise: Promise<WatchlistCache> | null = null
const listeners = new Set<() => void>()

function loadWatchlistCache(): Promise<WatchlistCache> {
  if (!watchlistCachePromise) {
    watchlistCachePromise = getWatchlistIds()
      .then((result) => ({
        isAuthenticated: result.isAuthenticated,
        ids: new Set(result.ids),
      }))
      .catch(() => ({
        isAuthenticated: false,
        ids: new Set<string>(),
      }))
  }

  return watchlistCachePromise
}
