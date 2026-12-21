import type { MediaType } from './media'

export type FilterMediaType = 'all' | MediaType

export type FilterGenre =
  | 'all'
  | '28'
  | '12'
  | '16'
  | '35'
  | '80'
  | '99'
  | '18'
  | '10751'
  | '14'
  | '36'
  | '27'
  | '10402'
  | '9648'
  | '10749'
  | '878'
  | '10770'
  | '53'
  | '10752'
  | '37'
  | '10759'
  | '10762'
  | '10763'
  | '10764'
  | '10765'
  | '10766'
  | '10767'
  | '10768'

export type FilterSortOrder = 'title' | 'genre' | 'rating' | 'desc' | 'asc'

export type SelectableSortOrder = Exclude<FilterSortOrder, 'asc'>

export type FilterPeriod = 'all' | 'last_month' | 'this_year' | 'last_year' | 'last_10'

export interface MediaFilters {
  type: FilterMediaType
  genre: FilterGenre
  sort: FilterSortOrder
  period: FilterPeriod
}

export type RawMediaFilterParams = Partial<
  Record<keyof MediaFilters, string | string[] | undefined>
>

export type MediaSearchParams = Promise<RawMediaFilterParams>

export interface FilterOption<T extends string = string> {
  value: T
  label: string
  ariaLabel?: string
}

export interface SortFilterOption extends FilterOption<SelectableSortOrder> {
  ariaLabel: string
}

export interface FilterableMediaItem {
  title?: string | null
  media_type: MediaType
  release_date?: string | null
  vote_average?: number | null
  genre_ids?: number[] | null
}

export interface MediaSortGroup<T> {
  key: string
  heading: string
  items: T[]
}
