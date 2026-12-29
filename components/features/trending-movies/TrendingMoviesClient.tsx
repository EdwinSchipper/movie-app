'use client'

import { useRef, useState, useTransition } from 'react'
import { UISwitch, useToast } from '@/components/ui'
import { getTrendingMovies } from '@/lib/tmdb'
import { getWatchlistStatusFromMap } from '@/lib/utils'
import type { TimeWindow, Movie, WatchlistStatusMap } from '@/types'
import TrendingMovieCard from './TrendingMovieCard'

export interface TrendingMoviesClientProps {
  heading: string
  initialMovies?: Movie[]
  watchlistStatuses?: WatchlistStatusMap
}

export default function TrendingMoviesClient({
  heading,
  initialMovies = [],
  watchlistStatuses = {},
}: TrendingMoviesClientProps) {
  const [range, setRange] = useState<TimeWindow>('day')
  const [movies, setMovies] = useState<Movie[]>(initialMovies)
  const [isPending, startTransition] = useTransition()
  const requestIdRef = useRef(0)
  const toast = useToast()

  const handleToggle = (nextRange: TimeWindow) => {
    if (nextRange === range) return

    const previousRange = range
    const requestId = ++requestIdRef.current
    setRange(nextRange)

    startTransition(async () => {
      try {
        const data = await getTrendingMovies(nextRange)
        if (requestId === requestIdRef.current) {
          setMovies(data)
        }
      } catch {
        if (requestId === requestIdRef.current) {
          setRange(previousRange)
          toast.error('Kon trending films niet bijwerken. Probeer het opnieuw.')
        }
      }
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-5 pb-6">
        <h2 className="h2">{heading}</h2>
        <UISwitch
          value={range}
          onChange={handleToggle}
        />
      </div>

      <div
        aria-busy={isPending}
        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 transition-opacity ${
          isPending ? 'opacity-60' : 'opacity-100'
        }`}
      >
        {movies.map((movie) => (
          <TrendingMovieCard
            key={movie.id}
            movie={movie}
            watchlistStatus={getWatchlistStatusFromMap(
              watchlistStatuses,
              'movie',
              movie.id
            )}
          />
        ))}
      </div>
    </div>
  )
}
