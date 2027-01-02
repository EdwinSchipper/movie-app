export {
  mediaTypeSchema,
  mediaActionPayloadSchema,
  mediaTargetSchema,
  type MediaType,
  type MediaActionPayload,
  type ActionResult,
} from './media'

export {
  isMovie,
  isTvShow,
  type TimeWindow,
  type TvShow,
  type Movie,
  type Genre,
  type WatchProvider,
  type WatchProviderRegion,
  type CastMember,
  type TmdbWatchProvidersResponse,
  type MovieDetails,
  type TvShowDetails,
  type SearchMovieItem,
  type SearchTvItem,
  type SearchItem,
} from './tmdb'

export {
  watchlistStatusSchema,
  addWatchlistInputSchema,
  type WatchlistStatus,
  type WatchlistStatusMap,
  type WatchlistItem,
  type AddWatchlistInput,
  type WatchedMediaCount,
  type WatchedGenreStat,
} from './watchlist'

export type {
  RecommendationItem,
  AddRecommendationInput,
  FeaturedRecommendationItem,
} from './recommendations'

export type {
  FilterMediaType,
  FilterGenre,
  FilterSortOrder,
  SelectableSortOrder,
  MediaFilters,
  RawMediaFilterParams,
  MediaSearchParams,
  FilterOption,
  SortFilterOption,
  FilterableMediaItem,
  MediaSortGroup,
} from './filters'

export {
  userRoleSchema,
  tileDisplayModeSchema,
  userSettingsSchema,
  registerSchema,
  loginSchema,
  updateUserRoleSchema,
  type UserRole,
  type TileDisplayMode,
  type AppUser,
  type UserSettings,
  type UserProfile,
  type AdminUserSummary,
  type RegisterInput,
  type LoginInput,
} from './auth'

export type {
  ArchitectureTabId,
  RouteAccessScope,
  RouteRenderMode,
  RouteSpec,
  UiPrimitiveSpec,
  FeatureModuleSpec,
  ScopeBoundarySpec,
  PromisePatternSpec,
  IntegrationSpec,
  TimelineFlowId,
  TimelineRoleView,
  TimelineGateStatus,
  TimelineComponentRole,
  TimelineBlockPromise,
  TimelineComponentBlock,
  TimelineStageVariant,
  TimelineStageSpec,
  TimelineFlowSpec,
} from './presentation'
