import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Avatar, ToggleButtonGroup, ToggleButton,
  CircularProgress, Pagination, Button, LinearProgress,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EmailIcon from '@mui/icons-material/Email';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import EventIcon from '@mui/icons-material/Event';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HomeIcon from '@mui/icons-material/Home';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Title, Tooltip, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate, Navigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend);

// ── Restrained, investor-grade palette: a single gold accent over ink/graphite
//    neutrals. No multi-colour widgets — hierarchy comes from type + spacing.
const GOLD = '#C49A00';
const GOLD_SOFT = '#FBF6E6';
const INK = '#0F172A';      // primary headings / hero numbers
const INK2 = '#475467';     // body
const MUTED = '#98A2B3';    // tertiary
const LINE = '#ECEEF2';     // hairline borders
const SOFT = '#F4F5F7';     // neutral chip bg
const GRAPHITE = '#272A31'; // uniform avatars / icons
const PAGE_BG = '#F6F7F9';
const LIMIT = 8;

// Each event keeps a distinct icon for scannability, but only TONE varies —
// high-intent events (offer / showing / message) carry the gold accent, the
// rest stay graphite. No rainbow.
const EVENT = {
  property_view:       { icon: <VisibilityIcon />,        label: 'View',        tone: 'ink' },
  photo_click:         { icon: <CameraAltIcon />,         label: 'Photos',      tone: 'ink' },
  offer_button_click:  { icon: <TouchAppIcon />,          label: 'Offer',       tone: 'gold' },
  showing_request:     { icon: <EventIcon />,             label: 'Showing',     tone: 'gold' },
  email_open:          { icon: <EmailIcon />,             label: 'Email Open',  tone: 'ink' },
  email_click:         { icon: <EmailIcon />,             label: 'Email Click', tone: 'ink' },
  message:             { icon: <ChatBubbleOutlineIcon />, label: 'Message',     tone: 'gold' },
};

const STAT_CARDS = [
  { key: 'views',         label: 'Total Views',   icon: <VisibilityIcon /> },
  { key: 'emails_opened', label: 'Emails Opened', icon: <EmailIcon /> },
  { key: 'offers',        label: 'Offer Clicks',  icon: <TouchAppIcon /> },
  { key: 'messages',      label: 'Messages',      icon: <ChatBubbleOutlineIcon /> },
  { key: 'showings',      label: 'Showings',      icon: <EventIcon /> },
  { key: 'active_buyers', label: 'Active Buyers', icon: <PeopleAltIcon /> },
];

const formatTime = (ts) => {
  const d = new Date(ts);
  const diffMin = Math.floor((Date.now() - d) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name) =>
  (name || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

const Card = ({ children, sx }) => (
  <Box sx={{
    bgcolor: '#fff', borderRadius: 2.5, border: `1px solid ${LINE}`,
    boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
    ...sx,
  }}>
    {children}
  </Box>
);

// Uniform gold-accented section header — one accent, used consistently.
const SectionHead = ({ icon, title, right }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.75 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15 }}>
      <Box sx={{
        width: 30, height: 30, borderRadius: 1.75, display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: GOLD,
        bgcolor: GOLD_SOFT, '& svg': { fontSize: 17 },
      }}>
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: INK, letterSpacing: '-0.01em' }}>{title}</Typography>
    </Box>
    {right}
  </Box>
);

const BuyerActivity = () => {
  document.title = 'Buyer Activity';
  const navigate = useNavigate();
  const [range, setRange] = useState('30d');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['activity-feed', range],
    queryFn: () => apiService.getActivityFeed({ page: 1, limit: 1000, range }),
    staleTime: 30_000,
    keepPreviousData: true,
  });

  // Seller-only page — Buyer Activity is visible only after the user posts
  // their first property (client spec). Shares the cached ['property-stats']
  // query the sidebar uses, so this resolves instantly for existing sellers.
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => apiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
  });
  const totalProperties = statsData?.data?.totalProperties || 0;

  const result = data?.data || {};
  const feed = result.feed || [];
  const stats = result.stats || {};

  const activeBuyers = useMemo(() => {
    const map = {};
    feed.forEach((f) => {
      const name = f.buyerName || 'A buyer';
      if (!map[name]) map[name] = { name, count: 0, last: f.timestamp };
      map[name].count += 1;
      if (new Date(f.timestamp) > new Date(map[name].last)) map[name].last = f.timestamp;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [feed]);

  const statValues = { ...stats, active_buyers: activeBuyers.length };

  const totalPages = Math.max(1, Math.ceil(feed.length / LIMIT));
  const pagedFeed = useMemo(() => feed.slice((page - 1) * LIMIT, page * LIMIT), [feed, page]);

  const topProperties = useMemo(() => {
    const map = {};
    feed.forEach((f) => {
      if (f.subtype !== 'property_view' || !f.property?._id) return;
      const id = String(f.property._id);
      if (!map[id]) map[id] = { ...f.property, views: 0 };
      map[id].views += 1;
    });
    return Object.values(map).sort((a, b) => b.views - a.views).slice(0, 5);
  }, [feed]);
  const maxViews = topProperties[0]?.views || 1;

  const chartData = useMemo(() => {
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const buckets = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      buckets.push({ key: d.toISOString().slice(0, 10), date: d, count: 0 });
    }
    const idx = {};
    buckets.forEach((b, i) => { idx[b.key] = i; });
    feed.forEach((f) => {
      const k = new Date(f.timestamp).toISOString().slice(0, 10);
      if (idx[k] != null) buckets[idx[k]].count += 1;
    });
    const labels = buckets.map((b, i) =>
      days <= 7
        ? b.date.toLocaleDateString('en-US', { weekday: 'short' })
        : i % Math.ceil(days / 7) === 0
          ? b.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : ''
    );
    return {
      labels,
      datasets: [{
        data: buckets.map((b) => b.count),
        borderColor: GOLD,
        backgroundColor: (ctx) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return 'rgba(196,154,0,0.12)';
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(196,154,0,0.22)');
          g.addColorStop(1, 'rgba(196,154,0,0.01)');
          return g;
        },
        fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 5,
        pointHoverBackgroundColor: GOLD, pointHoverBorderColor: '#fff', pointHoverBorderWidth: 2,
        borderWidth: 2.5,
      }],
    };
  }, [feed, range]);

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { intersect: false, mode: 'index' } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: MUTED, autoSkip: false, maxRotation: 0 }, border: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0, font: { size: 10 }, color: MUTED, maxTicksLimit: 5 }, grid: { color: '#F1F2F4' }, border: { display: false } },
    },
  };

  // Wait for stats before deciding so a real seller never gets bounced on a
  // flash; then redirect non-sellers (no posted property) to the dashboard.
  if (statsLoading) {
    return (
      <Box sx={{ bgcolor: PAGE_BG, minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress sx={{ color: GOLD }} />
      </Box>
    );
  }
  if (totalProperties === 0) {
    return <Navigate to="/user" replace />;
  }

  return (
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100%', width: '100%', maxWidth: '100%', overflowX: 'hidden', px: { xs: 1.5, sm: 3, md: 4 }, py: { xs: 2.5, sm: 3.5 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, gap: 1.5 }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 23, sm: 30 }, color: INK, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
            Buyer Activity
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: INK2, mt: 0.6 }}>
            Real-time engagement intelligence across your portfolio
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={range} exclusive size="small"
          onChange={(_, v) => { if (v) { setRange(v); setPage(1); } }}
          sx={{
            bgcolor: '#fff', borderRadius: 2, p: 0.5, border: `1px solid ${LINE}`,
            '& .MuiToggleButton-root': {
              textTransform: 'none', fontSize: 12.5, fontWeight: 600, px: 1.85, py: 0.5,
              border: 'none', borderRadius: '8px !important', color: INK2,
              '&.Mui-selected': { bgcolor: INK, color: '#fff', '&:hover': { bgcolor: INK } },
            },
          }}
        >
          <ToggleButton value="7d">7 days</ToggleButton>
          <ToggleButton value="30d">30 days</ToggleButton>
          <ToggleButton value="90d">90 days</ToggleButton>
          <ToggleButton value="all">All</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Stat cards — hero number, uppercase tracked label, single graphite icon */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' },
        gap: 1.5, mb: 3,
      }}>
        {STAT_CARDS.map((s) => (
          <Card key={s.key} sx={{
            p: 2.25, minWidth: 0, position: 'relative', overflow: 'hidden',
            transition: 'box-shadow .15s, border-color .15s',
            '&:hover': { borderColor: '#DfE3E8', boxShadow: '0 6px 20px -14px rgba(16,24,40,0.25)' },
          }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: MUTED, letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.label}
              </Typography>
              <Box sx={{ color: '#B9C0CB', flexShrink: 0, ml: 1, '& svg': { fontSize: 18 } }}>
                {s.icon}
              </Box>
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: INK, mt: 1.25, letterSpacing: '-0.02em' }}>
              {statValues[s.key] || 0}
            </Typography>
          </Card>
        ))}
      </Box>

      {/* Two-column — stretch so both sides share the same height */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' }, gap: 2.5, alignItems: 'stretch' }}>
        {/* ---- LEFT: Activity feed (fixed height, internal scroll) ---- */}
        <Card sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box sx={{ px: 3, py: 2, borderBottom: `1px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15 }}>
              <Box sx={{ width: 30, height: 30, borderRadius: 1.75, bgcolor: GOLD_SOFT, color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 17 } }}>
                <TrendingUpIcon />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 15, color: INK, letterSpacing: '-0.01em' }}>Activity Feed</Typography>
            </Box>
            {feed.length > 0 && (
              <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: MUTED }}>{feed.length} events</Typography>
            )}
          </Box>

          {/* Scrollable list */}
          <Box sx={{
            flexGrow: 1, overflowY: 'auto', minHeight: 440,
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-thumb': { bgcolor: '#E4E7EC', borderRadius: 8 },
          }}>
            {isLoading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress size={28} sx={{ color: GOLD }} />
              </Box>
            )}

            {!isLoading && feed.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 10, px: 3 }}>
                <TrendingUpIcon sx={{ fontSize: 48, color: '#E0E0E0', mb: 1 }} />
                <Typography sx={{ fontWeight: 600, fontSize: 16, mb: 0.5, color: INK }}>No activity yet</Typography>
                <Typography sx={{ fontSize: 13, color: INK2, maxWidth: 360, mx: 'auto' }}>
                  When buyers view your properties, open emails, or send messages, their activity will appear here.
                </Typography>
              </Box>
            )}

            {!isLoading && pagedFeed.map((item, idx) => {
              const ev = EVENT[item.subtype] || EVENT.property_view;
              const isGold = ev.tone === 'gold';
              const prop = item.property;
              return (
                <Box
                  key={item._id || idx}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.75,
                    px: { xs: 2, sm: 3 }, py: 1.85,
                    borderBottom: idx < pagedFeed.length - 1 ? `1px solid ${LINE}` : 'none',
                    '&:hover': { bgcolor: '#FBFBFC' }, transition: 'background 0.1s',
                  }}
                >
                  {/* Uniform graphite avatar + monochrome event badge */}
                  <Box sx={{ position: 'relative', flexShrink: 0 }}>
                    <Avatar sx={{ width: 42, height: 42, fontSize: 14, fontWeight: 700, bgcolor: GRAPHITE, color: '#fff' }}>
                      {initials(item.buyerName)}
                    </Avatar>
                    <Box sx={{
                      position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: '50%',
                      bgcolor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.14)',
                    }}>
                      <Box sx={{
                        width: 17, height: 17, borderRadius: '50%',
                        bgcolor: isGold ? GOLD_SOFT : SOFT, color: isGold ? GOLD : INK2,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 11 },
                      }}>
                        {ev.icon}
                      </Box>
                    </Box>
                  </Box>

                  {/* Content */}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13.5, color: INK, lineHeight: 1.4 }}>
                      <Box component="span" sx={{ fontWeight: 700 }}>{item.buyerName}</Box>
                      <Box component="span" sx={{ color: INK2 }}> {item.action}</Box>
                    </Typography>
                    {prop && (
                      <Typography sx={{ fontSize: 12, color: INK2, mt: 0.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {prop.title || prop.address?.streetAddress || 'Property'}
                        {prop.price ? <Box component="span" sx={{ color: GOLD, fontWeight: 700 }}> · ${prop.price.toLocaleString()}</Box> : null}
                      </Typography>
                    )}
                    {item.meta?.preview && (
                      <Typography sx={{ fontSize: 11.5, color: MUTED, mt: 0.3, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{item.meta.preview}"
                      </Typography>
                    )}
                  </Box>

                  {/* Right: time + REAL clickable View button */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.85, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: 10.5, color: MUTED, whiteSpace: 'nowrap' }}>
                      {formatTime(item.timestamp)}
                    </Typography>
                    {prop?._id ? (
                      <Button
                        onClick={() => navigate(`/property/${prop._id}`)}
                        size="small"
                        sx={{
                          minWidth: 0, textTransform: 'none', fontSize: 11.5, fontWeight: 700,
                          color: INK2, bgcolor: '#fff', border: `1px solid ${LINE}`,
                          borderRadius: 1.5, px: 1.4, py: 0.3, lineHeight: 1.6,
                          '&:hover': { bgcolor: GOLD_SOFT, borderColor: GOLD, color: GOLD },
                        }}
                      >
                        View
                      </Button>
                    ) : (
                      <Box sx={{ px: 0.9, height: 19, display: 'flex', alignItems: 'center', borderRadius: 1, bgcolor: isGold ? GOLD_SOFT : SOFT, color: isGold ? GOLD : INK2, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.02em' }}>
                        {ev.label}
                      </Box>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {/* Pagination footer */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5, borderTop: `1px solid ${LINE}`, flexShrink: 0 }}>
              <Pagination
                count={totalPages} page={page} onChange={(_, p) => setPage(p)} size="small"
                sx={{ '& .Mui-selected': { bgcolor: `${GOLD} !important`, color: '#fff' } }}
              />
            </Box>
          )}
        </Card>

        {/* ---- RIGHT: insights ---- */}
        <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Top Properties by Views — relative-views bar */}
          <Card sx={{ p: 2.5 }}>
            <SectionHead icon={<EmojiEventsIcon />} title="Top Properties by Views" />
            {topProperties.length === 0 ? (
              <Typography sx={{ fontSize: 12.5, color: MUTED, py: 1 }}>No property views yet.</Typography>
            ) : (
              topProperties.map((p, i) => (
                <Box
                  key={p._id || i}
                  onClick={() => navigate(`/property/${p._id}`)}
                  sx={{ py: 1.15, cursor: 'pointer', borderBottom: i < topProperties.length - 1 ? `1px solid ${LINE}` : 'none', '&:hover .ttl': { color: GOLD } }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Box sx={{
                      width: 22, height: 22, borderRadius: 1, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 800, bgcolor: i === 0 ? GOLD : SOFT, color: i === 0 ? '#fff' : INK2,
                    }}>{i + 1}</Box>
                    {p.image ? (
                      <Box component="img" src={p.image} alt="" sx={{ width: 40, height: 40, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <HomeIcon sx={{ fontSize: 18, color: '#CBD2DC' }} />
                      </Box>
                    )}
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography className="ttl" sx={{ fontSize: 12.5, fontWeight: 600, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.15s' }}>
                        {p.title || p.address?.streetAddress || 'Property'}
                      </Typography>
                      {p.price && (
                        <Typography sx={{ fontSize: 11, color: GOLD, fontWeight: 700 }}>${p.price.toLocaleString()}</Typography>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: INK2, flexShrink: 0 }}>
                      <VisibilityIcon sx={{ fontSize: 14, color: MUTED }} />
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{p.views}</Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate" value={(p.views / maxViews) * 100}
                    sx={{ mt: 0.85, ml: 4.25, height: 4, borderRadius: 3, bgcolor: '#EEF0F3', '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: GOLD } }}
                  />
                </Box>
              ))
            )}
          </Card>

          {/* Most Active Buyers */}
          <Card sx={{ p: 2.5 }}>
            <SectionHead icon={<PeopleAltIcon />} title="Most Active Buyers" />
            {activeBuyers.length === 0 ? (
              <Typography sx={{ fontSize: 12.5, color: MUTED, py: 1 }}>No buyer activity yet.</Typography>
            ) : (
              activeBuyers.slice(0, 5).map((b, i) => (
                <Box key={b.name + i} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 1.1, borderBottom: i < Math.min(activeBuyers.length, 5) - 1 ? `1px solid ${LINE}` : 'none' }}>
                  <Avatar sx={{ width: 36, height: 36, fontSize: 13, fontWeight: 700, bgcolor: GRAPHITE, color: '#fff' }}>
                    {initials(b.name)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {b.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: MUTED }}>Last active {formatTime(b.last)}</Typography>
                  </Box>
                  <Box sx={{
                    minWidth: 30, height: 24, px: 0.85, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 1.25, fontSize: 11.5, fontWeight: 800,
                    bgcolor: i === 0 ? GOLD_SOFT : SOFT, color: i === 0 ? GOLD : INK2,
                  }}>{b.count}</Box>
                </Box>
              ))
            )}
          </Card>

          {/* Activity Overview */}
          <Card sx={{ p: 2.5 }}>
            <SectionHead icon={<TrendingUpIcon />} title="Activity Overview" />
            {feed.length > 0 ? (
              <Box sx={{ height: 200 }}>
                <Line data={chartData} options={chartOptions} />
              </Box>
            ) : (
              <Typography sx={{ fontSize: 12.5, color: MUTED, py: 1 }}>
                Activity trends will appear here once buyers start engaging.
              </Typography>
            )}
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default BuyerActivity;
