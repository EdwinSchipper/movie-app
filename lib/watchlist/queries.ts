'use server'

import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import { getWatchlistItemKey } from '@/lib/utils'
import type {
  MediaType,
  WatchlistItem,
  WatchlistStatus,
  WatchlistStatusMap,
} from '@/types'

export const getWatchlist = cache(async (): Promise<WatchlistItem[]> => {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('watchlist')
    .select('id, user_id, tmdb_id, media_type, title, poster_path, release_date, vote_average, overview, status, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Fout bij ophalen watchlist:', error.message)
    return []
  }

  return (data as WatchlistItem[]) || []
})

export const getWatchlistStatus = cache(async (
  tmdbId: number,
  mediaType: MediaType
): Promise<WatchlistStatus | null> => {
  if (!tmdbId || (mediaType !== 'movie' && mediaType !== 'tv')) {
    return null
  }

  const user = await getCurrentUser()
  if (!user) {
    return null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('watchlist')
    .select('status')
    .eq('user_id', user.id)
    .eq('tmdb_id', tmdbId)
    .eq('media_type', mediaType)
    .maybeSingle()

  if (error) {
    console.error('Fout bij ophalen getWatchlistStatus:', error.message)
    return null
  }

  return (data?.status as WatchlistStatus) ?? null
})

export const getWatchlistCount = cache(async (): Promise<number> => {
  const user = await getCurrentUser()
  if (!user) {
    return 0
  }

  const supabase = await createClient()

  const { count, error } = await supabase
    .from('watchlist')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (error) {
    console.error('Fout bij ophalen watchlist-aantal:', error.message)
    return 0
  }

  return count ?? 0
})

interface WatchlistStatusRow {
  tmdb_id: number
  media_type: MediaType
  status: WatchlistStatus
}

export const getWatchlistStatusMap = cache(
  async (): Promise<WatchlistStatusMap> => {
    const user = await getCurrentUser()
    if (!user) {
      return {}
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('watchlist')
      .select('tmdb_id, media_type, status')
      .eq('user_id', user.id)

    if (error) {
      console.error('Fout bij ophalen watchlist-statussen:', error.message)
      return {}
    }

    const statuses: WatchlistStatusMap = {}
    for (const row of (data ?? []) as WatchlistStatusRow[]) {
      statuses[getWatchlistItemKey(row.media_type, row.tmdb_id)] = row.status
    }

    return statuses
  }
)
