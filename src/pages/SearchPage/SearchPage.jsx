import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Drawer,
  Menu,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  SlidersHorizontal,
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  List as ListIcon,
  X as CloseIcon,
  Home,
} from 'lucide-react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { toast } from 'react-hot-toast';

import Navbar from '../../layouts/Navbar';
import FilterSection from '../../components/SearchPage-Component/FilterSection';
import PropertyCard from '../../components/HomePage-Component/PropertyCard';
import ApiService from '../../api/api_service';
import { placeToQuery } from '../../utils/placeQuery';
import { D, cardSx } from '../../theme/design';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];
const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'most_recent', label: 'Most Recent' },
  { value: 'least_recent', label: 'Oldest First' },
  { value: 'lowest_price', label: 'Price: Low to High' },
  { value: 'highest_price', label: 'Price: High to Low' },
  { value: 'recently_updated', label: 'Recently Updated' },
];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  document.title = 'Browse Off-Market Deals | DealsOffMarket';

  // ----- URL-driven state -----
  const search = searchParams.get('search') || '';
  const place = searchParams.get('place') || ''; // label of a picked Google place
  const lng = searchParams.get('lng') || searchParams.get('longitude') || '';
  const lat = searchParams.get('lat') || searchParams.get('latitude') || '';
  // Set by dashboard links (new listings / price drops).
  const dealStatus = searchParams.get('dealStatus') || '';
  const sort = searchParams.get('sort') || 'most_recent';

  // Filter state — kept in component, synced to URL on apply
  const [filters, setFilters] = useState({
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minSize: searchParams.get('minSize') || '',
    maxSize: searchParams.get('maxSize') || '',
    condition: searchParams.get('condition') || '',
    status: searchParams.get('status') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
  });

  // Search box text, applied by Enter or the Search Deals button
  const [searchInput, setSearchInput] = useState(search || place);
  const [view, setView] = useState(
    () => localStorage.getItem('dom_browse_view') || 'grid'
  );

  // Mobile filter drawer
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sort menu
  const [sortAnchor, setSortAnchor] = useState(null);

  // Keep filters synced on URL change (e.g., back/forward navigation)
  useEffect(() => {
    setFilters({
      propertyType: searchParams.get('propertyType') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minSize: searchParams.get('minSize') || '',
      maxSize: searchParams.get('maxSize') || '',
      condition: searchParams.get('condition') || '',
      status: searchParams.get('status') || '',
      bedrooms: searchParams.get('bedrooms') || '',
      bathrooms: searchParams.get('bathrooms') || '',
    });
    setSearchInput(searchParams.get('search') || searchParams.get('place') || '');
  }, [searchParams]);

  // Property types (for filter dropdown)
  const { data: typesData } = useQuery({
    queryKey: ['property-types'],
    queryFn: () => ApiService.getAllHomeTypes(),
  });
  const propertyTypes = typesData?.data || [];

  // ----- Build query params -----
  const queryParams = useMemo(() => {
    const p = {
      ...filters,
      sort,
      search,
      limit: PAGE_SIZE,
    };
    if (lng && lat) {
      p.lng = lng;
      p.lat = lat;
    }
    if (dealStatus) p.dealStatus = dealStatus;
    // Strip empty values
    Object.keys(p).forEach((k) => {
      if (p[k] === '' || p[k] === null || p[k] === undefined) delete p[k];
    });
    if (p.bedrooms === '6+') p.bedrooms = 6;
    if (p.bathrooms === '6+') p.bathrooms = 6;
    return p;
  }, [filters, sort, search, lng, lat, dealStatus]);

  // ----- Infinite query -----
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['search-properties', queryParams],
    queryFn: ({ pageParam = 1 }) =>
      ApiService.searchProperties({ ...queryParams, page: pageParam }),
    getNextPageParam: (lastPage, allPages) => {
      const totalPages =
        lastPage?.pagination?.pages ?? lastPage?.meta?.pages ?? 1;
      const fetchedPages = allPages.length;
      return fetchedPages < totalPages ? fetchedPages + 1 : undefined;
    },
    keepPreviousData: false,
  });

  const allProperties = useMemo(
    () => data?.pages?.flatMap((p) => p?.data || []) ?? [],
    [data]
  );
  const totalCount =
    data?.pages?.[0]?.pagination?.count ?? data?.pages?.[0]?.meta?.count ?? 0;

  // ----- Watchlist -----
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    // Guests have no watchlist: skip the call instead of logging a 401.
    enabled: !!localStorage.getItem('token'),
  });
  const likedIds = (watchlistData?.data || []).map(
    (it) => it.property?._id || it.property
  );
  const handleLike = async (propertyId, isLiked) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      toast.success(isLiked ? 'Removed from watchlist' : 'Added to watchlist');
      refetchWatchlist();
    } catch (err) {
      if (!(err?.status === 401 || err?.status === 403)) {
        toast.error('Failed to update watchlist');
      }
    }
  };

  // ----- Infinite scroll sentinel -----
  const sentinelRef = useRef(null);
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // ----- Handlers -----
  const updateFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const applyFilters = () => {
    const next = Object.fromEntries(searchParams.entries());
    Object.entries(filters).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) {
        delete next[k];
      } else {
        next[k] = v === '6+' ? 6 : v;
      }
    });
    delete next.page;
    setSearchParams(next, { replace: false });
    setMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    const empty = {
      propertyType: '',
      minPrice: '',
      maxPrice: '',
      minSize: '',
      maxSize: '',
      condition: '',
      status: '',
      bedrooms: '',
      bathrooms: '',
    };
    setFilters(empty);
    const next = {};
    if (search) next.search = search;
    if (lng && lat) Object.assign(next, { place, lng, lat });
    if (sort && sort !== 'most_recent') next.sort = sort;
    setSearchParams(next);
    setMobileFiltersOpen(false);
  };

  const handleSortSelect = (value) => {
    setSortAnchor(null);
    const next = Object.fromEntries(searchParams.entries());
    if (value === 'most_recent') delete next.sort;
    else next.sort = value;
    setSearchParams(next, { replace: true });
  };

  // ----- Google Places Autocomplete -----
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });
  const [autocomplete, setAutocomplete] = useState(null);
  // Replace any earlier place or text search with the new one
  const runSearch = (query) => {
    const next = Object.fromEntries(searchParams.entries());
    ['search', 'place', 'lng', 'lat', 'longitude', 'latitude', 'page'].forEach(
      (k) => delete next[k]
    );
    Object.entries(query).forEach(([k, v]) => { if (v) next[k] = v; });
    setSearchParams(next, { replace: false });
  };
  const submitSearch = () => {
    // Box unchanged: the place search is already applied
    if (place && searchInput.trim() === place.trim()) return;
    runSearch({ search: searchInput.trim() });
  };
  const onPlaceChanged = () => {
    if (!autocomplete) return;
    const picked = autocomplete.getPlace();
    const query = placeToQuery(picked);
    if (!query) return;
    setSearchInput(picked.formatted_address || query.search || '');
    runSearch(query);
  };
  const changeView = (v) => {
    setView(v);
    localStorage.setItem('dom_browse_view', v);
  };

  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === sort)?.label || 'Most Recent';

  // ----- Render filter sidebar (used desktop + mobile drawer) -----
  const filterPanel = (
    <FilterSection
      propertyType={filters.propertyType}
      onPropertyTypeChange={(e) => updateFilter('propertyType', e.target.value)}
      minPrice={filters.minPrice}
      maxPrice={filters.maxPrice}
      onMinPriceChange={(e) => updateFilter('minPrice', e.target.value)}
      onMaxPriceChange={(e) => updateFilter('maxPrice', e.target.value)}
      minSize={filters.minSize}
      maxSize={filters.maxSize}
      onMinSizeChange={(e) => updateFilter('minSize', e.target.value)}
      onMaxSizeChange={(e) => updateFilter('maxSize', e.target.value)}
      condition={filters.condition}
      onConditionChange={(v) => updateFilter('condition', v)}
      status={filters.status}
      onStatusChange={(v) =>
        updateFilter('status', filters.status === v ? '' : v)
      }
      bedrooms={filters.bedrooms}
      onBedroomsChange={(v) =>
        updateFilter('bedrooms', String(filters.bedrooms) === String(v) ? '' : v)
      }
      bathrooms={filters.bathrooms}
      onBathroomsChange={(v) =>
        updateFilter('bathrooms', String(filters.bathrooms) === String(v) ? '' : v)
      }
      propertyTypes={propertyTypes}
      onApply={applyFilters}
      onReset={resetFilters}
    />
  );

  // ----- Search field -----
  const searchInputEl = (
    <Box
      component="input"
      type="text"
      placeholder="Search by city, state, ZIP code, address, or neighborhood (e.g. Cleveland, OH, 44109)..."
      value={searchInput}
      onChange={(e) => setSearchInput(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
      sx={{
        width: '100%', border: 'none', outline: 'none', bgcolor: 'transparent',
        fontFamily: 'inherit', fontSize: '0.92rem', color: D.ink, p: 0,
        textOverflow: 'ellipsis',
      }}
    />
  );

  const toolButtonSx = {
    textTransform: 'none', color: D.ink, bgcolor: '#fff', fontSize: '0.84rem',
    border: `1px solid ${D.line}`, borderRadius: '8px', height: 38, px: 1.75,
    '&:hover': { bgcolor: '#fff', borderColor: D.gold },
  };

  // ----- Result skeleton -----
  const Skeleton = () => (
    <Box
      sx={{
        height: 380,
        borderRadius: '16px',
        bgcolor: 'rgba(182, 138, 55, 0.08)',
        animation: 'pulse 1.5s ease-in-out infinite',
        '@keyframes pulse': {
          '0%, 100%': { opacity: 0.6 },
          '50%': { opacity: 0.3 },
        },
      }}
    />
  );

  return (
    <Box sx={{ width: '100%', bgcolor: PAGE_BG, minHeight: '100vh' }}>
      <Navbar />

      {/* Header */}
      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 5 } }}>
        <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.1em', color: D.muted, textTransform: 'uppercase' }}>
          Discover Off-Market Deals
        </Typography>
        <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', md: '1.75rem' }, fontWeight: 700, color: D.ink, lineHeight: 1.2 }}>
          Browse Off-Market Deals
        </Typography>
        <Typography sx={{ color: D.muted, mb: 2.5 }}>
          Explore exclusive properties direct from off-market sellers
        </Typography>

        <Box sx={{ ...cardSx, p: 1.75, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0, height: 44, px: 1.5, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', color: D.muted, '&:focus-within': { borderColor: D.gold } }}>
            <SearchIcon size={18} />
            <Box sx={{ flex: 1, minWidth: 0, '& > div': { width: '100%' } }}>
              {isLoaded ? (
                <Autocomplete onLoad={(ac) => setAutocomplete(ac)} onPlaceChanged={onPlaceChanged}>
                  {searchInputEl}
                </Autocomplete>
              ) : (
                searchInputEl
              )}
            </Box>
          </Box>
          <Button
            onClick={submitSearch}
            endIcon={<ArrowRight size={16} />}
            sx={{ background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)', color: '#1B1408', textTransform: 'none', fontWeight: 700, height: 44, px: 3, borderRadius: '8px', whiteSpace: 'nowrap', '&:hover': { bgcolor: D.goldDark } }}
          >
            Search Deals
          </Button>
        </Box>

        {/* Result count + view, sort and reset */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: { xs: 2, md: 3 } }}>
          <Typography sx={{ fontSize: '0.88rem', fontWeight: 600, color: INK_MUTED }}>
            {isLoading ? 'Searching…' : `${totalCount} ${totalCount === 1 ? 'deal' : 'deals'} found`}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
            <Button onClick={() => setMobileFiltersOpen(true)} startIcon={<SlidersHorizontal size={16} />} sx={{ ...toolButtonSx, display: { xs: 'inline-flex', md: 'none' } }}>
              Filters
            </Button>
            <Box sx={{ display: 'flex', border: `1px solid ${D.line}`, borderRadius: '8px', overflow: 'hidden', bgcolor: '#fff' }}>
              {[['grid', LayoutGrid], ['list', ListIcon]].map(([k, Icon]) => (
                <Box key={k} role="button" aria-label={`${k} view`} onClick={() => changeView(k)} sx={{ px: 1.1, height: 36, cursor: 'pointer', display: 'grid', placeItems: 'center', bgcolor: view === k ? D.goldSoft : 'transparent' }}>
                  <Icon size={16} />
                </Box>
              ))}
            </Box>
            <Button onClick={(e) => setSortAnchor(e.currentTarget)} endIcon={<ChevronDown size={16} />} sx={toolButtonSx}>
              Sort by: {sortLabel}
            </Button>
            <Menu anchorEl={sortAnchor} open={Boolean(sortAnchor)} onClose={() => setSortAnchor(null)}>
              {SORT_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} selected={sort === opt.value} onClick={() => handleSortSelect(opt.value)} sx={{ fontSize: '0.85rem' }}>
                  {opt.label}
                </MenuItem>
              ))}
            </Menu>
            <Typography role="button" onClick={resetFilters} sx={{ fontSize: '0.82rem', color: D.ink, cursor: 'pointer' }}>
              Reset Filters
            </Typography>
          </Box>
        </Box>
      </Container>

      {/* Main grid: filters (sticky) + results. NOTE: do NOT set alignItems:'start' here — sticky needs the default grid stretch so the left track can be tall enough for the inner sticky element to scroll within. */}
      <Container maxWidth="lg" sx={{ pb: { xs: 6, md: 10 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '280px 1fr' },
            gap: { xs: 0, md: 4 },
          }}
        >
          {/* Sticky filter sidebar (desktop only) — top offset accounts for the 88px sticky navbar + breathing room */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box
              sx={{
                position: 'sticky',
                top: 112,
                maxHeight: 'calc(100vh - 136px)',
                overflowY: 'auto',
                pr: 0.5,
                /* hide scrollbar visually */
                '&::-webkit-scrollbar': { width: '4px' },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'rgba(182, 138, 55, 0.25)',
                  borderRadius: '2px',
                },
              }}
            >
              {filterPanel}
            </Box>
          </Box>

          {/* Results column */}
          <Box sx={{ minWidth: 0 }}>
            {isError ? (
              <Box
                sx={{
                  py: 8,
                  textAlign: 'center',
                  color: 'error.main',
                  fontSize: '0.95rem',
                }}
              >
                {error?.message || 'Failed to load properties.'}
              </Box>
            ) : isLoading ? (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(1, 1fr)',
                    sm: 'repeat(2, 1fr)',
                    lg: 'repeat(3, 1fr)',
                  },
                  gap: 3,
                }}
              >
                {[...Array(PAGE_SIZE)].map((_, i) => (
                  <Skeleton key={i} />
                ))}
              </Box>
            ) : allProperties.length === 0 ? (
              <Box
                sx={{
                  py: { xs: 8, md: 12 },
                  textAlign: 'center',
                  color: INK_MUTED,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: 'rgba(182, 138, 55, 0.1)',
                    border: '1px solid rgba(182, 138, 55, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: GOLD_DEEP,
                  }}
                >
                  <Home size={32} strokeWidth={1.5} />
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.5rem',
                      color: INK_HEADING,
                      mb: 0.5,
                    }}
                  >
                    No deals match your filters
                  </Typography>
                  <Typography sx={{ fontSize: '0.92rem', color: INK_MUTED }}>
                    Try widening your criteria or resetting filters.
                  </Typography>
                </Box>
                <Button
                  onClick={resetFilters}
                  sx={{
                    mt: 1,
                    textTransform: 'none',
                    color: GOLD_DEEP,
                    fontWeight: 600,
                    border: '1px solid rgba(182, 138, 55, 0.4)',
                    borderRadius: '999px',
                    px: 2.5,
                    py: 1,
                    '&:hover': {
                      bgcolor: 'rgba(182, 138, 55, 0.06)',
                      borderColor: GOLD,
                    },
                  }}
                >
                  Reset Filters
                </Button>
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'repeat(1, 1fr)',
                      sm: 'repeat(2, 1fr)',
                      lg: 'repeat(3, 1fr)',
                    },
                    gap: 3,
                    mb: 4,
                    ...(view === 'list' && {
                      gridTemplateColumns: '1fr',
                      '& > *': { flexDirection: { sm: 'row' }, maxWidth: 'none' },
                      '& > * > :first-of-type': { width: { sm: 300 }, flexShrink: 0 },
                      '& > * > :last-child': { flex: 1 },
                    }),
                  }}
                >
                  {allProperties.map((p) => {
                    const liked = likedIds.includes(p._id);
                    return (
                      <PropertyCard
                        key={p._id}
                        id={p._id}
                        location={p.location?.address?.streetAddress}
                        city={p.location?.address?.city}
                        state={p.location?.address?.state}
                        rooms={p.bedrooms}
                        userId={p.user}
                        bathrooms={p.bathrooms}
                        area={p.area}
                        price={p.price}
                        image={p.images?.[p.mainPhotoIndex || 0]}
                        liked={liked}
                        onLike={() => handleLike(p._id, liked)}
                        propertyStatus={p.propertyStatus}
                        createdAt={p.createdAt}
                        viewCount={p.totalViews}
                        savedCount={p.watchlistCount}
                        priceDroppedAt={p.priceDroppedAt}
                      />
                    );
                  })}
                </Box>

                {/* Sentinel + loading indicator */}
                <Box
                  ref={sentinelRef}
                  sx={{
                    py: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 60,
                  }}
                >
                  {isFetchingNextPage ? (
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1.25,
                        color: GOLD_DEEP,
                      }}
                    >
                      <CircularProgress size={18} sx={{ color: GOLD }} />
                      <Typography sx={{ fontSize: '0.88rem', fontWeight: 600 }}>
                        Loading more deals…
                      </Typography>
                    </Box>
                  ) : !hasNextPage ? (
                    <Typography
                      sx={{
                        fontSize: '0.85rem',
                        color: INK_MUTED,
                        fontStyle: 'italic',
                      }}
                    >
                      You've reached the end — that's all the deals.
                    </Typography>
                  ) : null}
                </Box>
              </>
            )}
          </Box>
        </Box>
      </Container>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="right"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 380 },
            bgcolor: PAGE_BG,
            borderLeft: '1px solid rgba(182, 138, 55, 0.2)',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2.5,
            py: 2,
            borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          }}
        >
          <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: INK_HEADING }}>
            Filters
          </Typography>
          <IconButton
            onClick={() => setMobileFiltersOpen(false)}
            sx={{
              color: INK_HEADING,
              bgcolor: 'rgba(182, 138, 55, 0.08)',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              width: 38,
              height: 38,
            }}
          >
            <CloseIcon size={18} strokeWidth={2} />
          </IconButton>
        </Box>
        <Box sx={{ p: 2.5 }}>{filterPanel}</Box>
      </Drawer>
    </Box>
  );
};

export default SearchPage;
