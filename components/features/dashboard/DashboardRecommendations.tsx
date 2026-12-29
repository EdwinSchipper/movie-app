import { Suspense } from 'react'
import { getWatchlistStatusFromMap } from '@/lib/utils'
import { getWatchlistStatusMap } from '@/lib/watchlist'
import { getGenreBasedRecommendations } from '@/lib/watchlist/stats'
import DashboardRecommendationCard from './DashboardRecommendationCard'

export interface DashboardRecommendationsProps {
  heading?: string
  limit?: number
}

interface DashboardRecommendationsListProps {
  limit?: number
}

function DashboardRecommendationsSkeleton({
  limit = 4,
}: DashboardRecommendationsListProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse motion-reduce:animate-none">
      {Array.from({ length: limit }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-card border border-border-subtle bg-surface"
        >
          <div className="aspect-video w-full bg-surface-hover" />
          <div className="p-4 space-y-2">
            <div className="h-5 w-2/3 rounded-control bg-surface-hover" />
            <div className="h-3.5 w-1/2 rounded-control bg-surface-hover" />
          </div>
        </div>
      ))}
    </div>
  )
}

async function DashboardRecommendationsContent({
  limit = 4,
}: DashboardRecommendationsListProps) {
  const [recommendations, watchlistStatuses] = await Promise.all([
    getGenreBasedRecommendations(limit),
    getWatchlistStatusMap(),
  ])

  if (recommendations.length === 0) {
    return (
      <p className="text-sm text-fg-muted">
        Er zijn op dit moment geen aanbevolen titels beschikbaar.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {recommendations.map((item) => (
        <DashboardRecommendationCard
          key={`${item.media_type}-${item.tmdb_id}`}
          item={item}
          watchlistStatus={getWatchlistStatusFromMap(
            watchlistStatuses,
            item.media_type,
            item.tmdb_id
          )}
        />
      ))}
    </div>
  )
}

export default function DashboardRecommendations({
  heading = 'Aanbevolen voor jou',
  limit = 4,
}: DashboardRecommendationsProps) {
  return (
    <section
      aria-labelledby="dashboard-recommendations-heading"
      className="mb-16"
    >
      <h2 id="dashboard-recommendations-heading" className="h3 mb-5">
        {heading}
      </h2>

      <Suspense fallback={<DashboardRecommendationsSkeleton limit={limit} />}>
        <DashboardRecommendationsContent limit={limit} />
      </Suspense>
    </section>
  )
}
