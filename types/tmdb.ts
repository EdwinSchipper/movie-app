export type TimeWindow = 'day' | 'week'

export interface TvShow {
  id: number
  name: string
  poster_path?: string | null
  backdrop_path?: string | null
  overview?: string | null
  first_air_date?: string | null
  vote_average?: number | null
}

export interface Movie {
  id: number
  title: string
  poster_path?: string | null
  backdrop_path?: string | null
  overview?: string | null
  release_date?: string | null
  vote_average?: number | null
}

export interface Genre {
  id: number
  name: string
}

export interface CastMember {
  id: number
  credit_id?: string
  name: string
  character?: string | null
  profile_path?: string | null
}

export interface WatchProvider {
  provider_id: number
  provider_name: string
  logo_path?: string | null
  display_priority?: number | null
}

export interface WatchProviderRegion {
  link?: string | null
  flatrate?: WatchProvider[]
  free?: WatchProvider[]
  ads?: WatchProvider[]
  rent?: WatchProvider[]
  buy?: WatchProvider[]
}

export interface TmdbWatchProvidersResponse {
  results?: Record<string, WatchProviderRegion | undefined>
}

export interface MovieDetails extends Movie {
  runtime?: number | null
  tagline?: string | null
  genres?: Genre[]
  'watch/providers'?: TmdbWatchProvidersResponse
  credits?: { cast?: CastMember[] }
}

export interface TvShowDetails extends TvShow {
  number_of_seasons?: number | null
  number_of_episodes?: number | null
  tagline?: string | null
  genres?: Genre[]
  'watch/providers'?: TmdbWatchProvidersResponse
  credits?: { cast?: CastMember[] }
}

export interface SearchMovieItem {
  id: number
  media_type: 'movie'
  title: string
  poster_path?: string | null
  release_date?: string | null
  vote_average?: number | null
}

export interface SearchTvItem {
  id: number
  media_type: 'tv'
  name: string
  poster_path?: string | null
  first_air_date?: string | null
  vote_average?: number | null
}

export type SearchItem = SearchMovieItem | SearchTvItem

export function isMovie(item: SearchItem): item is SearchMovieItem {
  return item.media_type === 'movie'
}

export function isTvShow(item: SearchItem): item is SearchTvItem {
  return item.media_type === 'tv'
}
