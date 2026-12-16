import { Suspense } from 'react'
import { getWatchlist } from '@/lib/watchlist'
import { filterMediaWithLazyGenres } from '@/lib/tmdb/genres'
import { parseMediaFilters } from '@/lib/utils'
import { FilterBar } from '@/components/features/filtering'
import type { MediaSearchParams, WatchlistStatus } from '@/types'
import WatchlistCard from './WatchlistCard'

export interface WatchlistGridProps {
  heading: string
  subheading?: string
  watchlistStatus?: WatchlistStatus
  searchParams?: MediaSearchParams
}

interface WatchlistContentProps {
  watchlistStatus: WatchlistStatus
  searchParams?: MediaSearchParams
}

function WatchlistGridSkeleton() {
  return (
    <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 animate-pulse motion-reduce:animate-none">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="aspect-2/3 w-full rounded-tile bg-surface border border-border-subtle" />
          <div className="h-4 w-3/4 rounded-control bg-surface-hover" />
        </div>
      ))}
    </div>
  )
}

async function WatchlistGridContent({ watchlistStatus, searchParams }: WatchlistContentProps) {
  const [watchlist, resolvedParams] = await Promise.all([
    getWatchlist(),
    searchParams ? searchParams : Promise.resolve({}),
  ])

  const statusFiltered = watchlist.filter((item) => item.status === watchlistStatus)

  if (statusFiltered.length === 0) {
    return (
      <p className="text-fg-secondary">
        Er staan nog geen items in je watchlist.
      </p>
    )
  }

  const activeFilters = parseMediaFilters(resolvedParams)
  const displayItems = await filterMediaWithLazyGenres(statusFiltered, activeFilters)

  if (displayItems.length === 0) {
    return (
      <p className="text-fg-secondary">
        Geen items gevonden die voldoen aan de geselecteerde filters.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
      {displayItems.map((item) => (
        <WatchlistCard key={item.id} item={item} />
      ))}
    </div>
  )
}

export default function WatchlistGrid({
  heading,
  subheading,
  watchlistStatus = 'want_to_watch',
  searchParams,
}: WatchlistGridProps) {
  return (
    <section className="group/filter-view w-full max-w-7xl mx-auto px-4 py-20">
      <div className="mb-6">
        <h1 className="h1 mb-2">
          {heading}
        </h1>
        {subheading && <p className="text-fg-secondary">{subheading}</p>}
      </div>

      <FilterBar className="mb-8" />

      <div className="transition-opacity duration-150 motion-reduce:transition-none group-has-data-[filter-pending=true]/filter-view:opacity-45 group-has-data-[filter-pending=true]/filter-view:pointer-events-none">
        <Suspense fallback={<WatchlistGridSkeleton />}>
          <WatchlistGridContent watchlistStatus={watchlistStatus} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}
