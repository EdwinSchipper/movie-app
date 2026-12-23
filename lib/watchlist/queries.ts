'use server'

import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import type { MediaType, WatchlistItem, WatchlistStatus } from '@/types'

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

export const isInWatchlist = cache(async (
  tmdbId: number,
  mediaType: MediaType
): Promise<boolean> => {
  const status = await getWatchlistStatus(tmdbId, mediaType)
  return status !== null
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

interface WatchlistIdRow {
  tmdb_id: number
  media_type: MediaType
}

export const getWatchlistIds = cache(
  async (): Promise<{ isAuthenticated: boolean; ids: string[] }> => {
    const user = await getCurrentUser()
    if (!user) {
      return {
        isAuthenticated: false,
        ids: [],
      }
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('watchlist')
      .select('tmdb_id, media_type')
      .eq('user_id', user.id)

    if (error) {
      console.error('Fout bij ophalen watchlist-IDs:', error.message)
      return {
        isAuthenticated: true,
        ids: [],
      }
    }

    const rows = (data as WatchlistIdRow[] | null) ?? []

    return {
      isAuthenticated: true,
      ids: rows.map((row) => `${row.media_type}:${row.tmdb_id}`),
    }
  }
)
