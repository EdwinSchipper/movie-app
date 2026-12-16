import { Suspense } from 'react'
import { getRecommendations } from '@/lib/recommendations'
import { filterMediaWithLazyGenres } from '@/lib/tmdb/genres'
import { parseMediaFilters } from '@/lib/utils'
import { FilterBar } from '@/components/features/filtering'
import type { MediaSearchParams } from '@/types'
import RecommendationCard from './RecommendationCard'

export interface RecommendationGridProps {
  heading: string
  subheading?: string
  searchParams?: MediaSearchParams
}

interface RecommendationContentProps {
  searchParams?: MediaSearchParams
}

function RecommendationGridSkeleton() {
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

async function RecommendationGridContent({ searchParams }: RecommendationContentProps) {
  const [recommendations, resolvedParams] = await Promise.all([
    getRecommendations(),
    searchParams ? searchParams : Promise.resolve({}),
  ])

  if (recommendations.length === 0) {
    return (
      <p className="text-fg-secondary">
        Er staan nog geen aanbevelingen in de lijst.
      </p>
    )
  }

  const activeFilters = parseMediaFilters(resolvedParams)
  const displayItems = await filterMediaWithLazyGenres(recommendations, activeFilters)

  if (displayItems.length === 0) {
    return (
      <p className="text-fg-secondary">
        Geen aanbevelingen gevonden die voldoen aan de geselecteerde filters.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
      {displayItems.map((item) => (
        <RecommendationCard key={item.id} item={item} />
      ))}
    </div>
  )
}

export default function RecommendationGrid({
  heading,
  subheading,
  searchParams,
}: RecommendationGridProps) {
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
        <Suspense fallback={<RecommendationGridSkeleton />}>
          <RecommendationGridContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}
