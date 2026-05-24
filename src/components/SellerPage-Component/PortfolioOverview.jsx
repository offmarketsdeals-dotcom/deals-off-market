import React, { useMemo, useState } from 'react';
import { Box, Typography, Divider, IconButton, Popover } from '@mui/material';
import { Eye, Send, MailOpen, Users, MessageSquare, Flame, TrendingUp, MapPin, Wand2, HelpCircle } from 'lucide-react';
import { SemiGauge } from './InterestGauge';

// Seller-focused explanation for the Portfolio Interest Score (client
// direction 2026-05-24). The dots mirror Traffic Sources styling — colored
// per-factor so the panel reads like investor intelligence analytics.
const SCORE_FACTORS = [
  { label: 'Property views',                       color: '#2F6FB3' },
  { label: 'Email opens',                          color: '#2E9E5B' },
  { label: 'Buyer matches',                        color: '#7E57C2' },
  { label: 'Returning buyer activity',             color: '#E0A12E' },
  { label: 'Buyer actions and engagement trends',  color: '#D8593E' },
];

const INK = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_DEEP = '#7B5A1F';
const GOLD_BASE = '#B68A37';

const fmt = (n) => (n ?? 0).toLocaleString('en-US');

// Tone palette for the 4 portfolio insight cards — soft gradient + bold icon.
const INSIGHT_TONES = {
  red:    { bg: 'linear-gradient(135deg, #FFE2D8 0%, #FFC7B0 100%)', fg: '#9B2A14', icon: '#D8593E', soft: 'rgba(216,89,62,0.18)' },
  green:  { bg: 'linear-gradient(135deg, #D6F0DB 0%, #A6DBB1 100%)', fg: '#1F5A30', icon: '#2E9E5B', soft: 'rgba(46,158,91,0.18)' },
  blue:   { bg: 'linear-gradient(135deg, #D9EAFB 0%, #A4C5E8 100%)', fg: '#1B4A78', icon: '#2F6FB3', soft: 'rgba(47,111,179,0.18)' },
  purple: { bg: 'linear-gradient(135deg, #ECDDFB 0%, #C8AEE6 100%)', fg: '#4A2A75', icon: '#7E57C2', soft: 'rgba(126,87,194,0.18)' },
};

// Auto-derive 4 portfolio-level insights from per-property summary + the
// property list itself. Stays defensive — falls back to encouraging text
// when there isn't enough data yet so the row never looks "dead".
const computePortfolioInsights = (summary, properties) => {
  const titleById = {};
  const cityCount = {};
  (properties || []).forEach((p) => {
    titleById[String(p._id)] = p.title || p.location?.address?.streetAddress || 'a property';
    const c = p.location?.address?.city;
    const s = p.location?.address?.state;
    if (c) {
      const key = s ? `${c}, ${s}` : c;
      cityCount[key] = (cityCount[key] || 0) + 1;
    }
  });

  const totalActivity = (summary || []).reduce((a, s) => a + (s.views || 0) + (s.opens || 0) + (s.clicks || 0) + (s.messages || 0), 0);
  const totalViews    = (summary || []).reduce((a, s) => a + (s.views    || 0), 0);
  const totalSent     = (summary || []).reduce((a, s) => a + (s.emailsSent || 0), 0);
  const totalOpens    = (summary || []).reduce((a, s) => a + (s.opens    || 0), 0);
  const totalClicks   = (summary || []).reduce((a, s) => a + (s.clicks   || 0), 0);
  const totalMatched  = (summary || []).reduce((a, s) => a + (s.buyersMatched || 0), 0);

  // 1) High Activity card — encouraging count of buyer events
  const highActivity = totalActivity > 0
    ? { tone: 'red', icon: Flame, title: 'High Activity!', text: `${fmt(totalActivity)} buyer event${totalActivity === 1 ? '' : 's'} across your portfolio` }
    : { tone: 'red', icon: Flame, title: 'Just Listed', text: 'Buyer activity will heat up soon — share your link to accelerate' };

  // 2) Top Performing — property with highest interestScore
  const top = (summary || []).reduce((best, s) => (s.interestScore || 0) > (best?.interestScore || 0) ? s : best, null);
  const topTitle = top && titleById[String(top.propertyId)] ? titleById[String(top.propertyId)] : null;
  const topPerforming = topTitle
    ? { tone: 'green', icon: TrendingUp, title: 'Top Performing', text: `${topTitle} is your highest-engagement listing right now` }
    : { tone: 'green', icon: TrendingUp, title: 'Top Performing', text: 'Your best-performing listing will be highlighted here' };

  // 3) Hot Market — most common city across your listings
  const topCity = Object.entries(cityCount).sort((a, b) => b[1] - a[1])[0];
  const hotMarket = topCity
    ? { tone: 'blue', icon: MapPin, title: 'Hot Market', text: `${topCity[0]} — ${topCity[1]} of your listing${topCity[1] === 1 ? '' : 's'} target this market` }
    : { tone: 'blue', icon: MapPin, title: 'Hot Market', text: 'Add a listing to see your top market emerge' };

  // 4) AI Suggestion — heuristic recommendation based on imbalance
  let aiText = 'Keep posting deals to grow your buyer reach and exposure';
  if (totalViews > 50 && totalSent === 0) aiText = 'You have views but no email blasts — send to matched buyers to convert traffic';
  else if (totalSent > 0 && totalOpens > 0 && totalClicks === 0) aiText = 'Buyers open your emails but don\'t click through — try a sharper headline or stronger photos';
  else if (totalSent > 0 && totalOpens === 0) aiText = 'Emails aren\'t being opened — refine the subject line for better appeal';
  else if (totalMatched === 0 && (properties || []).length > 0) aiText = 'No matched buyers yet — encourage buyers to fill their Buy Box via your shareable link';
  else if (totalViews > 0 && totalClicks > 0 && totalClicks / Math.max(totalViews, 1) < 0.05) aiText = 'Views are strong but conversion is low — consider lowering price or refreshing photos';

  return [highActivity, topPerforming, hotMarket, { tone: 'purple', icon: Wand2, title: 'AI Suggestion', text: aiText }];
};

const Metric = ({ icon: Icon, value, suffix = '', label, color, soft, last }) => (
  <Box
    sx={{
      flex: '1 1 0',
      minWidth: { xs: '40%', sm: 0 },
      px: { xs: 1, md: 2 },
      py: { xs: 1.25, md: 0.5 },
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      borderRight: { sm: last ? 'none' : '1px solid rgba(0,0,0,0.06)' },
    }}
  >
    <Box sx={{ width: 38, height: 38, mb: 0.9, borderRadius: '11px', display: 'grid', placeItems: 'center', bgcolor: soft, color }}>
      <Icon size={18} strokeWidth={2.1} />
    </Box>
    <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.85rem' }, lineHeight: 1, color: INK }}>
      {fmt(value)}{suffix}
    </Typography>
    <Typography sx={{ fontSize: '0.7rem', color: INK_MUTED, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', mt: 0.5 }}>
      {label}
    </Typography>
  </Box>
);

const PortfolioOverview = ({ summary = [], properties = [] }) => {
  const totals = useMemo(() => {
    let views = 0, sent = 0, opens = 0, matched = 0, messages = 0, scoreSum = 0;
    summary.forEach((s) => {
      views += s.views || 0;
      sent += s.emailsSent || 0;
      opens += s.opens || 0;
      matched += s.buyersMatched || 0;
      messages += s.messages || 0;
      scoreSum += s.interestScore || 0;
    });
    const avgScore = summary.length ? Math.round(scoreSum / summary.length) : 0;
    return { views, sent, opens, matched, messages, avgScore };
  }, [summary]);

  const insights = useMemo(() => computePortfolioInsights(summary, properties), [summary, properties]);

  const level = totals.avgScore >= 67 ? 'High' : totals.avgScore >= 34 ? 'Medium' : 'Low';

  // Explain popover — stable click-to-open / click-outside-to-close so the
  // explanation stays available at any time (client direction: must not
  // disappear after the first open).
  const [explainAnchor, setExplainAnchor] = useState(null);
  const explainOpen = Boolean(explainAnchor);

  return (
    <>
    <Box
      sx={{
        bgcolor: '#fff',
        borderRadius: '18px',
        border: '1px solid rgba(0,0,0,0.07)',
        boxShadow: '0 2px 4px rgba(20,18,10,0.04), 0 16px 36px -26px rgba(123,90,31,0.3)',
        p: { xs: 2, md: 2.5 },
        mb: { xs: 2, md: 2.5 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Box sx={{ width: 6, height: 18, borderRadius: '4px', background: 'linear-gradient(#EFD58A, #B68A37)' }} />
        <Typography sx={{ color: GOLD_DEEP, fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Portfolio Performance
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
        {/* metrics */}
        <Box sx={{ display: 'flex', flexWrap: { xs: 'wrap', sm: 'nowrap' }, alignItems: 'stretch', flex: 1, width: '100%' }}>
          <Metric icon={Eye} value={totals.views} label="Total Views" color="#2F6FB3" soft="rgba(47,111,179,0.1)" />
          <Metric icon={Send} value={totals.sent} label="Email Sent" color={GOLD_DEEP} soft="rgba(217,180,95,0.16)" />
          <Metric icon={MailOpen} value={totals.opens} label="Email Opens" color="#2E9E5B" soft="rgba(46,158,91,0.12)" />
          <Metric icon={Users} value={totals.matched} label="Buyers Matched" color="#7E57C2" soft="rgba(126,87,194,0.12)" />
          <Metric icon={MessageSquare} value={totals.messages} label="Messages" color="#E0852E" soft="rgba(224,133,46,0.12)" last />
        </Box>

        {/* portfolio interest score — gauge shows score / 100 + engagement tier inline */}
        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' }, borderColor: 'rgba(0,0,0,0.06)', mx: 1 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', px: { xs: 1, md: 2 }, py: 1, width: { xs: '100%', md: 'auto' }, minWidth: { md: 150 } }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, mb: 0.5 }}>
            <Typography sx={{ fontSize: '0.66rem', color: INK_MUTED, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Portfolio Interest Score
            </Typography>
            <IconButton
              size="small"
              aria-label="Explain Portfolio Interest Score"
              onClick={(e) => setExplainAnchor(explainAnchor ? null : e.currentTarget)}
              sx={{
                p: 0.3,
                color: explainOpen ? GOLD_DEEP : INK_MUTED,
                bgcolor: explainOpen ? 'rgba(182,138,55,0.12)' : 'transparent',
                transition: 'background 0.18s ease, color 0.18s ease',
                '&:hover': { bgcolor: 'rgba(182,138,55,0.15)', color: GOLD_DEEP },
              }}
            >
              <HelpCircle size={14} strokeWidth={2.3} />
            </IconButton>
          </Box>
          <SemiGauge score={totals.avgScore} level={level} size={132} stroke={11} />
        </Box>
      </Box>

      {/* Explain popover — opens on the ? icon, closes on outside click.
          Lives at the Portfolio Performance card level so it can anchor
          to the icon while floating above the row. */}
      <Popover
        open={explainOpen}
        anchorEl={explainAnchor}
        onClose={() => setExplainAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              p: 2.25,
              maxWidth: 340,
              borderRadius: '14px',
              border: '1px solid rgba(182,138,55,0.25)',
              boxShadow: '0 16px 40px -16px rgba(20,18,10,0.32), 0 4px 10px -6px rgba(20,18,10,0.18)',
            },
          },
        }}
      >
        <Typography sx={{ fontSize: '0.92rem', fontWeight: 800, color: INK, mb: 0.6 }}>
          Portfolio Interest Score
        </Typography>
        <Typography sx={{ fontSize: '0.78rem', color: INK_BODY, lineHeight: 1.55, mb: 1.25 }}>
          Measures how strongly buyers are engaging with your active listings.
        </Typography>
        <Typography sx={{ fontSize: '0.66rem', color: GOLD_DEEP, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.85 }}>
          Calculated using
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.55, mb: 1.4 }}>
          {SCORE_FACTORS.map((f) => (
            <Box key={f.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: f.color, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '0.78rem', color: INK_BODY, fontWeight: 600 }}>{f.label}</Typography>
            </Box>
          ))}
        </Box>
        <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, lineHeight: 1.55, fontStyle: 'italic' }}>
          Higher scores indicate stronger buyer demand and greater exposure across your portfolio.
        </Typography>
      </Popover>
    </Box>

    {/* ===== 4 INTELLIGENT INSIGHT CARDS — separate section under the
         Portfolio Performance card so they read as their own row. Auto-
         derived from summary + properties (drives daily-check habit). */}
    <Box sx={{
      mb: 3, display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
      gap: 1.5,
    }}>
      {insights.map((it, i) => {
        const t = INSIGHT_TONES[it.tone] || INSIGHT_TONES.purple;
        const Ic = it.icon;
        return (
          <Box key={i} sx={{
            position: 'relative', p: 1.75, borderRadius: '14px',
            background: t.bg, border: `1px solid ${t.soft}`,
            boxShadow: '0 4px 12px -8px rgba(20,18,10,0.12), inset 0 1px 0 rgba(255,255,255,0.45)',
            transition: 'transform 0.22s ease, box-shadow 0.22s ease',
            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 22px -10px rgba(20,18,10,0.2), inset 0 1px 0 rgba(255,255,255,0.55)' },
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, mb: 0.7 }}>
              <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.7)', color: t.icon, flexShrink: 0 }}>
                <Ic size={15} strokeWidth={2.4} />
              </Box>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 800, color: t.fg, letterSpacing: '0.01em' }}>{it.title}</Typography>
            </Box>
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: t.fg, lineHeight: 1.45 }}>{it.text}</Typography>
          </Box>
        );
      })}
    </Box>
    </>
  );
};

export default PortfolioOverview;
