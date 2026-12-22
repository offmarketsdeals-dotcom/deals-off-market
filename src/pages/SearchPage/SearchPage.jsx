import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Button, Drawer, Menu, MenuItem, Checkbox, InputBase, CircularProgress, IconButton, useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { toast } from 'react-hot-toast';

import Navbar from '../../layouts/Navbar';
import ApiService from '../../api/api_service';
import timeAgo from '../../utils/time-ago';
import { D, cardSx } from '../../theme/design';
import { placeToQuery } from '../../utils/placeQuery';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];
const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: 'most_recent', label: 'Most Recent' },
  { value: 'least_recent', label: 'Oldest First' },
  { value: 'lowest_price', label: 'Price: Low to High' },
  { value: 'highest_price', label: 'Price: High to Low' },
  { value: 'recently_updated', label: 'Recently Updated' },
];
const BEDS = ['', '1', '2', '3', '4'];
const BATHS = ['', '1.5', '2', '3'];
const KEYS = ['propertyType', 'minPrice', 'maxPrice', 'minSize', 'maxSize', 'condition', 'status', 'bedrooms', 'bathrooms', 'dealStatus'];

const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`;
const DAY = 86400000;

const Pill = ({ active, children, onClick }) => (
  <Box onClick={onClick} sx={{ px: 1.1, py: 0.45, minWidth: 34, textAlign: 'center', borderRadius: '6px', fontSize: '0.78rem', cursor: 'pointer', userSelect: 'none', border: `1px solid ${active ? D.gold : D.line}`, bgcolor: active ? D.goldSoft : '#fff', fontWeight: active ? 700 : 500, color: D.ink }}>{children}</Box>
);
const Num = ({ value, onChange, placeholder }) => (
  <InputBase value={value} onChange={onChange} placeholder={placeholder} type="number" sx={{ flex: 1, minWidth: 0, px: 1.25, height: 36, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', fontSize: '0.82rem', '& input': { p: 0 } }} />
);
const Lbl = ({ children }) => <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, mb: 0.75, mt: 2 }}>{children}</Typography>;

const badgeFor = (p) => {
  if (p.propertyStatus === 'sold') return ['Sold', '#FDECEC', '#B23A3A'];
  if (p.priceDroppedAt && Date.now() - new Date(p.priceDroppedAt).getTime() < 14 * DAY) return ['Price Reduced', D.amber, D.amberInk];
  if (Date.now() - new Date(p.createdAt).getTime() < 7 * DAY) return ['New Listing', D.green, D.greenInk];
  return ['Active', D.blue, D.blueInk];
};

const Card = ({ p, liked, onLike, list, onOpen }) => {
  const a = p.location?.address || {};
  const street = a.streetAddress || p.title;
  const full = a.city && String(street).toLowerCase().includes(String(a.city).toLowerCase()) ? street : [street, a.city, a.state].filter(Boolean).join(', ');
  const [bt, bg, bc] = badgeFor(p);
  const specs = [p.bedrooms != null && `${p.bedrooms} bd`, p.bathrooms != null && `${p.bathrooms} ba`, p.area && `${Number(p.area).toLocaleString()} sq ft`].filter(Boolean).join(' • ');
  return (
    <Box onClick={onOpen} sx={{ ...cardSx, overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: list ? { xs: 'column', sm: 'row' } : 'column', '&:hover': { boxShadow: '0 6px 20px rgba(0,0,0,0.08)' } }}>
      <Box sx={{ position: 'relative', width: list ? { xs: '100%', sm: 260 } : '100%', height: list ? { xs: 180, sm: 'auto' } : 150, minHeight: list ? 150 : 0, flexShrink: 0, bgcolor: '#EEE9DE' }}>
        {p.images?.[p.mainPhotoIndex || 0] && <Box component="img" src={p.images[p.mainPhotoIndex || 0]} alt={full} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        <Box sx={{ position: 'absolute', top: 10, left: 10, px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600, bgcolor: bg, color: bc }}>{bt}</Box>
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onLike(); }} aria-label="Save" sx={{ position: 'absolute', top: 8, right: 8, bgcolor: '#fff', '&:hover': { bgcolor: '#fff' } }}>
          {liked ? <FavoriteIcon sx={{ fontSize: 18, color: '#C0392B' }} /> : <FavoriteBorderIcon sx={{ fontSize: 18 }} />}
        </IconButton>
      </Box>
      <Box sx={{ p: 1.75, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.3 }}>{full}</Typography>
        <Typography sx={{ fontSize: '0.8rem', color: D.muted, mt: 0.25 }}>{[a.city, p.propertyTypeName].filter(Boolean).join(' • ')}</Typography>
        <Typography sx={{ fontSize: '0.8rem', color: D.muted, mt: 0.25 }}>{specs}{specs ? ' • ' : ''}Posted {timeAgo(p.createdAt).replace(' ago', '')} ago</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 1.5, gap: 1 }}>
          <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{p.totalViews || 0} {p.totalViews === 1 ? 'View' : 'Views'}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>{money(p.price)}</Typography>
            <Box sx={{ px: 1.25, py: 0.5, borderRadius: '6px', bgcolor: D.gold, color: '#1B1408', fontSize: '0.78rem', fontWeight: 700 }}>View Deal</Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const SearchPage = () => {
  document.title = 'Browse Off-Market Deals | DealsOffMarket';
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width:900px)');
  const search = sp.get('search') || '';
  const place = sp.get('place') || ''; // label of a picked Google place
  const lng = sp.get('lng') || '';
  const lat = sp.get('lat') || '';
  const sort = sp.get('sort') || 'most_recent';
  const page = parseInt(sp.get('page') || '1', 10);
  const [view, setView] = useState(() => localStorage.getItem('dom_browse_view') || 'grid');
  const [input, setInput] = useState(search || place);
  const [sortAnchor, setSortAnchor] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const readFilters = () => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || '']));
  const [f, setF] = useState(readFilters);
  useEffect(() => { setF(readFilters()); setInput(sp.get('search') || sp.get('place') || ''); /* eslint-disable-next-line */ }, [sp]);

  const params = useMemo(() => {
    const p = { sort, limit: PAGE_SIZE, page };
    KEYS.forEach((k) => { if (sp.get(k)) p[k] = sp.get(k); });
    if (search) p.search = search;
    if (lng && lat) { p.lng = lng; p.lat = lat; }
    return p;
  }, [sp, sort, page, search, lng, lat]);

  const { data, isLoading, isError } = useQuery({ queryKey: ['browse', params], queryFn: () => ApiService.searchProperties(params), staleTime: 15000 });
  const rows = data?.data || [];
  const total = data?.pagination?.count ?? data?.meta?.count ?? 0;
  const pages = data?.pagination?.pages ?? data?.meta?.pages ?? 1;
  const { data: types } = useQuery({ queryKey: ['property-types'], queryFn: () => ApiService.getAllHomeTypes() });
  const { data: wl, refetch } = useQuery({ queryKey: ['my-watchlist'], queryFn: () => ApiService.getMyWatchlist(), enabled: !!localStorage.getItem('token') });
  const liked = new Set((wl?.data || []).map((x) => String(x.property?._id || x.property)));

  const set = (patch, resetPage = true) => {
    const next = Object.fromEntries(sp.entries());
    Object.entries(patch).forEach(([k, v]) => { if (v === '' || v == null) delete next[k]; else next[k] = v; });
    if (resetPage) delete next.page;
    setSp(next);
  };
  const NO_PLACE = { place: '', lng: '', lat: '', longitude: '', latitude: '' };
  const submitSearch = () => {
    if (place && input.trim() === place.trim()) return; // box unchanged: the place search is already applied
    set({ ...NO_PLACE, search: input.trim() });
  };
  const apply = () => { set(Object.fromEntries(KEYS.map((k) => [k, f[k]]))); setDrawer(false); };
  const reset = () => { const n = {}; if (search) n.search = search; if (lng && lat) Object.assign(n, { place, lng, lat }); if (sort !== 'most_recent') n.sort = sort; setSp(n); setDrawer(false); };
  const like = async (id) => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    try { await ApiService.updateWatchlist(id); toast.success(liked.has(String(id)) ? 'Removed from watchlist' : 'Added to watchlist'); refetch(); } catch { toast.error('Failed to update watchlist'); }
  };
  const setView2 = (v) => { setView(v); localStorage.setItem('dom_browse_view', v); };

  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: GOOGLE_API_KEY, libraries });
  const [ac, setAc] = useState(null);
  const onPlace = () => {
    if (!ac) return;
    const pl = ac.getPlace();
    const q = placeToQuery(pl);
    if (!q) return;
    setInput(pl.formatted_address || q.search || '');
    set({ ...NO_PLACE, search: '', ...q });
  };

  const dealSet = new Set((f.dealStatus || '').split(',').filter(Boolean));
  const toggleDeal = (k) => {
    const s = new Set(dealSet);
    if (k === 'all') s.clear(); else if (s.has(k)) s.delete(k); else s.add(k);
    setF({ ...f, dealStatus: [...s].join(',') });
  };

  const inputEl = (
    <InputBase fullWidth value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitSearch()} placeholder="Search by city, state, ZIP code, address, or neighborhood (e.g. Cleveland, OH, 44109)..." sx={{ fontSize: '0.92rem' }} />
  );

  const filters = (
    <Box sx={{ ...cardSx, p: 2.25 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontWeight: 700 }}>Advanced Filters</Typography>
        <Typography onClick={reset} sx={{ fontSize: '0.8rem', color: D.muted, cursor: 'pointer' }}>Reset All</Typography>
      </Box>
      <Lbl>Price Range</Lbl>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Num value={f.minPrice} onChange={(e) => setF({ ...f, minPrice: e.target.value })} placeholder="Min $" /><span style={{ fontSize: '0.8rem' }}>to</span><Num value={f.maxPrice} onChange={(e) => setF({ ...f, maxPrice: e.target.value })} placeholder="Max $" /></Box>
      <Lbl>Bedrooms</Lbl>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{BEDS.map((b) => <Pill key={b || 'any'} active={f.bedrooms === b} onClick={() => setF({ ...f, bedrooms: b })}>{b ? `${b}+` : 'Any'}</Pill>)}</Box>
      <Lbl>Bathrooms</Lbl>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{BATHS.map((b) => <Pill key={b || 'any'} active={f.bathrooms === b} onClick={() => setF({ ...f, bathrooms: b })}>{b ? `${b}+` : 'Any'}</Pill>)}</Box>
      <Lbl>Square Feet</Lbl>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Num value={f.minSize} onChange={(e) => setF({ ...f, minSize: e.target.value })} placeholder="Min sq ft" /><span style={{ fontSize: '0.8rem' }}>to</span><Num value={f.maxSize} onChange={(e) => setF({ ...f, maxSize: e.target.value })} placeholder="Max sq ft" /></Box>
      <Lbl>Deal Status</Lbl>
      <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
        {[['all', 'All Active', dealSet.size === 0], ['new', 'New Listings', dealSet.has('new')], ['price_drop', 'Price Drops', dealSet.has('price_drop')]].map(([k, l, c]) => (
          <Box key={k} onClick={() => toggleDeal(k)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '0.8rem' }}><Checkbox size="small" checked={c} sx={{ p: 0.4, color: D.line, '&.Mui-checked': { color: D.gold } }} />{l}</Box>
        ))}
      </Box>
      <Lbl>Property Type</Lbl>
      <Box component="select" value={f.propertyType} onChange={(e) => setF({ ...f, propertyType: e.target.value })} sx={{ width: '100%', height: 36, px: 1, border: `1px solid ${D.line}`, borderRadius: '8px', bgcolor: '#fff', fontSize: '0.82rem' }}>
        <option value="">Any type</option>
        {(types?.data || []).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
      </Box>
      <Lbl>Condition</Lbl>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{['', 'Turnkey', 'Needs Rehabilitation'].map((c) => <Pill key={c || 'any'} active={f.condition === c} onClick={() => setF({ ...f, condition: c })}>{c || 'Any'}</Pill>)}</Box>
      <Lbl>Occupancy</Lbl>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{['', 'Vacant', 'Tenant Occupied', 'Owner Occupied', 'Under Renovation'].map((c) => <Pill key={c || 'any'} active={f.status === c} onClick={() => setF({ ...f, status: c })}>{c || 'Any'}</Pill>)}</Box>
      <Button fullWidth onClick={apply} sx={{ mt: 2.5, bgcolor: '#161616', color: '#fff', textTransform: 'none', fontWeight: 700, borderRadius: '8px', py: 1.1, '&:hover': { bgcolor: '#000' } }}>Apply Filters</Button>
    </Box>
  );

  const pageList = (() => {
    const out = []; const add = (n) => out.push(n);
    if (pages <= 7) for (let i = 1; i <= pages; i++) add(i);
    else { add(1); if (page > 3) add('…'); for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) add(i); if (page < pages - 2) add('…'); add(pages); }
    return out;
  })();
  const goPage = (n) => { set({ page: String(n) }, false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <Box sx={{ bgcolor: D.bg, minHeight: localStorage.getItem('token') ? 0 : '100vh' }}>
      {!localStorage.getItem('token') && <Navbar />}
      <Box sx={{ maxWidth: 1680, mx: 'auto', px: { xs: 2, md: 3 }, pt: { xs: 4, md: 5 }, pb: 8 }}>
        <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.1em', color: D.muted, textTransform: 'uppercase' }}>Discover Off-Market Deals</Typography>
        <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', md: '1.75rem' }, fontWeight: 700, color: D.ink, lineHeight: 1.15 }}>Browse Off-Market Deals</Typography>
        <Typography sx={{ color: D.muted, mb: 2.5 }}>Explore exclusive properties direct from off-market sellers</Typography>

        <Box sx={{ ...cardSx, p: 1.75, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0, height: 44, px: 1.5, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', '&:focus-within': { borderColor: D.gold } }}>
            <SearchIcon sx={{ color: D.muted, fontSize: 20 }} />
            <Box sx={{ flex: 1, minWidth: 0, '& > div': { width: '100%' } }}>
              {isLoaded ? <Autocomplete onLoad={setAc} onPlaceChanged={onPlace}>{inputEl}</Autocomplete> : inputEl}
            </Box>
          </Box>
          <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={submitSearch} sx={{ bgcolor: D.gold, color: '#1B1408', textTransform: 'none', fontWeight: 700, height: 44, px: 3, borderRadius: '8px', whiteSpace: 'nowrap', '&:hover': { bgcolor: D.goldDark } }}>Search Deals</Button>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>{isLoading ? 'Searching…' : `${total} ${total === 1 ? 'Property' : 'Properties'} Found`}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            {mobile && <Button startIcon={<TuneIcon sx={{ fontSize: 18 }} />} onClick={() => setDrawer(true)} sx={{ textTransform: 'none', color: D.ink, border: `1px solid ${D.line}`, bgcolor: '#fff', borderRadius: '8px' }}>Filters</Button>}
            <Box sx={{ display: 'flex', border: `1px solid ${D.line}`, borderRadius: '8px', overflow: 'hidden', bgcolor: '#fff' }}>
              {[['grid', GridViewIcon], ['list', ViewListIcon]].map(([k, Ic]) => (
                <Box key={k} onClick={() => setView2(k)} aria-label={`${k} view`} role="button" sx={{ px: 1.1, py: 0.7, cursor: 'pointer', bgcolor: view === k ? D.goldSoft : 'transparent', display: 'grid', placeItems: 'center' }}><Ic sx={{ fontSize: 18 }} /></Box>
              ))}
            </Box>
            <Button onClick={(e) => setSortAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 18 }} />} sx={{ textTransform: 'none', color: D.ink, border: `1px solid ${D.line}`, bgcolor: '#fff', borderRadius: '8px', fontSize: '0.84rem' }}>Sort by: {SORT_OPTIONS.find((o) => o.value === sort)?.label}</Button>
            <Menu anchorEl={sortAnchor} open={!!sortAnchor} onClose={() => setSortAnchor(null)}>
              {SORT_OPTIONS.map((o) => <MenuItem key={o.value} selected={o.value === sort} onClick={() => { setSortAnchor(null); set({ sort: o.value === 'most_recent' ? '' : o.value }); }} sx={{ fontSize: '0.85rem' }}>{o.label}</MenuItem>)}
            </Menu>
            <Typography onClick={reset} sx={{ fontSize: '0.82rem', cursor: 'pointer', color: D.ink }}>Reset Filters</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '320px 1fr', gap: 3, alignItems: 'start' }}>
          {!mobile && <Box sx={{ position: 'sticky', top: 100 }}>{filters}</Box>}
          <Box sx={{ minWidth: 0 }}>
            {isError ? <Typography sx={{ color: 'error.main', py: 6, textAlign: 'center' }}>Failed to load properties.</Typography>
              : isLoading ? <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}><CircularProgress sx={{ color: D.gold }} /></Box>
              : rows.length === 0 ? (
                <Box sx={{ ...cardSx, p: 6, textAlign: 'center' }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '1.2rem' }}>No deals match your filters</Typography>
                  <Typography sx={{ color: D.muted, mb: 2 }}>Try widening your criteria or resetting filters.</Typography>
                  <Button onClick={reset} sx={{ textTransform: 'none', color: D.goldDark, border: `1px solid ${D.gold}`, borderRadius: '8px' }}>Reset Filters</Button>
                </Box>
              ) : (
                <>
                  <Box sx={{ display: 'grid', gridTemplateColumns: view === 'grid' ? { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3,1fr)' } : '1fr', gap: 2.25 }}>
                    {rows.map((p) => <Card key={p._id} p={p} list={view === 'list'} liked={liked.has(String(p._id))} onLike={() => like(p._id)} onOpen={() => navigate(`/property/${p._id}`)} />)}
                  </Box>
                  {pages > 1 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1.5, mt: 3.5, fontSize: '0.9rem' }}>
                      <Box onClick={() => page > 1 && goPage(page - 1)} sx={{ color: page > 1 ? D.ink : D.muted, cursor: page > 1 ? 'pointer' : 'default' }}>← Previous</Box>
                      {pageList.map((n, i) => n === '…' ? <span key={`e${i}`}>…</span> : <Box key={n} onClick={() => goPage(n)} sx={{ minWidth: 26, textAlign: 'center', cursor: 'pointer', fontWeight: n === page ? 800 : 400, borderBottom: n === page ? `2px solid ${D.ink}` : '2px solid transparent' }}>{n}</Box>)}
                      <Box onClick={() => page < pages && goPage(page + 1)} sx={{ color: page < pages ? D.ink : D.muted, cursor: page < pages ? 'pointer' : 'default' }}>Next →</Box>
                    </Box>
                  )}
                </>
              )}
          </Box>
        </Box>
      </Box>

      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 360 }, bgcolor: D.bg } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}><Typography sx={{ fontWeight: 700 }}>Filters</Typography><IconButton onClick={() => setDrawer(false)}><CloseIcon /></IconButton></Box>
        <Box sx={{ p: 2, pt: 0 }}>{filters}</Box>
      </Drawer>
    </Box>
  );
};

export default SearchPage;
