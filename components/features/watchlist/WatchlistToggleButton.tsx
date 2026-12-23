'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckIcon, PlusIcon } from '@heroicons/react/20/solid'
import { UIButton, useToast } from '@/components/ui'
import { addToWatchlist, removeFromWatchlist } from '@/lib/watchlist'
import type { MediaActionPayload } from '@/types'
import { useWatchlistIds } from './useWatchlistIds'

export type WatchlistToggleMode = 'icon' | 'label'

export interface WatchlistToggleButtonProps {
  media: MediaActionPayload
  mode?: WatchlistToggleMode
  initialSaved?: boolean
  className?: string
}

export default function WatchlistToggleButton({
  media,
  mode = 'icon',
  initialSaved = false,
  className = '',
}: WatchlistToggleButtonProps) {
  const router = useRouter()
  const toast = useToast()
  const [isPending, startTransition] = useTransition()

  /** isSaved = Read State | setSaved = Write State */
  const { isAuthenticated, isSaved, setSaved } = useWatchlistIds(
    media.media_type,
    media.tmdb_id,
    initialSaved
  )

  function handleToggle() {
    if (!isAuthenticated) {
      const currentPath = `${window.location.pathname}${window.location.search}`
      router.push(`/login?next=${encodeURIComponent(currentPath)}`)
      return
    }

    const nextSaved = !isSaved
    setSaved(nextSaved)

    startTransition(async () => {
      const result = nextSaved
        ? await addToWatchlist(media)
        : await removeFromWatchlist({
            tmdbId: media.tmdb_id,
            mediaType: media.media_type,
          })

      if (!result.success) {
        setSaved(isSaved)
        toast.error(result.error ?? 'Kon watchlist niet bijwerken.')
        return
      }

      toast.info(
        nextSaved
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
