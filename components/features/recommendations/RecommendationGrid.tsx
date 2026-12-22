import { getRecommendations } from '@/lib/recommendations'
import { resolveFilteredMediaGroups } from '@/lib/tmdb/enrichment'
import {
  FilteredMediaSection,
  GroupedMediaSections,
} from '@/components/features/filtering'
import type { MediaSearchParams } from '@/types'
import RecommendationCard from './RecommendationCard'

export interface RecommendationGridProps {
  heading: string
  subheading?: string
  searchParams?: MediaSearchParams
}

export default function RecommendationGrid({
  heading,
  subheading,
  searchParams,
}: RecommendationGridProps) {
  return (
    <FilteredMediaSection heading={heading} subheading={subheading}>
      <RecommendationGridContent searchParams={searchParams} />
    </FilteredMediaSection>
  )
}

interface RecommendationGridContentProps {
  searchParams?: MediaSearchParams
}

async function RecommendationGridContent({
  searchParams,
}: RecommendationGridContentProps) {
  const recommendations = await getRecommendations()

  if (recommendations.length === 0) {
    return (
      <p className="text-fg-secondary">
        Er staan nog geen aanbevelingen in de lijst.
      </p>
    )
  }

  const groups = await resolveFilteredMediaGroups(recommendations, searchParams)

  return (
    <GroupedMediaSections
      groups={groups}
      sectionIdPrefix="recommendations"
      emptyMessage="Geen aanbevelingen gevonden die voldoen aan de geselecteerde filters."
      renderItem={(item) => <RecommendationCard key={item.id} item={item} />}
    />
  )
}
