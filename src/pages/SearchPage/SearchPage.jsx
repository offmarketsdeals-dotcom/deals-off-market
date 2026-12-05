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
  ArrowUpDown,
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

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];
const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'most_recent', label: 'Most Recent' },
  { value: 'least_recent', label: 'Oldest First' },
  { value: 'lowest_price', label: 'Price: Low to High' },
  { value: 'highest_price', label: 'Price: High to Low' },
];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  document.title = 'Search Off-Market Deals — OffMarket';

  // ----- URL-driven state -----
  const search = searchParams.get('search') || '';
  const longitude = searchParams.get('longitude') || '';
  const latitude = searchParams.get('latitude') || '';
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

  // Search input state (debounced into URL)
  const [searchInput, setSearchInput] = useState(search);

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
    setSearchInput(searchParams.get('search') || '');
  }, [searchParams]);

  // Debounce search input → URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== search) {
        const next = Object.fromEntries(searchParams.entries());
        if (searchInput) next.search = searchInput;
        else delete next.search;
        setSearchParams(next, { replace: true });
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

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
    if (longitude && latitude) {
      p.longitude = longitude;
      p.latitude = latitude;
    }
    // Strip empty values
    Object.keys(p).forEach((k) => {
      if (p[k] === '' || p[k] === null || p[k] === undefined) delete p[k];
    });
    if (p.bedrooms === '6+') p.bedrooms = 6;
    if (p.bathrooms === '6+') p.bathrooms = 6;
    return p;
  }, [filters, sort, search, longitude, latitude]);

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
  const onPlaceChanged = () => {
    if (!autocomplete) return;
    const place = autocomplete.getPlace();
    const address = place.formatted_address || '';
    const loc = place.geometry?.location;
    const next = Object.fromEntries(searchParams.entries());
    if (address) next.search = address;
    if (loc) {
      next.longitude = loc.lng();
      next.latitude = loc.lat();
    }
    setSearchInput(address);
    setSearchParams(next, { replace: false });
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
  const inputBaseSx = {
    width: '100%',
    height: '100%',
    display: 'block',
    border: 'none',
    outline: 'none',
    fontSize: '0.92rem',
    fontWeight: 500,
    color: INK_HEADING,
    bgcolor: 'transparent',
    fontFamily: 'inherit',
    p: 0,
    '&::placeholder': { color: INK_MUTED, fontWeight: 400 },
  };

  const searchField = (
    <Box
      sx={{
        position: 'relative',
        flex: 1,
        maxWidth: 480,
        bgcolor: '#fff',
        borderRadius: '999px',
        border: '1px solid rgba(182, 138, 55, 0.22)',
        boxShadow:
          '0 4px 12px -6px rgba(123, 90, 31, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        height: 48,
        display: 'flex',
        alignItems: 'center',
        px: 2,
        gap: 1,
        transition: 'all 0.2s ease',
        '&:focus-within': {
          borderColor: GOLD_BRIGHT,
          boxShadow:
            '0 4px 12px -6px rgba(123, 90, 31, 0.2), 0 0 0 4px rgba(201, 161, 78, 0.12)',
        },
      }}
    >
      <Box sx={{ flexShrink: 0, display: 'flex', color: GOLD_DEEP }}>
        <SearchIcon size={18} strokeWidth={2.2} />
      </Box>

      {/* Autocomplete renders a wrapping <div>; force it (and any wrapper) to flex-fill */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          // Make the Autocomplete wrapper div fill the cell
          '& > div, & > div > div': {
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
          },
        }}
      >
        {isLoaded ? (
          <Autocomplete
            onLoad={(ac) => setAutocomplete(ac)}
            onPlaceChanged={onPlaceChanged}
          >
            <Box
              component="input"
              type="text"
              placeholder="Address, city, neighborhood, zip..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              sx={inputBaseSx}
            />
          </Autocomplete>
        ) : (
          <Box
            component="input"
            type="text"
            placeholder="Address, city, neighborhood, zip..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={inputBaseSx}
          />
        )}
      </Box>
    </Box>
  );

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
      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 6 } }}>
        <Typography
          sx={{
            fontSize: { xs: '0.75rem', md: '0.82rem' },
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD,
            mb: 1.25,
          }}
        >
          Discover Off-Market Deals
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: { xs: '2rem', sm: '2.6rem', md: '3rem' },
            lineHeight: 1.1,
            background: goldText,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            mb: 3,
            letterSpacing: '-0.015em',
          }}
        >
          Find Your Next Investment
        </Typography>

        {/* Search + Sort + Mobile filter button */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: { xs: 1.25, md: 2 },
            mb: { xs: 3, md: 4 },
          }}
        >
          {searchField}

          <Box sx={{ flexGrow: 1 }} />

          {/* Sort dropdown */}
          <Button
            onClick={(e) => setSortAnchor(e.currentTarget)}
            startIcon={<ArrowUpDown size={16} strokeWidth={2.2} />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.88rem',
              color: INK_HEADING,
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              borderRadius: '10px',
              px: 2,
              height: 48,
              boxShadow:
                '0 4px 12px -6px rgba(123, 90, 31, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
              '&:hover': {
                bgcolor: '#fff',
                borderColor: 'rgba(182, 138, 55, 0.4)',
              },
            }}
          >
            {sortLabel}
          </Button>
          <Menu
            anchorEl={sortAnchor}
            open={Boolean(sortAnchor)}
            onClose={() => setSortAnchor(null)}
            PaperProps={{
              sx: {
                mt: 1,
                borderRadius: '12px',
                border: '1px solid rgba(182, 138, 55, 0.2)',
                bgcolor: 'rgba(247, 243, 233, 0.96)',
                backdropFilter: 'blur(10px)',
                boxShadow:
                  '0 18px 40px -12px rgba(123, 90, 31, 0.25), 0 6px 16px -4px rgba(20, 18, 10, 0.15)',
                py: 0.5,
                minWidth: 220,
              },
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                onClick={() => handleSortSelect(opt.value)}
                selected={sort === opt.value}
                sx={{
                  fontSize: '0.88rem',
                  py: 1.1,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(182, 138, 55, 0.14)',
                    color: GOLD_DEEP,
                    fontWeight: 700,
                    '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.18)' },
                  },
                }}
              >
                {opt.label}
              </MenuItem>
            ))}
          </Menu>

          {/* Mobile filter button */}
          <Button
            onClick={() => setMobileFiltersOpen(true)}
            startIcon={<SlidersHorizontal size={16} strokeWidth={2.2} />}
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.88rem',
              color: INK_HEADING,
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              borderRadius: '10px',
              px: 2,
              height: 48,
              boxShadow:
                '0 4px 12px -6px rgba(123, 90, 31, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
            }}
          >
            Filters
          </Button>
        </Box>

        {/* Result count */}
        <Typography
          sx={{
            fontSize: '0.88rem',
            fontWeight: 600,
            color: INK_MUTED,
            mb: { xs: 2, md: 3 },
          }}
        >
          {isLoading ? 'Searching…' : `${totalCount} ${totalCount === 1 ? 'deal' : 'deals'} found`}
        </Typography>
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
