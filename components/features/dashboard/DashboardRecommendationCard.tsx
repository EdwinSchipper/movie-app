import Image from 'next/image'
import Link from 'next/link'
import { WatchlistToggle } from '@/components/features/watchlist'
import { formatRating, getMediaDetailHref, getTmdbImageUrl } from '@/lib/utils'
import type { FeaturedRecommendationItem, WatchlistStatus } from '@/types'

export interface DashboardRecommendationCardProps {
  item: FeaturedRecommendationItem
  watchlistStatus?: WatchlistStatus | null
}

export default function DashboardRecommendationCard({
  item,
  watchlistStatus = null,
}: DashboardRecommendationCardProps) {
  const detailHref = getMediaDetailHref(item.media_type, item.tmdb_id)
  const imageUrl = getTmdbImageUrl(item.backdrop_path ?? item.poster_path, 'w780')
  const genreText = item.genreLabels.join(' / ')
  const formattedRating = formatRating(item.vote_average, '')

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-border-subtle bg-surface transition-colors hover:border-border-default">
      <div className="relative aspect-video w-full overflow-hidden bg-surface-hover">
        <Link
          href={detailHref}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 z-10"
        />

        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-fg-muted">
            Geen afbeelding
          </div>
        )}

        <WatchlistToggle
          media={item}
          status={watchlistStatus}
          mode="label"
          className="absolute top-2.5 right-2.5 z-20 backdrop-blur-sm"
        />
      </div>

      <div className="p-4">
        <h3 className="h4 truncate">
          <Link
            href={detailHref}
            className="transition-colors hover:text-accent-blue-hover focus-visible:outline-none focus-visible:underline"
          >
            {item.title}
          </Link>
        </h3>

        {(genreText || formattedRating) && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-fg-muted">
            {genreText && <span className="truncate">{genreText}</span>}

            {genreText && formattedRating && (
              <span aria-hidden="true">&bull;</span>
            )}

            {formattedRating && (
              <span className="inline-flex items-center gap-1 font-semibold text-brand">
                <span className="sr-only">Beoordeling: </span>
                <span>{formattedRating}</span>
                <span aria-hidden="true">★</span>
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
