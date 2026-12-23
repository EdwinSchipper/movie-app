import Image from 'next/image'
import Link from 'next/link'
import { WatchlistToggleButton } from '@/components/features/watchlist'
import { getTmdbImageUrl, getMediaDetailHref } from '@/lib/utils'
import type { TvShow } from '@/types'

export interface TrendingTvCardProps {
  show: TvShow
}

export default function TrendingTvCard({ show }: TrendingTvCardProps) {
  const detailHref = getMediaDetailHref('tv', show.id)
  const posterUrl = getTmdbImageUrl(show.poster_path, 'w500')

  return (
    <article className="group relative">
      <Link
        href={detailHref}
        aria-label={show.name}
        className="absolute inset-0 z-10 rounded-tile focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
      />

      <div className="relative aspect-2/3 w-full overflow-hidden rounded-tile bg-surface-hover shadow-xs">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={show.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-fg-muted">
            Geen afbeelding
          </div>
        )}

        <WatchlistToggleButton
          media={{
            tmdb_id: show.id,
            media_type: 'tv',
            title: show.name,
            poster_path: show.poster_path,
            release_date: show.first_air_date,
            vote_average: show.vote_average,
            overview: show.overview,
          }}
          mode="icon"
          className="absolute top-2.5 right-2.5 z-20 backdrop-blur-sm"
        />
      </div>

      <h3 className="mt-2 h5 line-clamp-1 group-hover:text-accent-blue-hover transition-colors">
        {show.name}
      </h3>
    </article>
  )
}
