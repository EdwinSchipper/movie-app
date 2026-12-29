'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import {
  getMediaDetailHref,
  normalizeMediaActionPayload,
  validateMediaTarget,
} from '@/lib/utils'
import {
  addWatchlistInputSchema,
  watchlistStatusSchema,
  type ActionResult,
  type AddWatchlistInput,
  type MediaType,
  type WatchlistStatus,
} from '@/types'
import { WATCHED_STATS_CACHE_TAG } from './stats'

export async function addToWatchlist(
  item: AddWatchlistInput,
  pathToRevalidate: string = '/watchlist'
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) {
    return {
      success: false,
      unauthenticated: true,
      error: 'Je moet ingelogd zijn om een item aan je watchlist toe te voegen.',
    }
  }

  const parseResult = addWatchlistInputSchema.safeParse(item)
  if (!parseResult.success) {
    return {
      success: false,
      error:
        parseResult.error.issues[0]?.message || 'Ongeldige media-gegevens.',
    }
  }

  const supabase = await createClient()

  const payload = {
    user_id: user.id,
    ...normalizeMediaActionPayload(parseResult.data),
    status: parseResult.data.status ?? 'want_to_watch',
  }

  const { error } = await supabase
    .from('watchlist')
    .upsert(payload, { onConflict: 'user_id,tmdb_id,media_type' })

  if (error) {
    console.error('Database fout bij toevoegen:', error.message)
    return { success: false, error: error.message }
  }

  if (payload.status === 'watched') {
    updateTag(WATCHED_STATS_CACHE_TAG)
  }

  revalidateWatchlistPaths(pathToRevalidate, {
    tmdbId: payload.tmdb_id,
    mediaType: payload.media_type,
  })

  return { success: true }
}

export async function updateWatchlistStatus(
  target: string | { tmdbId: number; mediaType: MediaType },
  status: WatchlistStatus,
  pathToRevalidate: string = '/watchlist'
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) {
    return {
      success: false,
      unauthenticated: true,
      error: 'Je moet ingelogd zijn om je watchlist bij te werken.',
    }
  }

  const statusResult = watchlistStatusSchema.safeParse(status)
  if (!statusResult.success) {
    return {
      success: false,
      error:
        statusResult.error.issues[0]?.message || 'Ongeldige watchlist status.',
    }
  }

  const targetError = validateMediaTarget(
    target,
    'Ontbrekend ID voor status update.'
  )
  if (targetError) {
    return { success: false, error: targetError }
  }

  const supabase = await createClient()

  let query = supabase
    .from('watchlist')
    .update({ status: statusResult.data })
    .eq('user_id', user.id)

  if (typeof target === 'string') {
    query = query.eq('id', target)
  } else {
    query = query
      .eq('tmdb_id', target.tmdbId)
      .eq('media_type', target.mediaType)
  }

  const { error } = await query

  if (error) {
    console.error('Database fout bij status update:', error.message)
    return { success: false, error: error.message }
  }

  updateTag(WATCHED_STATS_CACHE_TAG)
  revalidateWatchlistPaths(
    pathToRevalidate,
    typeof target !== 'string' ? target : undefined
  )

  return { success: true }
}

export async function removeFromWatchlist(
  target: string | { tmdbId: number; mediaType: MediaType },
  pathToRevalidate: string = '/watchlist'
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) {
    return {
      success: false,
      unauthenticated: true,
      error:
        'Je moet ingelogd zijn om een item uit je watchlist te verwijderen.',
    }
  }

  const targetError = validateMediaTarget(
    target,
    'Ontbrekend ID om te verwijderen.'
  )
  if (targetError) {
    return { success: false, error: targetError }
  }

  const supabase = await createClient()

  let query = supabase.from('watchlist').delete().eq('user_id', user.id)

  if (typeof target === 'string') {
    query = query.eq('id', target)
  } else {
    query = query
      .eq('tmdb_id', target.tmdbId)
      .eq('media_type', target.mediaType)
  }

  const { error } = await query

  if (error) {
    console.error('Database fout bij verwijderen:', error.message)
    return { success: false, error: error.message }
  }

  updateTag(WATCHED_STATS_CACHE_TAG)
  revalidateWatchlistPaths(
    pathToRevalidate,
    typeof target !== 'string' ? target : undefined
  )

  return { success: true }
}

const WATCHLIST_DEPENDENT_PATHS = [
  '/',
  '/trending',
  '/recommendations',
  '/watchlist',
  '/account',
  '/account/watchlist',
] as const

function revalidateWatchlistPaths(
  extraPath: string,
  mediaTarget?: { tmdbId: number; mediaType: MediaType }
): void {
  const paths = new Set<string>(WATCHLIST_DEPENDENT_PATHS)
  if (extraPath) {
    paths.add(extraPath)
  }
  if (mediaTarget) {
    paths.add(getMediaDetailHref(mediaTarget.mediaType, mediaTarget.tmdbId))
  }

  for (const path of paths) {
    revalidatePath(path)
  }
}
