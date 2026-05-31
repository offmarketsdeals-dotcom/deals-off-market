import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Avatar, Chip, ToggleButtonGroup, ToggleButton,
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
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Title, Tooltip, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend);

const GOLD = '#C49A00';
const PAGE_BG = '#F5F6F8';
const LIMIT = 8;

// Per-event visual identity. The small badge sits on the buyer avatar so the
// row reads "who + what", not a wall of identical eye icons.
const EVENT = {
  property_view:       { icon: <VisibilityIcon />,        color: '#2563EB', bg: '#E7EEFE', label: 'View' },
  photo_click:         { icon: <CameraAltIcon />,         color: '#7C3AED', bg: '#F1E8FF', label: 'Photos' },
  offer_button_click:  { icon: <TouchAppIcon />,          color: '#059669', bg: '#D6F5E6', label: 'Offer' },
  showing_request:     { icon: <EventIcon />,             color: '#EA580C', bg: '#FFEAD6', label: 'Showing' },
  email_open:          { icon: <EmailIcon />,             color: '#D97706', bg: '#FEF1CF', label: 'Email Open' },
  email_click:         { icon: <EmailIcon />,             color: '#059669', bg: '#D6F5E6', label: 'Email Click' },
  message:             { icon: <ChatBubbleOutlineIcon />, color: '#0891B2', bg: '#D4F4FA', label: 'Message' },
};

const STAT_CARDS = [
  { key: 'views',         label: 'Total Views',   color: '#2563EB', bg: '#E7EEFE', icon: <VisibilityIcon /> },
  { key: 'emails_opened', label: 'Emails Opened', color: '#D97706', bg: '#FEF1CF', icon: <EmailIcon /> },
  { key: 'offers',        label: 'Offer Clicks',  color: '#059669', bg: '#D6F5E6', icon: <TouchAppIcon /> },
  { key: 'messages',      label: 'Messages',      color: '#0891B2', bg: '#D4F4FA', icon: <ChatBubbleOutlineIcon /> },
  { key: 'showings',      label: 'Showings',      color: '#EA580C', bg: '#FFEAD6', icon: <EventIcon /> },
  { key: 'active_buyers', label: 'Active Buyers', color: '#7C3AED', bg: '#F1E8FF', icon: <PeopleAltIcon /> },
];

const AVATAR_TONES = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
const toneFor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % AVATAR_TONES.length;
  return AVATAR_TONES[h];
};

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
    bgcolor: '#fff', borderRadius: 3, border: '1px solid #ECEEF2',
    boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 12px 28px -20px rgba(16,24,40,0.18)',
    ...sx,
  }}>
    {children}
  </Box>
);

const SectionHead = ({ icon, title, accent, right }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.75 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{
        width: 28, height: 28, borderRadius: 1.5, display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: accent,
        bgcolor: `${accent}1A`, '& svg': { fontSize: 17 },
      }}>
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: '#111827' }}>{title}</Typography>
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
        borderColor: '#6366F1',
        backgroundColor: (ctx) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return 'rgba(99,102,241,0.15)';
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(99,102,241,0.30)');
          g.addColorStop(1, 'rgba(99,102,241,0.01)');
          return g;
        },
        fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 5,
        pointHoverBackgroundColor: '#6366F1', pointHoverBorderColor: '#fff', pointHoverBorderWidth: 2,
        borderWidth: 2.5,
      }],
    };
  }, [feed, range]);

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { intersect: false, mode: 'index' } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#98A2B3', autoSkip: false, maxRotation: 0 }, border: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0, font: { size: 10 }, color: '#98A2B3', maxTicksLimit: 5 }, grid: { color: '#F1F2F4' }, border: { display: false } },
    },
  };

  return (
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100%', width: '100%', maxWidth: '100%', overflowX: 'hidden', px: { xs: 1.5, sm: 2.5, md: 3 }, py: { xs: 2, sm: 2.5 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, gap: 1.5 }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 21, sm: 27 }, color: '#0F172A', letterSpacing: '-0.02em' }}>
            Buyer Activity
          </Typography>
          <Typography sx={{ fontSize: 13, color: '#667085' }}>
            Real-time engagement across all your properties
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={range} exclusive size="small"
          onChange={(_, v) => { if (v) { setRange(v); setPage(1); } }}
          sx={{
            bgcolor: '#fff', borderRadius: 2, p: 0.5, border: '1px solid #ECEEF2',
            '& .MuiToggleButton-root': {
              textTransform: 'none', fontSize: 12.5, fontWeight: 600, px: 1.75, py: 0.5,
              border: 'none', borderRadius: '8px !important', color: '#667085',
              '&.Mui-selected': { bgcolor: '#111827', color: '#fff', '&:hover': { bgcolor: '#111827' } },
            },
          }}
        >
          <ToggleButton value="7d">7 days</ToggleButton>
          <ToggleButton value="30d">30 days</ToggleButton>
          <ToggleButton value="90d">90 days</ToggleButton>
          <ToggleButton value="all">All</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Stat cards — horizontal: text left, soft icon right */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' },
        gap: 1.75, mb: 2.5,
      }}>
        {STAT_CARDS.map((s) => (
          <Card key={s.key} sx={{ p: 2, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 26, lineHeight: 1, color: '#0F172A' }}>
                {statValues[s.key] || 0}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.6, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.label}
              </Typography>
            </Box>
            <Box sx={{
              width: 42, height: 42, borderRadius: 2, bgcolor: s.bg, color: s.color, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 22 },
            }}>
              {s.icon}
            </Box>
          </Card>
        ))}
      </Box>

      {/* Two-column — stretch so both sides share the same height */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' }, gap: 2, alignItems: 'stretch' }}>
        {/* ---- LEFT: Activity feed (fixed height, internal scroll) ---- */}
        <Card sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid #F1F2F4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: '#EEF0FF', color: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 17 } }}>
                <TrendingUpIcon />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>Activity Feed</Typography>
            </Box>
            {feed.length > 0 && (
              <Chip label={`${feed.length} events`} size="small" sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: '#F2F4F7', color: '#667085' }} />
            )}
          </Box>

          {/* Scrollable list */}
          <Box sx={{
            flexGrow: 1, overflowY: 'auto', minHeight: 420,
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
                <Typography sx={{ fontWeight: 600, fontSize: 16, mb: 0.5 }}>No activity yet</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', maxWidth: 360, mx: 'auto' }}>
                  When buyers view your properties, open emails, or send messages, their activity will appear here.
                </Typography>
              </Box>
            )}

            {!isLoading && pagedFeed.map((item, idx) => {
              const ev = EVENT[item.subtype] || EVENT.property_view;
              const prop = item.property;
              return (
                <Box
                  key={item._id || idx}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    px: { xs: 1.75, sm: 2.5 }, py: 1.6,
                    borderBottom: idx < pagedFeed.length - 1 ? '1px solid #F4F5F7' : 'none',
                    '&:hover': { bgcolor: '#FAFBFC' }, transition: 'background 0.1s',
                  }}
                >
                  {/* Buyer avatar + event badge (kills the repeated-eye look) */}
                  <Box sx={{ position: 'relative', flexShrink: 0 }}>
                    <Avatar sx={{ width: 42, height: 42, fontSize: 14, fontWeight: 700, bgcolor: toneFor(item.buyerName) }}>
                      {initials(item.buyerName)}
                    </Avatar>
                    <Box sx={{
                      position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: '50%',
                      bgcolor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                    }}>
                      <Box sx={{ width: 17, height: 17, borderRadius: '50%', bgcolor: ev.bg, color: ev.color, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 11 } }}>
                        {ev.icon}
                      </Box>
                    </Box>
                  </Box>

                  {/* Content */}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13.5, color: '#101828', lineHeight: 1.35 }}>
                      <Box component="span" sx={{ fontWeight: 700 }}>{item.buyerName}</Box>
                      <Box component="span" sx={{ color: '#667085' }}> {item.action}</Box>
                    </Typography>
                    {prop && (
                      <Typography sx={{ fontSize: 12, color: '#475467', mt: 0.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {prop.title || prop.address?.streetAddress || 'Property'}
                        {prop.price ? <Box component="span" sx={{ color: GOLD, fontWeight: 700 }}> · ${prop.price.toLocaleString()}</Box> : null}
                      </Typography>
                    )}
                    {item.meta?.preview && (
                      <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.3, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{item.meta.preview}"
                      </Typography>
                    )}
                  </Box>

                  {/* Right: time + REAL clickable View button */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.75, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: 10.5, color: '#98A2B3', whiteSpace: 'nowrap' }}>
                      {formatTime(item.timestamp)}
                    </Typography>
                    {prop?._id ? (
                      <Button
                        onClick={() => navigate(`/property/${prop._id}`)}
                        size="small"
                        sx={{
                          minWidth: 0, textTransform: 'none', fontSize: 11.5, fontWeight: 700,
                          color: '#344054', bgcolor: '#fff', border: '1px solid #D0D5DD',
                          borderRadius: 1.5, px: 1.25, py: 0.25, lineHeight: 1.6,
                          '&:hover': { bgcolor: '#FFFBEC', borderColor: GOLD, color: GOLD },
                        }}
                      >
                        View
                      </Button>
                    ) : (
                      <Chip label={ev.label} size="small" sx={{ height: 19, fontSize: '0.6rem', fontWeight: 700, bgcolor: ev.bg, color: ev.color, '& .MuiChip-label': { px: 0.6 } }} />
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {/* Pagination footer */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5, borderTop: '1px solid #F1F2F4', flexShrink: 0 }}>
              <Pagination
                count={totalPages} page={page} onChange={(_, p) => setPage(p)} size="small"
                sx={{ '& .Mui-selected': { bgcolor: `${GOLD} !important`, color: '#fff' } }}
              />
            </Box>
          )}
        </Card>

        {/* ---- RIGHT: insights ---- */}
        <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Top Properties by Views — with relative-views bar */}
          <Card sx={{ p: 2.25 }}>
            <SectionHead icon={<EmojiEventsIcon />} title="Top Properties by Views" accent="#2563EB" />
            {topProperties.length === 0 ? (
              <Typography sx={{ fontSize: 12.5, color: '#98A2B3', py: 1 }}>No property views yet.</Typography>
            ) : (
              topProperties.map((p, i) => (
                <Box
                  key={p._id || i}
                  onClick={() => navigate(`/property/${p._id}`)}
                  sx={{ py: 1, cursor: 'pointer', borderBottom: i < topProperties.length - 1 ? '1px solid #F4F5F7' : 'none', '&:hover .ttl': { color: GOLD } }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Box sx={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 800, bgcolor: i === 0 ? '#FEF3C7' : '#F2F4F7', color: i === 0 ? '#B45309' : '#667085',
                    }}>{i + 1}</Box>
                    {p.image ? (
                      <Box component="img" src={p.image} alt="" sx={{ width: 40, height: 40, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: '#F0F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <HomeIcon sx={{ fontSize: 18, color: '#CCC' }} />
                      </Box>
                    )}
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography className="ttl" sx={{ fontSize: 12.5, fontWeight: 600, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.15s' }}>
                        {p.title || p.address?.streetAddress || 'Property'}
                      </Typography>
                      {p.price && (
                        <Typography sx={{ fontSize: 11, color: GOLD, fontWeight: 700 }}>${p.price.toLocaleString()}</Typography>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: '#2563EB', flexShrink: 0 }}>
                      <VisibilityIcon sx={{ fontSize: 14 }} />
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{p.views}</Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate" value={(p.views / maxViews) * 100}
                    sx={{ mt: 0.75, ml: 4.25, height: 5, borderRadius: 3, bgcolor: '#EEF2F6', '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: '#2563EB' } }}
                  />
                </Box>
              ))
            )}
          </Card>

          {/* Most Active Buyers */}
          <Card sx={{ p: 2.25 }}>
            <SectionHead icon={<PeopleAltIcon />} title="Most Active Buyers" accent="#7C3AED" />
            {activeBuyers.length === 0 ? (
              <Typography sx={{ fontSize: 12.5, color: '#98A2B3', py: 1 }}>No buyer activity yet.</Typography>
            ) : (
              activeBuyers.slice(0, 5).map((b, i) => (
                <Box key={b.name + i} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 1, borderBottom: i < Math.min(activeBuyers.length, 5) - 1 ? '1px solid #F4F5F7' : 'none' }}>
                  <Avatar sx={{ width: 36, height: 36, fontSize: 13, fontWeight: 700, bgcolor: toneFor(b.name) }}>
                    {initials(b.name)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {b.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: '#98A2B3' }}>Last active {formatTime(b.last)}</Typography>
                  </Box>
                  <Chip label={`${b.count}`} size="small" sx={{ height: 22, minWidth: 28, fontSize: 11.5, fontWeight: 800, bgcolor: '#F1E8FF', color: '#6D28D9' }} />
                </Box>
              ))
            )}
          </Card>

          {/* Activity Overview */}
          <Card sx={{ p: 2.25 }}>
            <SectionHead icon={<TrendingUpIcon />} title="Activity Overview" accent="#6366F1" />
            {feed.length > 0 ? (
              <Box sx={{ height: 200 }}>
                <Line data={chartData} options={chartOptions} />
              </Box>
            ) : (
              <Typography sx={{ fontSize: 12.5, color: '#98A2B3', py: 1 }}>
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
