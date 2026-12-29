import Image from 'next/image'
import Link from 'next/link'
import { FireIcon } from '@heroicons/react/20/solid'
import { UIButton } from '@/components/ui'
import { WatchlistToggle } from '@/components/features/watchlist'
import { getTmdbImageUrl, formatReleaseYear, formatRating } from '@/lib/utils'
import type { MediaActionPayload, WatchlistStatus } from '@/types'

export interface DashboardHeroProps {
  watchlistHref: string
  featuredMedia: MediaActionPayload
  featuredHref: string
  backdropPath?: string | null
  watchlistStatus?: WatchlistStatus | null
}

export default function DashboardHero({
  watchlistHref,
  featuredMedia,
  featuredHref,
  backdropPath,
  watchlistStatus = null,
}: DashboardHeroProps) {
  const backdropUrl = getTmdbImageUrl(
    backdropPath ?? featuredMedia.poster_path,
    'w1280'
  )
  const releaseYear = formatReleaseYear(featuredMedia.release_date, '')
  const formattedVote = formatRating(featuredMedia.vote_average, '')

  return (
    <div className="w-full text-fg-primary mb-14 py-4 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-fg-primary">
            Stop met eindeloos scrollen.
            <span className="block mt-1">Start met kijken.</span>
          </h2>

          <p className="max-w-xl text-sm sm:text-base text-fg-secondary leading-relaxed">
            Ontdek wat nu trending is, bewaar je favorieten in één slimme watchlist en
            deel je beste kijktips direct met vrienden. Geen ruis, alleen goede verhalen.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <UIButton
              href="/trending"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Verken trending titels
            </UIButton>

            <UIButton
              href={watchlistHref}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Mijn watchlist
            </UIButton>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="group relative aspect-video w-full overflow-hidden rounded-card border border-border-default bg-canvas shadow-xl">
            <Link
              href={featuredHref}
              aria-label={featuredMedia.title}
              className="absolute inset-0 z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-blue"
            />

            {backdropUrl && (
              <Image
                src={backdropUrl}
                alt={featuredMedia.title}
                fill
                sizes="(max-width: 1024px) 100vw, 520px"
                className="object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                preload
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

            <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-default bg-canvas/85 px-3 py-1 text-xs font-semibold text-brand backdrop-blur-sm">
                <FireIcon className="icon-xs text-brand" aria-hidden="true" />
                <span>Nu Trending</span>
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="h3 truncate">{featuredMedia.title}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-fg-secondary">
                  {releaseYear && <span>{releaseYear}</span>}
                  {formattedVote && (
                    <span className="font-semibold text-brand">
                      <span aria-hidden="true">★ </span>
                      <span className="sr-only">Beoordeling: </span>
                      {formattedVote}
                    </span>
                  )}
                </div>
              </div>

              <WatchlistToggle
                media={featuredMedia}
                status={watchlistStatus}
                mode="label"
                className="relative z-30 shrink-0 backdrop-blur-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
