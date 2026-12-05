// Central list of cache keys that must be refreshed whenever a listing is
// created, edited, deleted or changes status. Keeps the seller gate
// (property-stats), dashboards and public feeds in sync without a reload.
const LISTING_KEYS = [
  'property-stats',
  'my-properties-active',
  'my-properties-sold',
  'exposure-summary',
  'exposure',
  'property-detail',
  'user-properties',
  'search-properties',
  'recent-popular-properties',
  'most-viewed-properties',
  'most-watchlisted-properties',
  'home-stats',
  'buybox-matches',
  'activity-feed',
];

export const refreshListingQueries = (queryClient) => {
  LISTING_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};

// Buy Box has one canonical cache key everywhere.
export const BUYBOX_KEY = 'my-buybox';
