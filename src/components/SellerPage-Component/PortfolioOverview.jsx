import React, { useMemo, useState } from 'react';
import { Box, Typography, Divider, IconButton, Popover } from '@mui/material';
import { Eye, Send, MailOpen, Users, MessageSquare, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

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

const Metric = ({ icon: Icon, value, suffix = '', label, color, soft, last, locked }) => (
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
    <Typography component="div" sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.85rem' }, lineHeight: 1, color: INK }}>
      {locked ? <Lock size={22} strokeWidth={2.2} color={INK_MUTED} aria-label={`${label}: available on VIP`} /> : <>{fmt(value)}{suffix}</>}
    </Typography>
    <Typography sx={{ fontSize: '0.7rem', color: INK_MUTED, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', mt: 0.5 }}>
      {label}
    </Typography>
  </Box>
);

const PortfolioOverview = ({ summary = [] }) => {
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

  // Below VIP the summary rows carry only views.
  const locked = summary.some((s) => s.locked);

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
        mb: 3,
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
          <Metric icon={Send} value={totals.sent} locked={locked} label="Email Sent" color={GOLD_DEEP} soft="rgba(217,180,95,0.16)" />
          <Metric icon={MailOpen} value={totals.opens} locked={locked} label="Email Opens" color="#2E9E5B" soft="rgba(46,158,91,0.12)" />
          <Metric icon={Users} value={totals.matched} locked={locked} label="Buyers Matched" color="#7E57C2" soft="rgba(126,87,194,0.12)" />
          <Metric icon={MessageSquare} value={totals.messages} locked={locked} label="Messages" color="#E0852E" soft="rgba(224,133,46,0.12)" last />
        </Box>

      </Box>

      {locked && (
        <Typography sx={{ mt: 1.5, fontSize: '0.82rem', color: INK_BODY, textAlign: 'center' }}>
          Email, matching and message analytics are included in VIP.{' '}
          <Box component={Link} to="/user/subscription" sx={{ color: GOLD_DEEP, fontWeight: 700 }}>See plans</Box>
        </Typography>
      )}
    </Box>

    </>
  );
};

export default PortfolioOverview;
