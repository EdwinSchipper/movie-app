import type { ReactNode } from 'react'
import type { MediaSortGroup } from '@/types'
import SortGroupDivider from './SortGroupDivider'

export interface GroupedMediaSectionsProps<T> {
  groups: MediaSortGroup<T>[]
  sectionIdPrefix: string
  emptyMessage: string
  renderItem: (item: T) => ReactNode
}

export default function GroupedMediaSections<T>({
  groups,
  sectionIdPrefix,
  emptyMessage,
  renderItem,
}: GroupedMediaSectionsProps<T>) {
  if (groups.length === 0) {
    return <p className="text-fg-secondary">{emptyMessage}</p>
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => {
        const headingId = `${sectionIdPrefix}-group-${group.key}`

        return (
          <section key={group.key} aria-labelledby={headingId}>
            <SortGroupDivider
              id={headingId}
              heading={group.heading}
              count={group.items.length}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
              {group.items.map((item) => renderItem(item))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
