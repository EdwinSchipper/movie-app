import { Suspense } from 'react'
import { getTopWatchedGenres } from '@/lib/watchlist/stats'

export interface DashboardGenresProps {
  heading: string
  description: string
  limit?: number
}

interface DashboardGenresListProps {
  limit?: number
}

function DashboardGenresSkeleton({ limit = 5 }: DashboardGenresListProps) {
  return (
    <div className="mt-6 space-y-4 animate-pulse motion-reduce:animate-none">
      {Array.from({ length: limit }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="flex justify-between">
            <div className="h-4 w-32 rounded-control bg-surface-hover" />
            <div className="h-4 w-16 rounded-control bg-surface-hover" />
          </div>
          <div className="h-2.5 w-full rounded-pill bg-surface border border-border-subtle" />
        </div>
      ))}
    </div>
  )
}

async function DashboardGenresContent({ limit = 5 }: DashboardGenresListProps) {
  const topGenres = await getTopWatchedGenres(limit)

  if (topGenres.length === 0) {
    return (
      <p className="mt-6 text-sm text-fg-muted">
        Er zijn nog geen bekeken titels om genre-statistieken te tonen.
      </p>
    )
  }

  return (
    <ul className="mt-6 space-y-4">
      {topGenres.map((genre) => (
        <li key={genre.genreId} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-semibold text-fg-primary">
              {genre.genreName}{' '}
              <span className="font-mono text-2xs text-fg-muted">
                #{genre.genreId}
              </span>
            </span>
            <span className="font-mono text-xs text-fg-secondary">
              {genre.watchedCount} {genre.watchedCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={`${genre.genreName}: ${genre.watchedCount} bekeken items`}
            aria-valuenow={genre.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full overflow-hidden rounded-pill bg-surface border border-border-subtle"
          >
            <div
              className="h-full rounded-pill bg-brand transition-all motion-reduce:transition-none"
              style={{ width: `${genre.percentage}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function DashboardGenres({
  heading,
  description,
  limit = 5,
}: DashboardGenresProps) {
  return (
    <div className="my-20">
      <h2 className="h2 mb-3 text-pretty">{heading}</h2>
      <p className="text-sm md:text-base text-fg-secondary leading-relaxed">
        {description}
      </p>

      <Suspense fallback={<DashboardGenresSkeleton limit={limit} />}>
        <DashboardGenresContent limit={limit} />
      </Suspense>
    </div>
  )
}
