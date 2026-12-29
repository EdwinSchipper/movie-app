import Image from 'next/image'
import Link from 'next/link'
import { WatchlistToggle } from '@/components/features/watchlist'
import { getTmdbImageUrl, getMediaDetailHref } from '@/lib/utils'
import type { RecommendationItem, WatchlistStatus } from '@/types'

export interface RecommendationCardProps {
  item: RecommendationItem
  watchlistStatus?: WatchlistStatus | null
}

export default function RecommendationCard({
  item,
  watchlistStatus = null,
}: RecommendationCardProps) {
  const detailHref = getMediaDetailHref(item.media_type, item.tmdb_id)
  const posterUrl = getTmdbImageUrl(item.poster_path, 'w500')

  return (
    <article className="group relative">
      <Link
        href={detailHref}
        aria-label={item.title}
        className="absolute inset-0 z-10 rounded-tile focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
      />

      <div className="relative aspect-2/3 w-full overflow-hidden rounded-tile bg-surface-hover shadow-xs">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-fg-muted">
            Geen afbeelding
          </div>
        )}

        <WatchlistToggle
          media={item}
          status={watchlistStatus}
          mode="icon"
          className="absolute top-2.5 right-2.5 z-20 backdrop-blur-sm"
        />
      </div>

      <h3 className="mt-2 h5 line-clamp-1 group-hover:text-accent-blue-hover transition-colors">
        {item.title}
      </h3>
    </article>
  )
}
