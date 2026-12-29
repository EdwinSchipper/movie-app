'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckIcon, PlusIcon } from '@heroicons/react/20/solid'
import { UIButton, useToast } from '@/components/ui'
import { addToWatchlist, removeFromWatchlist } from '@/lib/watchlist'
import type { MediaActionPayload, WatchlistStatus } from '@/types'

export type WatchlistToggleMode = 'icon' | 'label'

export interface WatchlistToggleProps {
  media: MediaActionPayload
  status?: WatchlistStatus | null
  mode?: WatchlistToggleMode
  className?: string
}

export default function WatchlistToggle({
  media,
  status = null,
  mode = 'icon',
  className = '',
}: WatchlistToggleProps) {
  const router = useRouter()
  const toast = useToast()
  const [isPending, startTransition] = useTransition()
  const [prevPropStatus, setPrevPropStatus] = useState<WatchlistStatus | null>(
    status
  )
  const [currentStatus, setCurrentStatus] = useState<WatchlistStatus | null>(
    status
  )

  if (prevPropStatus !== status) {
    setPrevPropStatus(status)
    setCurrentStatus(status)
  }

  const isSaved =
    currentStatus === 'want_to_watch' ||
    currentStatus === 'watching' ||
    currentStatus === 'watched'

  function handleToggle() {
    const previousStatus = currentStatus
    const nextStatus: WatchlistStatus | null = isSaved ? null : 'want_to_watch'
    setCurrentStatus(nextStatus)

    startTransition(async () => {
      const result = nextStatus
        ? await addToWatchlist(media, window.location.pathname)
        : await removeFromWatchlist(
            { tmdbId: media.tmdb_id, mediaType: media.media_type },
            window.location.pathname
          )

      if (!result.success) {
        setCurrentStatus(previousStatus)

        if (result.unauthenticated) {
          const currentPath = `${window.location.pathname}${window.location.search}`
          router.push(`/login?next=${encodeURIComponent(currentPath)}`)
          return
        }

        toast.error(result.error ?? 'Kon watchlist niet bijwerken.')
        return
      }

      toast.info(
        nextStatus
          ? `'${media.title}' toegevoegd aan watchlist`
          : `'${media.title}' verwijderd uit watchlist`
      )
    })
  }

  const actionLabel = isSaved
    ? 'Verwijderen uit watchlist'
    : 'Toevoegen aan watchlist'

  return (
    <UIButton
      type="button"
      variant={isSaved ? 'primary' : 'outline'}
      size="xs"
      disabled={isPending}
      onClick={handleToggle}
      aria-pressed={isSaved}
      aria-label={`${media.title} ${actionLabel.toLowerCase()}`}
      title={actionLabel}
      className={className}
    >
      {isSaved ? (
        <CheckIcon className="icon-xs" aria-hidden="true" />
      ) : (
        <PlusIcon className="icon-xs" aria-hidden="true" />
      )}
      {mode === 'label' ? <span>Watchlist</span> : null}
    </UIButton>
  )
}
