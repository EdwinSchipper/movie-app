'use client'

import { Suspense, useOptimistic, useState, useTransition } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { UIButton, UISelect, UISpinner } from '@/components/ui'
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

  const [optimisticFilters, setOptimisticFilters] = useOptimistic(activeFilters)
  const [pendingKey, setPendingKey] = useState<keyof MediaFilters | 'reset' | null>(null)

  const genreOptions = getGenreOptionsForType(optimisticFilters.type)

  const hasActiveFilters =
    optimisticFilters.type !== DEFAULT_MEDIA_FILTERS.type ||
    optimisticFilters.genre !== DEFAULT_MEDIA_FILTERS.genre ||
    optimisticFilters.sort !== DEFAULT_MEDIA_FILTERS.sort ||
    optimisticFilters.period !== DEFAULT_MEDIA_FILTERS.period

  const pushUpdatedParams = (
    urlParams: URLSearchParams,
    nextFilters: MediaFilters,
    triggeredKey: keyof MediaFilters
  ) => {
    const queryString = urlParams.toString()
    const destinationPath = queryString ? `${pathname}?${queryString}` : pathname

    setPendingKey(triggeredKey)
    startTransition(() => {
      setOptimisticFilters(nextFilters)
      router.push(destinationPath, { scroll: false })
    })
  }

  const updateParam = <K extends keyof MediaFilters>(key: K, value: MediaFilters[K]) => {
    const urlParams = new URLSearchParams(searchParams.toString())

    if (value === DEFAULT_MEDIA_FILTERS[key]) {
      urlParams.delete(key)
    } else {
      urlParams.set(key, value)
    }

    pushUpdatedParams(
      urlParams,
      {
        ...optimisticFilters,
        [key]: value,
      },
      key
    )
  }

  const handleTypeChange = (nextType: FilterMediaType) => {
    const urlParams = new URLSearchParams(searchParams.toString())

    if (nextType === DEFAULT_MEDIA_FILTERS.type) {
      urlParams.delete('type')
    } else {
      urlParams.set('type', nextType)
    }

    const normalizedGenre = normalizeGenreForType(optimisticFilters.genre, nextType)
    if (normalizedGenre === DEFAULT_MEDIA_FILTERS.genre) {
      urlParams.delete('genre')
    } else {
      urlParams.set('genre', normalizedGenre)
    }

    pushUpdatedParams(
      urlParams,
      {
        ...optimisticFilters,
        type: nextType,
        genre: normalizedGenre,
      },
      'type'
    )
  }

  const handleReset = () => {
    setPendingKey('reset')
    startTransition(() => {
      setOptimisticFilters(DEFAULT_MEDIA_FILTERS)
      router.push(pathname, { scroll: false })
    })
  }

  const isGenreLoading =
    isPending &&
    (pendingKey === 'genre' || optimisticFilters.genre !== DEFAULT_MEDIA_FILTERS.genre)

  return (
    <section
      data-filter-pending={isPending ? 'true' : undefined}
      className={`relative z-20 px-4 py-2 rounded-card border border-border-subtle bg-surface/60 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-end gap-3 sm:gap-4 py-4">
        <UISelect<FilterMediaType>
          label="Type"
          value={optimisticFilters.type}
          options={MEDIA_TYPE_OPTIONS}
          onChange={handleTypeChange}
          isLoading={isPending && pendingKey === 'type'}
          className="w-36"
        />

        <UISelect<FilterGenre>
          label="Genre"
          value={optimisticFilters.genre}
          options={genreOptions}
          onChange={(val) => updateParam('genre', val)}
          isLoading={isPending && pendingKey === 'genre'}
          className="w-44"
        />

        <UISelect<FilterSortOrder>
          label="Sorteer op datum"
          value={optimisticFilters.sort}
          options={SORT_ORDER_OPTIONS}
          onChange={(val) => updateParam('sort', val)}
          isLoading={isPending && pendingKey === 'sort'}
          className="w-44"
        />

        <UISelect<FilterPeriod>
          label="Periode / Aantal"
          value={optimisticFilters.period}
          options={PERIOD_OPTIONS}
          onChange={(val) => updateParam('period', val)}
          isLoading={isPending && pendingKey === 'period'}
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

        {isPending && (
          <div
            role="status"
            aria-live="polite"
            className="badge-surface h-9 mb-0.5 border-brand/40 text-fg-primary"
          >
            <UISpinner size="xs" className="text-brand" />
            <span>{isGenreLoading ? 'Genres laden...' : 'Filteren...'}</span>
          </div>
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
