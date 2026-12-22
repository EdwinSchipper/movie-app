'use client'

import { Suspense, useOptimistic, useTransition } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import {
  BarsArrowDownIcon,
  CalendarDaysIcon,
  TagIcon,
} from '@heroicons/react/24/outline'
import {
  UIButton,
  UIRangeSlider,
  UISelect,
  UISpinner,
  type UIRangeValue,
} from '@/components/ui'
import {
  RATING_FILTER_MIN,
  RATING_FILTER_MAX,
  RATING_FILTER_STEP,
  MEDIA_TYPE_OPTIONS,
  SORT_ORDER_OPTIONS,
  DEFAULT_MEDIA_FILTERS,
  getGenreOptionsForType,
  normalizeGenreForType,
  parseMediaFilters,
} from '@/lib/utils'
import type {
  FilterGenre,
  FilterMediaType,
  MediaFilters,
  SelectableSortOrder,
} from '@/types'

export interface FilterBarProps {
  className?: string
}

type PendingFilterKey = 'type' | 'genre' | 'sort' | 'rating' | 'reset' | null

interface OptimisticFilterState {
  filters: MediaFilters
  pendingKey: PendingFilterKey
}

const SORT_ICONS: Record<SelectableSortOrder, typeof BarsArrowDownIcon> = {
  title: BarsArrowDownIcon,
  genre: TagIcon,
  desc: CalendarDaysIcon,
}

export default function FilterBar(props: FilterBarProps) {
  return (
    <Suspense fallback={<FilterBarSkeleton className={props.className} />}>
      <FilterBarContent {...props} />
    </Suspense>
  )
}

function FilterBarSkeleton({ className = '' }: FilterBarProps) {
  return (
    <section className={`px-4 py-2 rounded-card border border-border-subtle bg-surface/60 ${className}`.trim()}>
      <div className="flex flex-wrap items-end gap-3 sm:gap-4 py-4 animate-pulse motion-reduce:animate-none">
        <div className="flex-1 min-w-32 sm:flex-none sm:w-36 h-14 bg-surface-hover rounded-control" />
        <div className="flex-1 min-w-36 sm:flex-none sm:w-44 h-14 bg-surface-hover rounded-control" />
        <div className="w-full sm:w-52 h-14 bg-surface-hover rounded-control" />
        <div className="w-full sm:w-64 h-14 bg-surface-hover rounded-control" />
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
    minRating: searchParams.get('minRating') ?? undefined,
    maxRating: searchParams.get('maxRating') ?? undefined,
  })

  const [{ filters: optimisticFilters, pendingKey }, setOptimisticState] =
    useOptimistic<OptimisticFilterState>({
      filters: activeFilters,
      pendingKey: null,
    })

  const genreOptions = getGenreOptionsForType(optimisticFilters.type)

  const hasActiveFilters =
    optimisticFilters.type !== DEFAULT_MEDIA_FILTERS.type ||
    optimisticFilters.genre !== DEFAULT_MEDIA_FILTERS.genre ||
    optimisticFilters.sort !== DEFAULT_MEDIA_FILTERS.sort ||
    optimisticFilters.minRating !== DEFAULT_MEDIA_FILTERS.minRating ||
    optimisticFilters.maxRating !== DEFAULT_MEDIA_FILTERS.maxRating

  const pushUpdatedParams = (
    urlParams: URLSearchParams,
    nextFilters: MediaFilters,
    triggeredKey: Exclude<PendingFilterKey, null>
  ) => {
    const queryString = urlParams.toString()
    const destinationPath = queryString ? `${pathname}?${queryString}` : pathname

    startTransition(() => {
      setOptimisticState({
        filters: nextFilters,
        pendingKey: triggeredKey,
      })
      router.push(destinationPath, { scroll: false })
    })
  }

  const updateSingleParam = <K extends 'genre' | 'sort'>(
    key: K,
    value: MediaFilters[K]
  ) => {
    if (value === optimisticFilters[key]) return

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
    if (nextType === optimisticFilters.type) return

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

  const handleRatingCommit = ([nextMin, nextMax]: UIRangeValue) => {
    if (
      nextMin === optimisticFilters.minRating &&
      nextMax === optimisticFilters.maxRating
    ) {
      return
    }

    const urlParams = new URLSearchParams(searchParams.toString())

    if (nextMin <= DEFAULT_MEDIA_FILTERS.minRating) {
      urlParams.delete('minRating')
    } else {
      urlParams.set('minRating', String(nextMin))
    }

    if (nextMax >= DEFAULT_MEDIA_FILTERS.maxRating) {
      urlParams.delete('maxRating')
    } else {
      urlParams.set('maxRating', String(nextMax))
    }

    pushUpdatedParams(
      urlParams,
      {
        ...optimisticFilters,
        minRating: nextMin,
        maxRating: nextMax,
      },
      'rating'
    )
  }

  const handleReset = () => {
    if (!hasActiveFilters) return

    startTransition(() => {
      setOptimisticState({
        filters: DEFAULT_MEDIA_FILTERS,
        pendingKey: 'reset',
      })
      router.push(pathname, { scroll: false })
    })
  }

  const isGenreLoading =
    isPending &&
    (pendingKey === 'genre' ||
      optimisticFilters.genre !== DEFAULT_MEDIA_FILTERS.genre ||
      optimisticFilters.sort === 'genre')

  return (
    <section
      data-filter-pending={isPending ? 'true' : undefined}
      className={`relative z-30 px-4 py-2 rounded-card border border-border-subtle bg-surface/60 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-end gap-3 sm:gap-5 py-4">
        <UISelect<FilterMediaType>
          label="Type"
          value={optimisticFilters.type}
          options={MEDIA_TYPE_OPTIONS}
          onChange={handleTypeChange}
          isLoading={isPending && pendingKey === 'type'}
          className="flex-1 min-w-32 sm:flex-none sm:w-36"
        />

        <UISelect<FilterGenre>
          label="Genre"
          value={optimisticFilters.genre}
          options={genreOptions}
          onChange={(nextGenre) => updateSingleParam('genre', nextGenre)}
          isLoading={isPending && pendingKey === 'genre'}
          className="flex-1 min-w-36 sm:flex-none sm:w-44"
        />

        <UIRangeSlider
          label="Rating"
          min={RATING_FILTER_MIN}
          max={RATING_FILTER_MAX}
          step={RATING_FILTER_STEP}
          value={[optimisticFilters.minRating, optimisticFilters.maxRating]}
          onCommit={handleRatingCommit}
          minThumbAriaLabel="Minimale rating"
          maxThumbAriaLabel="Maximale rating"
          isLoading={isPending && pendingKey === 'rating'}
          className="w-full sm:w-52"
        />

        <div className="inline-flex flex-col gap-1.5 w-full lg:w-auto">
          <span id="filter-sort-group-label" className="label-form">
            Sorteren op
          </span>

          <div
            role="group"
            aria-labelledby="filter-sort-group-label"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1.5"
          >
            {SORT_ORDER_OPTIONS.map(({ value, label, ariaLabel }) => {
              const Icon = SORT_ICONS[value]
              const isSelected =
                value === 'desc'
                  ? optimisticFilters.sort === 'desc' || optimisticFilters.sort === 'asc'
                  : optimisticFilters.sort === value
              const isSortItemLoading =
                isPending && pendingKey === 'sort' && isSelected

              return (
                <UIButton
                  key={value}
                  type="button"
                  size="md"
                  variant={isSelected ? 'primary' : 'outline'}
                  aria-label={ariaLabel}
                  aria-pressed={isSelected}
                  onClick={() => updateSingleParam('sort', value)}
                  className="w-full sm:w-auto px-2.5 sm:px-3"
                >
                  {isSortItemLoading ? (
                    <UISpinner size="xs" />
                  ) : (
                    <Icon className="icon-sm" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                </UIButton>
              )
            })}
          </div>
        </div>

        {hasActiveFilters && (
          <UIButton
            variant="outline"
            size="md"
            disabled={isPending}
            onClick={handleReset}
            className="w-full sm:w-auto"
          >
            Filters wissen
          </UIButton>
        )}

        {isPending && (
          <div
            role="status"
            aria-live="polite"
            className="badge-surface h-9.5 border-brand/40 text-fg-primary"
          >
            <UISpinner size="xs" className="text-brand" />
            <span>{isGenreLoading ? 'Genres laden...' : 'Bijwerken...'}</span>
          </div>
        )}
      </div>
    </section>
  )
}
