import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getWatchlist } from '@/lib/watchlist'
import { resolveFilteredMediaGroups } from '@/lib/tmdb/enrichment'
import {
  FilteredMediaSection,
  GroupedMediaSections,
} from '@/components/features/filtering'
import type { MediaSearchParams, WatchlistStatus } from '@/types'
import WatchlistCard from './WatchlistCard'

export interface WatchlistGridProps {
  heading: string
  subheading?: string
  watchlistStatus?: WatchlistStatus
  searchParams?: MediaSearchParams
}

export default function WatchlistGrid({
  heading,
  subheading,
  watchlistStatus = 'want_to_watch',
  searchParams,
}: WatchlistGridProps) {
  return (
    <FilteredMediaSection heading={heading} subheading={subheading}>
      <WatchlistGridContent
        watchlistStatus={watchlistStatus}
        searchParams={searchParams}
      />
    </FilteredMediaSection>
  )
}

interface WatchlistGridContentProps {
  watchlistStatus: WatchlistStatus
  searchParams?: MediaSearchParams
}

async function WatchlistGridContent({
  watchlistStatus,
  searchParams,
}: WatchlistGridContentProps) {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/login?next=/watchlist')
  }

  const watchlist = await getWatchlist()
  const statusItems = watchlist.filter((item) => item.status === watchlistStatus)

  if (statusItems.length === 0) {
    return (
      <p className="text-fg-secondary">
        Er staan nog geen items in je watchlist.
      </p>
    )
  }

  const groups = await resolveFilteredMediaGroups(statusItems, searchParams)

  return (
    <GroupedMediaSections
      groups={groups}
      sectionIdPrefix="watchlist"
      emptyMessage="Geen items gevonden die voldoen aan de geselecteerde filters."
      renderItem={(item) => <WatchlistCard key={item.id} item={item} />}
    />
  )
}
