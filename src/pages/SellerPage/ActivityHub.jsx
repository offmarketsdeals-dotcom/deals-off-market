import { useApp } from '../../context/AppContext';
import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Select, MenuItem, CircularProgress, useMediaQuery } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ApiService from '../../api/api_service';
import useViewMode from '../../hooks/useViewMode';
import { useIsSeller } from '../../layouts/TopNavLayout';
import timeAgo from '../../utils/time-ago';
import { D, cardSx, goldBtnSx, outlineBtnSx } from '../../theme/design';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';

const RANGES = [['7', '7 Days'], ['30', '30 Days'], ['90', '90 Days'], ['all', 'All-Time']];
const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`;
const TYPE_ICON = { offer: [DescriptionOutlinedIcon, D.green, D.greenInk], message: [ChatBubbleOutlineIcon, D.purple, D.purpleInk], showing: [EventAvailableOutlinedIcon, D.purple, D.purpleInk], saved: [FavoriteBorderIcon, D.amber, D.amberInk] };
const TAG_BG = { offer: [D.green, D.greenInk], message: [D.blue, D.blueInk], showing: [D.purple, D.purpleInk], saved: [D.shine, '#161616'] };

const Stat = ({ title, value, sub, icon: Ic, color }) => (
  <Box sx={{ ...cardSx, p: 2.25, position: 'relative' }}>
    <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color }}>{title}</Typography>
    <Typography sx={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.25 }}>{value}</Typography>
    <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{sub}</Typography>
    <Ic sx={{ position: 'absolute', top: 16, right: 16, color, fontSize: 22 }} />
  </Box>
);

const Trend = ({ data }) => {
  const max = Math.max(1, ...data.map((d) => d.views));
  const W = 560; const H = 140; const step = W / Math.max(1, data.length - 1);
  const pts = data.map((d, i) => [i * step, H - 10 - (d.views / max) * (H - 30)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <Box>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label="Daily property views">
        <defs>
          <linearGradient id="goldLine" x1="0" x2={W} y1="0" y2="0" gradientUnits="userSpaceOnUse">
            {['#B68A37', '#E3C27A', '#C9A14E', '#E3C27A', '#B68A37'].map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)}
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H - 10 - f * (H - 30)} y2={H - 10 - f * (H - 30)} stroke={D.line} strokeDasharray="4 4" />)}
        <path d={`${line} L${W},${H - 10} L0,${H - 10} Z`} fill="url(#goldLine)" opacity="0.18" />
        <path d={line} fill="none" stroke="url(#goldLine)" strokeWidth="2.5" />
      </svg>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: D.muted }}>
        <span>{data[0]?.date}</span><span>Peak: {max} views/day</span><span>{data[data.length - 1]?.date}</span>
      </Box>
    </Box>
  );
};

const ActivityHub = () => {
  const navigate = useNavigate();
  const { user } = useApp();
  const isSeller = useIsSeller();
  const [mode] = useViewMode(isSeller || user?.signupRole === 'seller' ? 'seller' : 'buyer');
  const seller = mode === 'seller';
  const narrow = useMediaQuery('(max-width:1000px)');
  // Range and type live in the URL so the sidebar can link straight to a filtered view.
  const [params, setParams] = useSearchParams();
  const range = RANGES.some(([k]) => k === params.get('range')) ? params.get('range') : '30';
  const type = ['offer', 'message', 'showing', 'saved'].includes(params.get('type')) ? params.get('type') : 'all';
  // The seller's Live Inquiries link is this page filtered to messages.
  const pageName = seller && type === 'message' ? 'Live Inquiries' : 'Activity Hub';
  document.title = `${pageName} | DealsOffMarket`;
  const setFilters = (next) => { setParams({ range, type, ...next }, { replace: true }); setPage(1); };
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [range, type]);
  const LIMIT = 5;

  const { data, isLoading } = useQuery({
    queryKey: ['activity-hub', mode, range, type, page],
    queryFn: () => ApiService.getActivityHub({ mode, range, type, page, limit: LIMIT }),
    keepPreviousData: true, staleTime: 15000,
  });
  const d = data?.data || {};
  const pages = Math.max(1, Math.ceil((d.total || 0) / LIMIT));

  const [exporting, setExporting] = useState(false);
  // Export every event in the chosen range and type, not just the visible page.
  const exportCsv = async () => {
    setExporting(true);
    let feed = [];
    try {
      for (let p = 1, total = 1; feed.length < total; p += 1) {
        const r = (await ApiService.getActivityHub({ mode, range, type, page: p, limit: 50 }))?.data || {};
        total = r.total || 0;
        if (!r.feed?.length) break;
        feed = feed.concat(r.feed);
      }
    } catch (e) {
      toast.error(e?.message || 'Could not export activity');
      return;
    } finally {
      setExporting(false);
    }
    if (!feed.length) { toast.error('No activity to export for this period'); return; }
    const rows = [['Type', 'When', 'Activity', 'Status'], ...feed.map((f) => [f.label, new Date(f.at).toISOString(), f.text, f.status])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `activity-${mode}-${range}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  const s = d.stats || {};
  const Feed = (
    <Box sx={{ ...cardSx, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Box><Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{seller ? 'Seller Activity Feed' : 'My Buyer Activity Feed'}</Typography><Typography sx={{ color: D.muted, fontSize: '0.85rem' }}>{seller ? 'Timeline of buyer offers, inquiries, saves and showing requests on your listings' : 'Timeline of your offers, inquiries, and interactions'}</Typography></Box>
        <Select size="small" value={type} onChange={(e) => setFilters({ type: e.target.value })} sx={{ minWidth: 170, fontSize: '0.88rem', '& fieldset': { borderColor: D.line } }}>
          <MenuItem value="all">All Activity Type</MenuItem><MenuItem value="offer">Offers</MenuItem><MenuItem value="message">Messages</MenuItem><MenuItem value="showing">Showings</MenuItem><MenuItem value="saved">Saved</MenuItem>
        </Select>
      </Box>
      {isLoading ? <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}><CircularProgress sx={{ color: D.gold }} /></Box>
        : (d.feed || []).length === 0 ? <Typography sx={{ p: 4, textAlign: 'center', color: D.muted, borderTop: `1px solid ${D.line}` }}>No activity in this period yet.</Typography>
        : (d.feed || []).map((f) => {
          const [Ic, bg, c] = TYPE_ICON[f.type] || TYPE_ICON.message; const [tb, tc] = TAG_BG[f.type] || TAG_BG.message;
          return (
            <Box key={`${f.type}-${f.at}-${f.link}`} sx={{ display: 'flex', gap: 1.5, px: 2.5, py: 1.6, borderTop: `1px solid ${D.line}`, alignItems: 'center', flexWrap: 'wrap' }}>
              <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: bg, color: c, display: 'grid', placeItems: 'center', flexShrink: 0 }}><Ic sx={{ fontSize: 18 }} /></Box>
              <Box sx={{ flex: 1, minWidth: 220 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><Box component="span" sx={{ px: 0.9, py: 0.1, borderRadius: '5px', fontSize: '0.7rem', fontWeight: 600, background: tb, color: tc }}>{f.label}</Box><Typography sx={{ fontSize: '0.75rem', color: D.muted }}>{timeAgo(f.at)}</Typography></Box>
                <Typography sx={{ fontSize: '0.88rem', mt: 0.3 }}>{f.text}</Typography>
              </Box>
              <Box component="span" sx={{ px: 1, py: 0.25, borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600, bgcolor: D.bg, color: D.muted, border: `1px solid ${D.line}` }}>{f.status}</Box>
              <Button size="small" endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />} onClick={() => navigate(f.link)} sx={goldBtnSx}>{f.action}</Button>
            </Box>
          );
        })}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2.5, py: 1.5, mt: 'auto', borderTop: `1px solid ${D.line}`, flexWrap: 'wrap', gap: 1 }}>
        <Typography sx={{ fontSize: '0.82rem', color: D.muted }}>Showing {d.total ? (page - 1) * LIMIT + 1 : 0}–{Math.min(page * LIMIT, d.total || 0)} of {d.total || 0} events</Typography>
        <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
          <Button size="small" disabled={page <= 1} onClick={() => setPage(page - 1)} sx={{ textTransform: 'none', color: D.ink }}>← Previous</Button>
          {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + Math.max(1, Math.min(page - 2, pages - 4))).map((n) => <Box key={n} onClick={() => setPage(n)} sx={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', background: n === page ? D.shine : 'transparent', border: n === page ? `1px solid ${D.gold}` : '1px solid transparent' }}>{n}</Box>)}
          <Button size="small" disabled={page >= pages} onClick={() => setPage(page + 1)} sx={{ textTransform: 'none', color: D.ink }}>Next →</Button>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', color: D.goldDark, textTransform: 'uppercase' }}>{seller ? 'Seller Engagement & Performance' : 'Buyer Engagement & Tracking'}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography component="h1" sx={{ fontSize: '1.8rem', fontWeight: 700 }}>{pageName}</Typography>
            <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, bgcolor: D.goldSoft, color: D.goldDark }}>{seller ? 'Seller View' : 'Buyer View'}</Box>
          </Box>
          <Typography sx={{ color: D.muted }}>{seller ? 'Track views, buyer inquiries, offers and engagement across your listings.' : 'Track your inquiries, offers, saved deals, and scheduled showings across off-market properties.'}</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', p: 0.5, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '10px' }}>
            {RANGES.map(([k, l]) => <Box key={k} onClick={() => setFilters({ range: k })} sx={{ px: 1.75, py: 0.7, borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: range === k ? 700 : 500, background: range === k ? D.shine : 'transparent' }}>{l}</Box>)}
          </Box>
          <Button endIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />} onClick={exportCsv} disabled={exporting} sx={{ ...outlineBtnSx, height: 42 }}>Export Activity Report</Button>
        </Box>
      </Box>

      {seller && d.hasListings === false ? (
        <Box sx={{ ...cardSx, p: 6, textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>No listings yet</Typography>
          <Typography sx={{ color: D.muted, mb: 2 }}>Post a property to start tracking views, inquiries and offers.</Typography>
          <Button onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>Post a Property</Button>
        </Box>
      ) : seller ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 2, mb: 2.5 }}>
            <Stat title="Property Views" value={s.views ?? 0} sub={`${s.unique ?? 0} unique visitors`} icon={VisibilityOutlinedIcon} bg={D.blue} bd="#C9DBF3" color={D.blueInk} />
            <Stat title="Offer Inquiries" value={s.offers ?? 0} sub="Buyers who sent an offer inquiry" icon={DescriptionOutlinedIcon} bg={D.green} bd="#BFE0CF" color={D.greenInk} />
            <Stat title="Messages" value={s.messages ?? 0} sub="New buyer conversations" icon={ChatBubbleOutlineIcon} bg={D.amber} bd="#EBD9A8" color={D.amberInk} />
            <Stat title="Active Buyers" value={s.buyers ?? 0} sub="Buyers in active conversations" icon={PeopleAltOutlinedIcon} bg={D.purple} bd="#D8CFF1" color={D.purpleInk} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,1fr) 380px', gap: 2.5, alignItems: 'stretch' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, '& > :last-child': { flex: 1 } }}>
              <Box sx={{ ...cardSx, p: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>Engagement Trend</Typography>
                <Typography sx={{ color: D.muted, fontSize: '0.85rem', mb: 1.5 }}>Daily views across your listings</Typography>
                {d.trend && <Trend data={d.trend} />}
              </Box>
              {Feed}
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, '& > :last-child': { flex: 1 } }}>
              <Box sx={{ ...cardSx, p: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 1 }}>Top Properties</Typography>
                {(d.top || []).map((p, i) => (
                  <Box key={p._id} onClick={() => navigate(`/user/properties/${p._id}/report`)} sx={{ display: 'flex', gap: 1.25, py: 1, borderTop: i ? `1px solid ${D.line}` : 'none', cursor: 'pointer', alignItems: 'center' }}>
                    <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: D.goldSoft, color: D.goldDark, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.78rem' }}>{i + 1}</Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}><Typography noWrap sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{p.title}</Typography><Typography sx={{ fontSize: '0.74rem', color: D.muted }}>{p.views} views • {p.saves} saves • {p.inquiries} inquiries</Typography></Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{money(p.price)}</Typography>
                  </Box>
                ))}
              </Box>
              <Box sx={{ ...cardSx, p: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>High-Intent Buyers</Typography>
                <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 1 }}>Ranked by interactions with your listings.</Typography>
                {(d.highIntent || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem' }}>No buyer interactions in this period.</Typography>}
                {(d.highIntent || []).map((b, i) => (
                  <Box key={b.buyer} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.9, borderTop: i ? `1px solid ${D.line}` : 'none', fontSize: '0.86rem' }}><span>Buyer {b.buyer}</span><b>{b.score} pts</b></Box>
                ))}
              </Box>
            </Box>
          </Box>
        </>
      ) : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' }, gap: 2, mb: 2.5 }}>
            <Stat title="Offers Submitted" value={s.offers ?? 0} sub={`${s.offersPending ?? 0} awaiting seller reply`} icon={DescriptionOutlinedIcon} bg={D.green} bd="#BFE0CF" color={D.greenInk} />
            <Stat title="Active Conversations" value={s.conversations ?? 0} sub={`${s.unread ?? 0} unread messages from sellers`} icon={ChatBubbleOutlineIcon} bg={D.blue} bd="#C9DBF3" color={D.blueInk} />
            <Stat title="Watchlist Price Drops" value={s.priceDrops ?? 0} sub={`↓ Total savings ${money(s.savings)}`} icon={LocalOfferOutlinedIcon} bg={D.amber} bd="#EBD9A8" color={D.amberInk} />
            <Stat title="Showings Requested" value={s.showings ?? 0} sub={s.showings ? 'Requested through listings' : 'No showings requested'} icon={EventAvailableOutlinedIcon} bg={D.purple} bd="#D8CFF1" color={D.purpleInk} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,2.1fr) minmax(0,1fr)', gap: 2.5, alignItems: 'stretch' }}>
            {Feed}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, '& > :last-child': { flex: 1 } }}>
              <Box sx={{ ...cardSx, p: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 1.5 }}>Offers & Inquiries Summary</Typography>
                {[['Awaiting Seller Reply', `${d.summary?.awaiting ?? 0} offer${d.summary?.awaiting === 1 ? '' : 's'}`], ['In Conversation', `${d.summary?.inProgress ?? 0} offer${d.summary?.inProgress === 1 ? '' : 's'}`], ['Total Conversations', `${d.summary?.conversations ?? 0}`]].map(([a, b]) => (
                  <Box key={a} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, fontSize: '0.88rem' }}><span style={{ fontWeight: 600 }}>{a}</span><b>{b}</b></Box>
                ))}
                <Button fullWidth onClick={() => navigate('/user/inbox')} endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />} sx={{ ...outlineBtnSx, mt: 1 }}>View All Active Offers</Button>
              </Box>
              <Box sx={{ ...cardSx, p: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 1 }}>Recently Viewed & Saved Deals</Typography>
                {(d.recent || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem', py: 1 }}>Nothing viewed or saved yet.</Typography>}
                {(d.recent || []).map((p) => (
                  <Box key={p._id} onClick={() => navigate(`/property/${p._id}`)} sx={{ display: 'flex', gap: 1.25, py: 1, cursor: 'pointer', alignItems: 'center' }}>
                    <Box sx={{ position: 'relative', width: 52, height: 40, flexShrink: 0, borderRadius: '6px', overflow: 'hidden', bgcolor: '#EFE9DC', display: 'grid', placeItems: 'center' }}>
                      <HomeWorkOutlinedIcon sx={{ fontSize: 20, color: D.muted, opacity: 0.45 }} />
                      {p.image && <Box component="img" src={p.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}><Typography noWrap sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.location?.address?.streetAddress || p.title}</Typography><Typography sx={{ fontSize: '0.74rem', color: D.muted }}>{money(p.price)}{p.bedrooms != null ? ` • ${p.bedrooms} bd` : ''}{p.bathrooms != null ? ` • ${p.bathrooms} ba` : ''}</Typography></Box>
                    <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600, bgcolor: p.tag === 'Price dropped' ? D.green : D.bg, color: p.tag === 'Price dropped' ? D.greenInk : D.muted, border: `1px solid ${D.line}` }}>{p.tag}</Box>
                  </Box>
                ))}
                <Button fullWidth onClick={() => navigate('/user/watchlist')} endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />} sx={{ ...outlineBtnSx, mt: 1 }}>Go to Watchlist</Button>
              </Box>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ActivityHub;
