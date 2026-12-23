import { Suspense } from 'react'
import { cacheLife } from 'next/cache'
import { getCachedDailyTrendingMovies } from '@/lib/tmdb/discover'
import { getMediaDetailHref } from '@/lib/utils'
import DashboardCard, { type DashboardCardProps } from './DashboardCard'
import DashboardHero from './DashboardHero'
import DashboardText from './DashboardText'
import DashboardGenres from './DashboardGenres'
import DashboardRecommendations from './DashboardRecommendations'

export interface DashboardProps {
  heading: string
  subheading?: string
}

const DASHBOARD_CARDS: DashboardCardProps[] = [
  {
    heading: 'Trending',
    description:
      'Ontdek welke films en series vandaag en deze week het populairst zijn.',
    href: '/trending',
    buttonText: 'Bekijk Trending',
  },
  {
    heading: 'Aanbevelingen',
    description:
      'Bekijk de gedeelde lijst met film- en serie-aanraders voor vrienden.',
    href: '/recommendations',
    buttonText: 'Bekijk Aanbevelingen',
  },
  {
    heading: 'Watchlist',
    description:
      'Beheer jouw persoonlijke lijst met films en series die je nog wilt zien.',
    href: '/watchlist',
    buttonText: 'Open Watchlist',
  },
]

export default function Dashboard({ heading, subheading }: DashboardProps) {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-20">
      <Suspense fallback={<DashboardHeroSkeleton />}>
        <DashboardHeroContent />
      </Suspense>

      <DashboardRecommendations heading="Aanbevolen voor jou" />

      <div className="mb-10">
        <h1 className="h1 mb-2">{heading}</h1>
        {subheading && <p className="text-fg-secondary">{subheading}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DASHBOARD_CARDS.map((item) => (
          <DashboardCard
            key={item.href}
            heading={item.heading}
            description={item.description}
            href={item.href}
            buttonText={item.buttonText}
          />
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-12 md:gap-24">
        <div className="flex-1 min-w-0">
          <DashboardGenres
            heading="Meest bekeken genres"
            description="Dit zijn de meest bekeken genres van dit moment."
          />
        </div>
        <div className="flex-1 min-w-0">
          <DashboardText
            heading="Front-end Ontwikkeling & Next.js"
            description="Ik bouw deze app met veel plezier in Next.js en gebruik hem op dit moment voor presentaties rondom Front-end Ontwikkeling. Het project is nog volop in ontwikkeling, met als doel om de app later ook via Google Play uit te brengen. Het idee is simpel: geen eindeloos scrollen of verloren kijktips in groepschats meer, maar één overzichtelijke plek voor trending films en series, je eigen watchlist en aanraders voor vrienden. Onder de motorkap werkt alles samen via de Next.js App Router, React 19, TypeScript, Tailwind CSS v4, Supabase en de TMDB API."
          />
        </div>
      </div>
    </section>
  )
}

async function DashboardHeroContent() {
  'use cache'

  const movies = await getCachedDailyTrendingMovies()
  const featuredMovie =
    movies.find((movie) => movie.backdrop_path) ?? movies[0]

  if (!featuredMovie) {
    cacheLife('minutes')
    return null
  }

  cacheLife('hours')

  return (
    <DashboardHero
      watchlistHref="/watchlist"
      featuredMedia={{
        tmdb_id: featuredMovie.id,
        media_type: 'movie',
        title: featuredMovie.title,
        poster_path: featuredMovie.poster_path,
        release_date: featuredMovie.release_date,
        vote_average: featuredMovie.vote_average,
        overview: featuredMovie.overview,
      }}
      featuredHref={getMediaDetailHref('movie', featuredMovie.id)}
      backdropPath={featuredMovie.backdrop_path}
    />
  )
}

function DashboardHeroSkeleton() {
  return (
    <div className="w-full mb-14 py-4 lg:py-8 animate-pulse motion-reduce:animate-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2.5">
            <div className="h-10 sm:h-12 w-4/5 rounded-control bg-surface" />
            <div className="h-10 sm:h-12 w-3/5 rounded-control bg-surface" />
          </div>
          <div className="space-y-2 max-w-xl">
            <div className="h-4 w-full rounded-control bg-surface-hover" />
            <div className="h-4 w-5/6 rounded-control bg-surface-hover" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <div className="h-11 w-full sm:w-52 rounded-control bg-surface" />
            <div className="h-11 w-full sm:w-40 rounded-control bg-surface-hover" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-video w-full rounded-card bg-surface border border-border-subtle" />
        </div>
      </div>
    </div>
  )
}
