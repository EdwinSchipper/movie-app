import { Suspense, type ReactNode } from 'react'
import FilterBar from './FilterBar'

export interface FilteredMediaSectionProps {
  heading: string
  subheading?: string
  children: ReactNode
}

export default function FilteredMediaSection({
  heading,
  subheading,
  children,
}: FilteredMediaSectionProps) {
  return (
    <section className="group/filter-view w-full max-w-7xl mx-auto px-4 py-20">
      <div className="mb-6">
        <h1 className="h1 mb-2">{heading}</h1>
        {subheading && <p className="text-fg-secondary">{subheading}</p>}
      </div>

      <FilterBar className="mb-8" />

      <div className="transition-opacity duration-150 motion-reduce:transition-none group-has-data-[filter-pending=true]/filter-view:opacity-45 group-has-data-[filter-pending=true]/filter-view:pointer-events-none">
        <Suspense fallback={<FilteredMediaGridSkeleton />}>
          {children}
        </Suspense>
      </div>
    </section>
  )
}

function FilteredMediaGridSkeleton() {
  return (
    <div className="w-full animate-pulse motion-reduce:animate-none">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-6 w-14 rounded-pill bg-surface border border-border-subtle" />
        <div className="h-px flex-1 bg-border-subtle" />
      </div>
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="aspect-2/3 w-full rounded-tile bg-surface border border-border-subtle" />
            <div className="h-4 w-3/4 rounded-control bg-surface-hover" />
          </div>
        ))}
      </div>
    </div>
  )
}
