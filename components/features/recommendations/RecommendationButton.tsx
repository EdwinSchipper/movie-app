'use client'

import { useState, useTransition } from 'react'
import { UIButton, useToast } from '@/components/ui'
import {
  addToRecommendations,
  removeFromRecommendations,
} from '@/lib/recommendations'
import type { MediaActionPayload } from '@/types'

export interface RecommendationButtonProps {
  media: MediaActionPayload
  inRecommendations?: boolean
  className?: string
}

export default function RecommendationButton({
  media,
  inRecommendations = false,
  className = '',
}: RecommendationButtonProps) {
  const [prevPropValue, setPrevPropValue] =
    useState<boolean>(inRecommendations)
  const [isRecommended, setIsRecommended] =
    useState<boolean>(inRecommendations)
  const [isPending, startTransition] = useTransition()
  const toast = useToast()

  if (prevPropValue !== inRecommendations) {
    setPrevPropValue(inRecommendations)
    setIsRecommended(inRecommendations)
  }

  function handleToggle() {
    startTransition(async () => {
      if (isRecommended) {
        const result = await removeFromRecommendations({
          tmdbId: media.tmdb_id,
          mediaType: media.media_type,
        })
        if (!result.success) {
          toast.error(
            result.error ?? 'Kon niet verwijderen uit aanbevelingen.'
          )
          return
        }

        setIsRecommended(false)
        toast.info(`'${media.title}' verwijderd uit aanbevelingen`)
        return
      }

      const result = await addToRecommendations(media)
      if (!result.success) {
        toast.error(result.error ?? 'Kon niet toevoegen aan aanbevelingen.')
        return
      }

      setIsRecommended(true)
      toast.success(`'${media.title}' toegevoegd aan aanbevelingen`)
    })
  }

  const buttonLabel = isPending
    ? isRecommended
      ? 'Bezig met verwijderen...'
      : 'Bezig met toevoegen...'
    : isRecommended
      ? '✓ Aanbevolen'
      : 'Aanbevelen'

  return (
    <UIButton
      variant={isRecommended ? 'outline' : 'secondary'}
      disabled={isPending}
      onClick={handleToggle}
      className={className}
      aria-label={
        isRecommended
          ? `${media.title} verwijderen uit aanbevelingen`
          : `${media.title} toevoegen aan aanbevelingen`
      }
    >
      {buttonLabel}
    </UIButton>
  )
}
