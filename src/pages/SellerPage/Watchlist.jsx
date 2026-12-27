import React, { useMemo, useState } from 'react';
import { Box, Typography, Button, InputBase, Select, MenuItem, CircularProgress, useMediaQuery } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CloseIcon from '@mui/icons-material/Close';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SyncIcon from '@mui/icons-material/Sync';
import CheckIcon from '@mui/icons-material/Check';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import usePreviousVisit from '../../hooks/usePreviousVisit';
import timeAgo from '../../utils/time-ago';
import { D, cardSx, goldBtnSx, outlineBtnSx, viewDealBtnSx } from '../../theme/design';
import Home2Svg from '../../assets/SVG/home2.svg';

const PAGE_SIZE = 3;
const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`;

// Live status of a saved property. Sold / inactive properties stay on the
// watchlist with their new status until the buyer removes them (client rule).
const statusOf = (p) => {
  if (p.offMarket) return { key: 'off_market', label: 'Off Market', bg: '#EEE', fg: '#555' };
  if (p.propertyStatus === 'sold') return { key: 'sold', label: 'Sold', bg: D.red, fg: D.redInk };
  if (p.adminStatus && p.adminStatus !== 'ok') return { key: 'inactive', label: 'Inactive', bg: '#EEE', fg: '#555' };
  if (p.propertyStatus === 'under_contract') return { key: 'under_contract', label: 'Under Contract', bg: D.purple, fg: D.purpleInk };
  return { key: 'active', label: 'Active', bg: D.green, fg: D.greenInk };
};

const Chip = ({ bg, fg, children }) => (
  <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600, bgcolor: bg, color: fg, whiteSpace: 'nowrap' }}>{children}</Box>
);

const Watchlist = () => {
  document.title = 'My Watchlist | DealsOffMarket';
  const navigate = useNavigate();
  const narrow = useMediaQuery('(max-width:760px), (min-width:901px) and (max-width:1060px)');
  const { previousVisit } = usePreviousVisit();
  const [q, setQ] = useState('');
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('filter') === 'drops' ? 'drops' : 'all');
  const { user } = useApp();
  const [sort, setSort] = useState('updated');
  const [page, setPage] = useState(1);
  const [onlyChanges, setOnlyChanges] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
  });

  const items = useMemo(() => (data?.data || []).filter((i) => i.property).map((i) => {
    const p = i.property;
    const prev = p.previousPrice && p.previousPrice > p.price ? p.previousPrice : null;
    const since = previousVisit?.getTime() || 0;
    const dropped = !!prev && p.priceDroppedAt && new Date(p.priceDroppedAt).getTime() > (since || 0) && !!since;
    const st = statusOf(p);
    const updatedAfter = !!since && new Date(p.updatedAt).getTime() > since;
    return { id: p._id, savedAt: i.createdAt, p, prev, dropped, st, statusChanged: st.key !== 'active' && updatedAfter, updatedAfter };
  }), [data, previousVisit]);

  const counts = useMemo(() => ({
    all: items.length,
    drops: items.filter((i) => i.prev).length,
    contract: items.filter((i) => i.st.key === 'under_contract').length,
    active: items.filter((i) => i.st.key === 'active').length,
  }), [items]);

  const changes = useMemo(() => ({
    drops: items.filter((i) => i.dropped).length,
    status: items.filter((i) => i.statusChanged).length,
    updates: items.filter((i) => i.updatedAfter && !i.dropped && !i.statusChanged).length,
  }), [items]);

  const list = useMemo(() => {
    let r = items;
    if (filter === 'drops') r = r.filter((i) => i.prev);
    if (filter === 'contract') r = r.filter((i) => i.st.key === 'under_contract');
    if (filter === 'active') r = r.filter((i) => i.st.key === 'active');
    if (onlyChanges) r = r.filter((i) => i.dropped || i.statusChanged || i.updatedAfter);
    const s = q.trim().toLowerCase();
    if (s) {
      r = r.filter((i) => {
        const a = i.p.location?.address || {};
        return [i.p.title, a.streetAddress, a.city, a.state, a.zipCode].filter(Boolean).join(' ').toLowerCase().includes(s);
      });
    }
    const by = { updated: (a, b) => new Date(b.p.updatedAt) - new Date(a.p.updatedAt), saved: (a, b) => new Date(b.savedAt) - new Date(a.savedAt), low: (a, b) => a.p.price - b.p.price, high: (a, b) => b.p.price - a.p.price };
    return [...r].sort(by[sort]);
  }, [items, filter, q, sort, onlyChanges]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);

  const remove = async (id) => {
    try { await ApiService.updateWatchlist(id); toast.success('Removed from watchlist'); refetch(); }
    catch { toast.error('Failed to remove from watchlist'); }
  };
  const contact = async (p) => {
    try {
      const r = await ApiService.getChatId(p.user, p._id);
      if (r?.data) navigate(`/user/inbox?chatId=${r.data}`); else toast.error('Unable to open chat.');
    } catch { toast.error('Failed to start chat.'); }
  };
  const exportCsv = () => {
    const rows = [['Address', 'Status', 'Price', 'Previous price', 'Beds', 'Baths', 'Sq ft', 'Saved on']];
    list.forEach((i) => rows.push([i.p.location?.address?.streetAddress || i.p.title, i.st.label, i.p.price, i.prev || '', i.p.bedrooms, i.p.bathrooms, i.p.area, new Date(i.savedAt).toLocaleDateString()]));
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'watchlist.csv'; a.click(); URL.revokeObjectURL(a.href);
  };

  const FilterChip = ({ k, label, n }) => (
    <Box role="button" onClick={() => { setFilter(k); setPage(1); }} sx={{
      px: 1.75, py: 0.6, borderRadius: '999px', fontSize: '0.82rem', cursor: 'pointer', whiteSpace: 'nowrap',
      border: `1px solid ${filter === k ? D.gold : D.line}`, bgcolor: filter === k ? D.goldSoft : '#fff',
      color: filter === k ? D.goldDark : D.ink, fontWeight: filter === k ? 700 : 500,
    }}>{label} ({n})</Box>
  );

  const showBanner = items.length > 0;

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', color: D.muted, mb: 2.5 }}>
        <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> &nbsp;/&nbsp; <Box component="span" sx={{ color: D.ink }}>My Watchlist</Box>
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5, gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: '1.65rem', fontWeight: 700, lineHeight: 1.15 }}>My Watchlist</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem', mt: 0.5 }}>
            Track and manage saved off-market deals in your target areas ({items.length} {items.length === 1 ? 'deal' : 'deals'} total)
          </Typography>
        </Box>
      </Box>

      {showBanner && (
        <Box sx={{ ...cardSx, bgcolor: '#FCF5E4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, px: 2.5, py: 1.75, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <NotificationsNoneIcon sx={{ color: D.gold }} />
            <Typography sx={{ fontWeight: 700 }}>What’s Changed Since Your Last Visit</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
            {<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.6, borderRadius: '8px', bgcolor: D.red, color: D.redInk, fontWeight: 600, fontSize: '0.85rem', border: `1px solid #F3C8C4` }}><ArrowDownwardIcon sx={{ fontSize: 16 }} />{changes.drops} Price {changes.drops === 1 ? 'Drop' : 'Drops'}</Box>}
            {<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.6, borderRadius: '8px', bgcolor: D.blue, color: D.blueInk, fontWeight: 600, fontSize: '0.85rem', border: '1px solid #C9DBF3' }}><SyncIcon sx={{ fontSize: 16 }} />{changes.status} Status {changes.status === 1 ? 'Change' : 'Changes'}</Box>}
            {<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.6, borderRadius: '8px', bgcolor: D.green, color: D.greenInk, fontWeight: 600, fontSize: '0.85rem', border: '1px solid #BFE0CF' }}><CheckIcon sx={{ fontSize: 16 }} />{changes.updates} Property {changes.updates === 1 ? 'Update' : 'Updates'}</Box>}
          </Box>
          <Box role="button" onClick={() => { setOnlyChanges((v) => !v); setPage(1); }} sx={{ color: D.goldDark, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {onlyChanges ? 'Show All' : 'View Only Changes'} <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, height: 38, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', width: { xs: '100%', sm: 265 } }}>
          <SearchIcon sx={{ color: D.muted, fontSize: 18 }} />
          <InputBase value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by address, city, or ZIP code..." sx={{ flex: 1, fontSize: '0.82rem' }} />
        </Box>
        <FilterChip k="all" label="All Deals" n={counts.all} />
        <FilterChip k="drops" label="Price Drops" n={counts.drops} />
        <FilterChip k="contract" label="Under Contract" n={counts.contract} />
        <FilterChip k="active" label="Active" n={counts.active} />
        <Select size="small" value={sort} onChange={(e) => setSort(e.target.value)} sx={{ height: 38, fontSize: '0.85rem', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: D.line } }}
          renderValue={(v) => <span>Sort by: <b>{{ updated: 'Recently Updated', saved: 'Recently Saved', low: 'Price: Low to High', high: 'Price: High to Low' }[v]}</b></span>}>
          <MenuItem value="updated">Recently Updated</MenuItem>
          <MenuItem value="saved">Recently Saved</MenuItem>
          <MenuItem value="low">Price: Low to High</MenuItem>
          <MenuItem value="high">Price: High to Low</MenuItem>
        </Select>
        <Box sx={{ flex: 1 }} />
        <Box role="button" onClick={exportCsv} sx={{ color: D.goldDark, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}>
          Export CSV <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 200 }}><CircularProgress sx={{ color: D.gold }} /></Box>
      ) : isError ? (
        <Typography color="error">{error?.message || 'Failed to load watchlist.'}</Typography>
      ) : items.length === 0 ? (
        <Box sx={{ ...cardSx, py: 8, textAlign: 'center' }}>
          <img src={Home2Svg} alt="" style={{ width: 70, opacity: 0.7 }} />
          <Typography sx={{ fontWeight: 600, mt: 1 }}>Your watchlist is empty</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem', mb: 2 }}>Start exploring properties and add them to your watchlist to see them here.</Typography>
          <Button onClick={() => navigate('/search')} sx={goldBtnSx}>Browse Deals</Button>
        </Box>
      ) : shown.length === 0 ? (
        <Box sx={{ ...cardSx, py: 6, textAlign: 'center', color: D.muted }}>No saved deals match your filters.</Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {shown.map(({ id, p, prev, dropped, st }) => {
            const a = p.location?.address || {};
            const img = p.images?.[p.mainPhotoIndex || 0] || p.images?.[0];
            const street = a.streetAddress || '';
            // Many listings already store the full address in streetAddress.
            const addr = (a.city && street.toLowerCase().includes(String(a.city).toLowerCase()))
              ? street
              : ([street, a.city, [a.state, a.zipCode].filter(Boolean).join(' ')].filter(Boolean).join(', ') || p.title);
            const saved = prev ? prev - p.price : 0;
            const meta = [p.propertyTypeName, p.bedrooms != null && `${p.bedrooms} bd`, p.bathrooms != null && `${p.bathrooms} ba`, p.area && `${Number(p.area).toLocaleString()} sq ft`, p.year && `Built ${p.year}`].filter(Boolean).join(' · ');
            // A deleted listing has no page to open any more.
            const open = () => { if (!p.offMarket && !(p.adminStatus && p.adminStatus !== 'ok' && String(p.user) !== String(user?._id))) navigate(`/property/${id}`); };
            const mine = String(p.user) === String(user?._id);
            const hidden = st.key === 'inactive';
            // Buyers have no page or chat to open for a listing that is off the market or hidden.
            const closed = p.offMarket || (hidden && !mine);
            return (
              <Box key={id} sx={{ ...cardSx, display: 'flex', flexDirection: narrow ? 'column' : 'row', overflow: 'hidden' }}>
                <Box onClick={open} sx={{ position: 'relative', width: narrow ? '100%' : 280, height: narrow ? 180 : 'auto', minHeight: 158, alignSelf: 'stretch', flexShrink: 0, cursor: closed ? 'default' : 'pointer', bgcolor: '#EFE9DC', display: 'grid', placeItems: 'center', color: D.muted, fontSize: '0.75rem', overflow: 'hidden' }}>
                  <HomeWorkOutlinedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                  {img && <Box component="img" src={img} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                </Box>
                <Box sx={{ flex: 1, p: 1.75, display: 'flex', gap: 2, flexDirection: narrow ? 'column' : 'row', justifyContent: 'space-between' }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ display: 'flex', gap: 0.75, mb: 0.75, flexWrap: 'wrap' }}>
                      {dropped && <Chip bg={D.amber} fg={D.amberInk}>New Price Drop</Chip>}
                      <Chip bg={st.bg} fg={st.fg}>{st.label}</Chip>
                    </Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', cursor: closed ? 'default' : 'pointer' }} onClick={open}>{addr}</Typography>
                    {meta && <Typography sx={{ color: D.muted, fontSize: '0.85rem', mt: 0.25 }}>{meta}</Typography>}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 700 }}>{money(p.price)}</Typography>
                      {prev && <Typography sx={{ color: D.muted, textDecoration: 'line-through', fontSize: '0.88rem' }}>{money(prev)}</Typography>}
                      {prev && <Chip bg={D.green} fg={D.greenInk}>Saved {money(saved)} ({((saved / prev) * 100).toFixed(1)}%)</Chip>}
                    </Box>
                    {hidden && (
                      <Typography sx={{ color: D.redInk, fontSize: '0.75rem', mt: 0.5 }}>
                        {mine ? 'Your listing is hidden from buyers. Contact support to have it reviewed.' : 'This listing is not available to buyers right now.'}
                      </Typography>
                    )}
                    <Typography sx={{ color: D.muted, fontSize: '0.75rem', mt: 0.5 }}>
                      Updated {timeAgo(p.updatedAt)} • {p.totalViews || 0} {p.totalViews === 1 ? 'View' : 'Views'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, width: narrow ? '100%' : 168, flexShrink: 0, '& .MuiButton-root': { height: 33, minHeight: 33, py: 0, whiteSpace: 'nowrap' } }}>
                    {!closed && <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={open} sx={viewDealBtnSx}>View Deal</Button>}
                    {!closed && !mine && <Button startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />} onClick={() => contact(p)} sx={outlineBtnSx}>Contact Seller</Button>}
                    <Button startIcon={<CloseIcon sx={{ fontSize: 16 }} />} onClick={() => remove(id)} sx={outlineBtnSx}>Remove</Button>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {list.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1.5, mt: 3, flexWrap: 'wrap', fontSize: '0.85rem', color: D.muted }}>
          <span>Showing {(cur - 1) * PAGE_SIZE + 1}–{Math.min(cur * PAGE_SIZE, list.length)} of {list.length} deals</span>
          <span>•</span>
          <Box role="button" onClick={() => setPage(Math.max(1, cur - 1))} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}><ArrowBackIcon sx={{ fontSize: 15 }} />Previous</Box>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Box key={n} role="button" onClick={() => setPage(n)} sx={{ cursor: 'pointer', px: 1, py: 0.25, borderRadius: '6px', background: n === cur ? D.shine : 'transparent', color: n === cur ? D.ink : D.muted, fontWeight: n === cur ? 700 : 500 }}>{n}</Box>
          ))}
          <Box role="button" onClick={() => setPage(Math.min(pages, cur + 1))} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}>Next<ArrowForwardIcon sx={{ fontSize: 15 }} /></Box>
        </Box>
      )}
    </Box>
  );
};

export default Watchlist;
