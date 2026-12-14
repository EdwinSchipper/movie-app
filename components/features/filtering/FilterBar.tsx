'use client'

import { Suspense, useTransition } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { UIButton, UISelect } from '@/components/ui'
import {
  MEDIA_TYPE_OPTIONS,
  SORT_ORDER_OPTIONS,
  PERIOD_OPTIONS,
  DEFAULT_MEDIA_FILTERS,
  getGenreOptionsForType,
  normalizeGenreForType,
  parseMediaFilters,
} from '@/lib/utils'
import type {
  FilterGenre,
  FilterMediaType,
  FilterPeriod,
  FilterSortOrder,
  MediaFilters,
} from '@/types'

export interface FilterBarProps {
  className?: string
}

function FilterBarSkeleton({ className = '' }: FilterBarProps) {
  return (
    <section className={`px-4 py-2 rounded-card border border-border-subtle bg-surface/60 ${className}`.trim()}>
      <div className="flex flex-wrap items-end gap-3 sm:gap-4 py-4 animate-pulse motion-reduce:animate-none">
        <div className="w-36 h-14 bg-surface-hover rounded-control" />
        <div className="w-44 h-14 bg-surface-hover rounded-control" />
        <div className="w-44 h-14 bg-surface-hover rounded-control" />
        <div className="w-48 h-14 bg-surface-hover rounded-control" />
      </div>
    </section>
  )
}

function FilterBarContent({ className = '' }: FilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const activeFilters = parseMediaFilters({
    type: searchParams.get('type') ?? undefined,
    genre: searchParams.get('genre') ?? undefined,
    sort: searchParams.get('sort') ?? undefined,
    period: searchParams.get('period') ?? undefined,
  })

  const genreOptions = getGenreOptionsForType(activeFilters.type)

  const hasActiveFilters =
    activeFilters.type !== DEFAULT_MEDIA_FILTERS.type ||
    activeFilters.genre !== DEFAULT_MEDIA_FILTERS.genre ||
    activeFilters.sort !== DEFAULT_MEDIA_FILTERS.sort ||
    activeFilters.period !== DEFAULT_MEDIA_FILTERS.period

  const pushUpdatedParams = (urlParams: URLSearchParams) => {
    const queryString = urlParams.toString()
    const destinationPath = queryString ? `${pathname}?${queryString}` : pathname

    startTransition(() => {
      router.push(destinationPath, { scroll: false })
    })
  }

  const updateParam = (key: keyof MediaFilters, value: string) => {
    const urlParams = new URLSearchParams(searchParams.toString())

    if (value === DEFAULT_MEDIA_FILTERS[key]) {
      urlParams.delete(key)
    } else {
      urlParams.set(key, value)
    }

    pushUpdatedParams(urlParams)
  }

  const handleTypeChange = (nextType: FilterMediaType) => {
    const urlParams = new URLSearchParams(searchParams.toString())

    if (nextType === DEFAULT_MEDIA_FILTERS.type) {
      urlParams.delete('type')
    } else {
      urlParams.set('type', nextType)
    }

    const normalizedGenre = normalizeGenreForType(activeFilters.genre, nextType)
    if (normalizedGenre === DEFAULT_MEDIA_FILTERS.genre) {
      urlParams.delete('genre')
    } else {
      urlParams.set('genre', normalizedGenre)
    }

    pushUpdatedParams(urlParams)
  }

  const handleReset = () => {
    startTransition(() => {
      router.push(pathname, { scroll: false })
    })
  }

  return (
    <section className={`relative z-20 px-4 py-2 rounded-card border border-border-subtle bg-surface/60 ${className}`.trim()}>
      <div className="flex flex-wrap items-end gap-3 sm:gap-4 py-4">
        <UISelect<FilterMediaType>
          label="Type"
          value={activeFilters.type}
          options={MEDIA_TYPE_OPTIONS}
          onChange={handleTypeChange}
          className="w-36"
        />

        <UISelect<FilterGenre>
          label="Genre"
          value={activeFilters.genre}
          options={genreOptions}
          onChange={(val) => updateParam('genre', val)}
          className="w-44"
        />

        <UISelect<FilterSortOrder>
          label="Sorteer op datum"
          value={activeFilters.sort}
          options={SORT_ORDER_OPTIONS}
          onChange={(val) => updateParam('sort', val)}
          className="w-44"
        />

        <UISelect<FilterPeriod>
          label="Periode / Aantal"
          value={activeFilters.period}
          options={PERIOD_OPTIONS}
          onChange={(val) => updateParam('period', val)}
          className="w-48"
        />

        {hasActiveFilters && (
          <UIButton
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleReset}
            className="h-9 mb-0.5"
          >
            Filters wissen
          </UIButton>
        )}
      </div>
    </section>
  )
}

export default function FilterBar(props: FilterBarProps) {
  const pathname = usePathname()

  return (
    <Suspense fallback={<FilterBarSkeleton className={props.className} />}>
      <FilterBarContent key={pathname} {...props} />
    </Suspense>
  )
}
