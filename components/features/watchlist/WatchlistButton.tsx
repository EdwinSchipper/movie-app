'use client'

import { useState, useTransition } from 'react'
import { UIButton, useToast } from '@/components/ui'
import {
  addToWatchlist,
  updateWatchlistStatus,
  removeFromWatchlist,
} from '@/lib/watchlist'
import type { MediaActionPayload, WatchlistStatus } from '@/types'

export interface WatchlistButtonProps {
  media: MediaActionPayload
  status?: WatchlistStatus | null
  className?: string
}

export default function WatchlistButton({
  media,
  status = null,
  className = '',
}: WatchlistButtonProps) {
  const [prevPropStatus, setPrevPropStatus] = useState<WatchlistStatus | null>(
    status
  )
  const [currentStatus, setCurrentStatus] = useState<WatchlistStatus | null>(
    status
  )
  const [isPending, startTransition] = useTransition()
  const toast = useToast()

  if (prevPropStatus !== status) {
    setPrevPropStatus(status)
    setCurrentStatus(status)
  }

  const isWatched = currentStatus === 'watched'

  function handleAdd() {
    startTransition(async () => {
      const result = await addToWatchlist(media)
      if (!result.success) {
        toast.error(result.error ?? 'Kon niet toevoegen aan watchlist.')
        return
      }

      setCurrentStatus('want_to_watch')
      toast.success(`'${media.title}' toegevoegd aan watchlist`)
    })
  }

  function handleToggleWatched() {
    const nextStatus: WatchlistStatus = isWatched ? 'want_to_watch' : 'watched'

    startTransition(async () => {
      const result = await updateWatchlistStatus(
        { tmdbId: media.tmdb_id, mediaType: media.media_type },
        nextStatus
      )
      if (!result.success) {
        toast.error(result.error ?? 'Kon watchlist status niet bijwerken.')
        return
      }

      setCurrentStatus(nextStatus)
      toast.info(
        nextStatus === 'watched'
          ? `'${media.title}' gemarkeerd als gezien`
          : `'${media.title}' gemarkeerd als nog te bekijken`
      )
    })
  }

  function handleRemove() {
    startTransition(async () => {
      const result = await removeFromWatchlist({
        tmdbId: media.tmdb_id,
        mediaType: media.media_type,
      })
      if (!result.success) {
        toast.error(result.error ?? 'Kon niet verwijderen uit watchlist.')
        return
      }

      setCurrentStatus(null)
      toast.info(`'${media.title}' verwijderd uit watchlist`)
    })
  }

  if (currentStatus === null) {
    return (
      <UIButton
        variant="primary"
        disabled={isPending}
        onClick={handleAdd}
        className={className}
        aria-label={`${media.title} toevoegen aan watchlist`}
      >
        {isPending ? 'Bezig met toevoegen...' : 'Toevoegen aan Watchlist'}
      </UIButton>
    )
  }

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <UIButton
        variant={isWatched ? 'primary' : 'secondary'}
        disabled={isPending}
        onClick={handleToggleWatched}
        aria-label={
          isWatched
            ? `${media.title} markeren als nog niet gezien`
            : `${media.title} markeren als gezien`
        }
      >
        {isWatched ? '✓ Gezien' : 'Markeer als gezien'}
      </UIButton>

      <UIButton
        variant="outline"
        disabled={isPending}
        onClick={handleRemove}
        aria-label={`${media.title} verwijderen uit watchlist`}
      >
        Uit Watchlist
      </UIButton>
    </div>
  )
}
