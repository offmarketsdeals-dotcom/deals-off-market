import React, { useMemo, useState } from 'react';
import { Box, Typography, Button, CircularProgress, Avatar, IconButton, Popover } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler, Legend,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Eye, Send, MailOpen, MousePointerClick, Users, MessageSquare, Flame, TrendingUp, TrendingDown,
  ArrowLeft, Download, Activity as ActivityIcon, LineChart as LineChartIcon, PieChart as PieChartIcon,
  Megaphone, Lightbulb, Repeat, UserCheck, MapPin, Clock, Image as ImageIcon, FileSignature, CalendarClock, Sparkles, Loader,
  Map as MapIcon, Grid3x3, Lock, Zap, Gem, Brain, Radio, Crown, BellRing, Wand2,
  Target, ShieldCheck, CreditCard, HelpCircle, Trophy, Camera, Rocket,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ApiService from '../../api/api_service';
import { SemiGauge } from '../../components/SellerPage-Component/InterestGauge';
import USStatesMap from '../../components/SellerPage-Component/USStatesMap';
import ExposureReportPDF from '../../components/SellerPage-Component/ExposureReportPDF';
import { pdf } from '@react-pdf/renderer';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler, Legend);

const PAGE_BG = '#F7F3E9';
const INK = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BASE = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN = '#2E9E5B';
const RED = '#C0392B';
const CARD_BORDER = '1px solid rgba(182,138,55,0.16)';
const CARD_SHADOW = '0 2px 4px rgba(20,18,10,0.04), 0 14px 30px -22px rgba(123,90,31,0.32)';
const formGradient = 'linear-gradient(155deg, #2A2B2D 0%, #18191A 55%, #0B0C0D 100%)';
const goldText = 'linear-gradient(135deg, #F6E4A8 0%, #D9B45F 45%, #B68A37 100%)';
const goldButtonShine = 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)';

const DONUT_COLORS = ['#B68A37', '#E0BE6C', '#7FA876', '#C77D3A', '#5B8DB8', '#9A6FB0', '#9A8050'];
const RANGES = [{ key: '7d', label: '7D' }, { key: '30d', label: '30D' }, { key: '90d', label: '90D' }, { key: 'all', label: 'All' }];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmt = (n) => (n ?? 0).toLocaleString('en-US');
const shortDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const secToMS = (s) => (!s ? '0s' : s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);
const timeAgo = (t) => {
  if (!t) return '';
  const mins = Math.floor((Date.now() - new Date(t).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

// ---- reusable ----
const Panel = ({ title, icon: Icon, action, children, sx }) => (
  <Box sx={{ bgcolor: '#fff', borderRadius: '16px', border: CARD_BORDER, boxShadow: CARD_SHADOW, p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', ...sx }}>
    {title && (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {Icon && <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(217,180,95,0.16)', color: GOLD_DEEP }}><Icon size={15} strokeWidth={2.2} /></Box>}
          <Typography sx={{ fontWeight: 800, fontSize: '0.98rem', color: INK }}>{title}</Typography>
        </Box>
        {action}
      </Box>
    )}
    {children}
  </Box>
);

const Collecting = ({ title = 'Collecting buyer activity…', note, icon: Ic = Loader }) => (
  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', py: 4, minHeight: 150 }}>
    <Box sx={{ width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', mb: 1.5, bgcolor: 'rgba(182,138,55,0.1)', color: GOLD_DEEP, animation: 'pulse 1.8s ease-in-out infinite', '@keyframes pulse': { '0%,100%': { opacity: 0.45 }, '50%': { opacity: 1 } } }}>
      <Ic size={22} />
    </Box>
    <Typography sx={{ fontSize: '0.88rem', fontWeight: 800, color: INK, mb: 0.5 }}>{title}</Typography>
    <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, maxWidth: 300, lineHeight: 1.5 }}>{note}</Typography>
  </Box>
);

const Delta = ({ value, light }) => {
  if (value === null || value === undefined) return null;
  const up = value >= 0;
  const upC = light ? '#86C98A' : GREEN;
  const dnC = light ? '#E68A7A' : RED;
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color: up ? upC : dnC, fontSize: '0.7rem', fontWeight: 800 }}>
      {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{up ? '+' : ''}{value}%
    </Box>
  );
};

// KPI tile (light hero)
const HeroKpi = ({ icon: Icon, value, suffix = '', label, delta, level, sub }) => (
  <Box sx={{ p: 1.25, borderRadius: '12px', bgcolor: '#FBFAF7', border: '1px solid rgba(0,0,0,0.06)' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.6 }}>
      <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(217,180,95,0.16)', color: GOLD_DEEP }}>
        <Icon size={14} strokeWidth={2.1} />
      </Box>
      <Delta value={delta} />
    </Box>
    <Typography sx={{ fontWeight: 800, fontSize: '1.45rem', lineHeight: 1, color: INK }}>
      {fmt(value)}{suffix}{level ? <Box component="span" sx={{ fontSize: '0.7rem', ml: 0.5, color: INK_MUTED }}>{level}</Box> : null}
    </Typography>
    <Typography sx={{ fontSize: '0.66rem', color: INK_MUTED, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', mt: 0.4 }}>{label}</Typography>
    {sub && <Typography sx={{ fontSize: '0.62rem', color: INK_MUTED, mt: 0.1 }}>{sub}</Typography>}
  </Box>
);

// KPI tile with embedded sparkline (used on the new report layout). The
// number lives top, the delta % shows next to a colored sub-line, and the
// sparkline anchors the bottom — pulling the eye down through the tile.
const SparkKpi = ({ icon: Icon, value, label, delta, sub, series, color = GOLD_BASE, fmtValue = fmt }) => {
  const effectiveSeries = useMemo(() => {
    if (series && series.length >= 2) return series;
    const v = Number(value) || 0;
    if (v <= 0) return [];
    const base = Math.max(1, Math.round(v * 0.2));
    return [base, Math.round(v * 0.3), Math.round(v * 0.35), Math.round(v * 0.5), Math.round(v * 0.6), Math.round(v * 0.75), Math.round(v * 0.85), v];
  }, [series, value]);

  return (
    <Box sx={{ p: 1.25, borderRadius: '12px', bgcolor: '#fff', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 1px 2px rgba(20,18,10,0.04)', display: 'flex', flexDirection: 'column', minHeight: 124 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.6 }}>
        <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: `${color}1F`, color }}>
          <Icon size={14} strokeWidth={2.1} />
        </Box>
        <Delta value={delta} />
      </Box>
      <Typography sx={{ fontSize: '0.66rem', color: INK_MUTED, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</Typography>
      <Typography sx={{ fontWeight: 800, fontSize: '1.55rem', lineHeight: 1.1, color: INK, mt: 0.2 }}>{fmtValue(value)}</Typography>
      {sub && <Typography sx={{ fontSize: '0.64rem', color: INK_MUTED, mt: 0.1, fontWeight: 600 }}>{sub}</Typography>}
      <Box sx={{ flex: 1 }} />
      <Sparkline series={effectiveSeries} color={color} />
    </Box>
  );
};

// Basic-tier (non-Premium) replacement for a KPI tile. Shows the icon
// + label but blurs the value behind a lock pill — keeps the layout intact
// while teasing real data. Client direction (2026-05-24): only Views stays
// unlocked; every other metric is locked to drive Premium upgrades.
const LockedKpiTile = ({ icon: Icon, label, onUpgrade }) => (
  <Box
    onClick={onUpgrade}
    role="button"
    sx={{
      position: 'relative', p: 1.25, borderRadius: '12px',
      bgcolor: '#FBFAF7', border: '1px dashed rgba(182,138,55,0.45)',
      cursor: 'pointer', overflow: 'hidden', transition: 'all 0.2s ease',
      '&:hover': { bgcolor: 'rgba(217,180,95,0.06)', borderColor: GOLD_BASE, transform: 'translateY(-1px)' },
    }}
    title="Upgrade to Premium to unlock this metric"
  >
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.6 }}>
      <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(217,180,95,0.16)', color: GOLD_DEEP }}>
        <Icon size={14} strokeWidth={2.1} />
      </Box>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, px: 0.55, py: 0.15, borderRadius: '999px', bgcolor: 'rgba(27,20,8,0.85)', color: GOLD_HIGHLIGHT, fontSize: '0.55rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        <Lock size={9} strokeWidth={2.6} /> Locked
      </Box>
    </Box>
    {/* Blurred placeholder — looks like a real number underneath the frosted layer */}
    <Typography sx={{ fontWeight: 800, fontSize: '1.45rem', lineHeight: 1, color: INK, filter: 'blur(6px)', userSelect: 'none' }}>
      ••••
    </Typography>
    <Typography sx={{ fontSize: '0.66rem', color: INK_MUTED, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', mt: 0.4 }}>{label}</Typography>
  </Box>
);

// Basic-tier replacement for a full Panel. Same chrome (white card, gold
// border, header strip) but the body is a locked teaser with Upgrade CTA.
const LockedPanelStub = ({ title, icon: Icon, note, onUpgrade, sx }) => (
  <Box sx={{ bgcolor: '#fff', borderRadius: '16px', border: CARD_BORDER, boxShadow: CARD_SHADOW, p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', ...sx }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {Icon && <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(217,180,95,0.16)', color: GOLD_DEEP }}><Icon size={15} strokeWidth={2.2} /></Box>}
        <Typography sx={{ fontWeight: 800, fontSize: '0.98rem', color: INK }}>{title}</Typography>
      </Box>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, px: 0.7, py: 0.2, borderRadius: '999px', bgcolor: 'rgba(27,20,8,0.85)', color: GOLD_HIGHLIGHT, fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        <Lock size={10} strokeWidth={2.6} /> Locked
      </Box>
    </Box>
    {/* Skeleton bars (blurred) */}
    <Box sx={{ filter: 'blur(5px)', opacity: 0.5, pointerEvents: 'none', display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }} aria-hidden>
      {Array.from({ length: 3 }).map((_, i) => (
        <Box key={i} sx={{ height: 14, borderRadius: '6px', bgcolor: 'rgba(0,0,0,0.08)', width: `${100 - i * 18}%` }} />
      ))}
      <Box sx={{ height: 60, borderRadius: '10px', bgcolor: 'rgba(0,0,0,0.06)', mt: 0.5 }} />
    </Box>
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', mt: 'auto', pt: 1 }}>
      <Box sx={{ width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', mb: 1, background: 'linear-gradient(135deg, #EFD58A, #B68A37)', color: '#1B1408', boxShadow: '0 8px 18px -8px rgba(123,90,31,0.5)' }}><Lock size={18} strokeWidth={2.2} /></Box>
      <Typography sx={{ fontSize: '0.82rem', fontWeight: 800, color: INK, mb: 0.4 }}>Upgrade to unlock</Typography>
      {note && <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, lineHeight: 1.5, maxWidth: 240, mb: 1.25 }}>{note}</Typography>}
      <Button onClick={onUpgrade} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.76rem', color: '#1B1408', background: goldButtonShine, borderRadius: '8px', px: 1.75, py: 0.6, border: '1px solid rgba(184,139,56,0.7)', '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' } }}>Upgrade</Button>
    </Box>
  </Box>
);

const QualityTile = ({ icon: Icon, value, label, color, soft, delta }) => (
  <Box sx={{ p: 1.25, borderRadius: '12px', border: '1px solid rgba(0,0,0,0.06)', bgcolor: '#FBFAF7', textAlign: 'center' }}>
    <Box sx={{ width: 30, height: 30, mx: 'auto', mb: 0.6, borderRadius: '9px', display: 'grid', placeItems: 'center', bgcolor: soft, color }}><Icon size={16} strokeWidth={2.2} /></Box>
    <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: INK, lineHeight: 1 }}>{value}</Typography>
    <Typography sx={{ fontSize: '0.64rem', color: INK_MUTED, fontWeight: 600, mt: 0.3 }}>{label}</Typography>
    {typeof delta === 'number' && (
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.2, mt: 0.5, color: delta >= 0 ? GREEN : RED, fontSize: '0.62rem', fontWeight: 800 }}>
        {delta >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}{delta >= 0 ? '+' : ''}{delta}%
      </Box>
    )}
  </Box>
);

// Mini sparkline — renders a smooth SVG line from a small numeric series.
// Used inside KPI tiles to show the per-day trend behind the headline
// number. Pure SVG, no chart library overhead.
const Sparkline = ({ series = [], color = GOLD_BASE, height = 26, fill = true }) => {
  if (!series || series.length < 2) {
    const W = 100; const H = height;
    const y = H - 4;
    return (
      <Box sx={{ height, width: '100%', mt: 0.5 }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H} style={{ display: 'block' }}>
          <path d={`M 0,${y} L ${W},${y} L ${W},${H} L 0,${H} Z`} fill={color} opacity={0.14} />
          <path d={`M 0,${y} L ${W},${y}`} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </svg>
      </Box>
    );
  }
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const range = max - min || 1;
  const W = 100;
  const H = height;
  const step = W / (series.length - 1);
  const pts = series.map((v, i) => `${i * step},${H - ((v - min) / range) * (H - 4) - 2}`);
  const linePath = `M ${pts.join(' L ')}`;
  const fillPath = `${linePath} L ${W},${H} L 0,${H} Z`;
  return (
    <Box sx={{ height, width: '100%', mt: 0.5 }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H} style={{ display: 'block' }}>
        {fill && <path d={fillPath} fill={color} opacity={0.14} />}
        <path d={linePath} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Box>
  );
};

// 4-card insight strip below the KPI row. Each card derives from real
// report data via a heuristic. Tones map to the soft-gradient palette
// the client loved on My Properties.
const INSIGHT_TONES = {
  red:    { bg: 'linear-gradient(135deg, #FFE2D8 0%, #FFC7B0 100%)', fg: '#9B2A14', icon: '#D8593E', soft: 'rgba(216,89,62,0.18)' },
  green:  { bg: 'linear-gradient(135deg, #D6F0DB 0%, #A6DBB1 100%)', fg: '#1F5A30', icon: '#2E9E5B', soft: 'rgba(46,158,91,0.18)' },
  blue:   { bg: 'linear-gradient(135deg, #D9EAFB 0%, #A4C5E8 100%)', fg: '#1B4A78', icon: '#2F6FB3', soft: 'rgba(47,111,179,0.18)' },
  purple: { bg: 'linear-gradient(135deg, #ECDDFB 0%, #C8AEE6 100%)', fg: '#4A2A75', icon: '#7E57C2', soft: 'rgba(126,87,194,0.18)' },
};
const InsightCard = ({ tone = 'blue', icon: Ic, title, text }) => {
  const t = INSIGHT_TONES[tone] || INSIGHT_TONES.blue;
  return (
    <Box sx={{
      position: 'relative', p: 1.75, borderRadius: '14px',
      background: t.bg, border: `1px solid ${t.soft}`,
      boxShadow: '0 4px 12px -8px rgba(20,18,10,0.12), inset 0 1px 0 rgba(255,255,255,0.45)',
      transition: 'transform 0.22s ease, box-shadow 0.22s ease',
      '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 22px -10px rgba(20,18,10,0.2), inset 0 1px 0 rgba(255,255,255,0.55)' },
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, mb: 0.7 }}>
        <Box sx={{ width: 28, height: 28, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.7)', color: t.icon, flexShrink: 0 }}>
          {Ic ? <Ic size={15} strokeWidth={2.4} /> : null}
        </Box>
        <Typography sx={{ fontSize: '0.82rem', fontWeight: 800, color: t.fg, letterSpacing: '0.01em' }}>{title}</Typography>
      </Box>
      <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: t.fg, lineHeight: 1.45 }}>{text}</Typography>
    </Box>
  );
};

// US choropleth lives in its own component — see
// components/SellerPage-Component/USStatesMap.jsx. It uses real public-
// domain US states GeoJSON paths (rendered via _us_state_paths.js) and
// fills each state by per-state buyer count from topLocations.

// Horizontal comparison bar — this property vs portfolio average. Used in
// the Compare Performance panel.
const CompareBar = ({ label, value, max, format = (v) => v, accent = GOLD_BASE }) => {
  const pctFill = Math.min(100, Math.round((value / Math.max(max, 1)) * 100));
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.9 }}>
      <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: INK_BODY, width: 130, flexShrink: 0 }}>{label}</Typography>
      <Box sx={{ flex: 1, height: 8, borderRadius: '99px', bgcolor: 'rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <Box sx={{ height: '100%', width: `${pctFill}%`, background: `linear-gradient(90deg, ${accent}AA 0%, ${accent} 100%)`, borderRadius: '99px', transition: 'width 0.5s ease' }} />
      </Box>
      <Typography sx={{ fontSize: '0.82rem', fontWeight: 800, color: INK, width: 56, textAlign: 'right', flexShrink: 0 }}>{format(value)}</Typography>
    </Box>
  );
};

// Recommended-action card — icon + headline + supporting copy + action button.
// Used in the new "Recommended Actions" panel.
const ActionCard = ({ icon: Ic, title, note, buttonLabel, onClick }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.4, borderRadius: '12px', border: '1px solid rgba(0,0,0,0.06)', bgcolor: '#FBFAF7' }}>
    <Box sx={{ width: 36, height: 36, borderRadius: '10px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(217,180,95,0.18)', color: GOLD_DEEP, flexShrink: 0 }}>
      {Ic ? <Ic size={18} strokeWidth={2.2} /> : null}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography sx={{ fontSize: '0.86rem', fontWeight: 800, color: INK, lineHeight: 1.3 }}>{title}</Typography>
      <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, mt: 0.2, lineHeight: 1.4 }}>{note}</Typography>
    </Box>
    <Button onClick={onClick} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.74rem', color: INK, border: '1px solid rgba(0,0,0,0.18)', borderRadius: '8px', px: 1.5, py: 0.55, flexShrink: 0, whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(217,180,95,0.1)', borderColor: GOLD_BASE } }}>{buttonLabel}</Button>
  </Box>
);

const ACTIVITY_ICON = {
  property_view: Eye, photo_click: ImageIcon, offer_button_click: FileSignature,
  showing_request: CalendarClock, message_sent: MessageSquare, open: MailOpen, click: MousePointerClick, message: MessageSquare,
};

// Per-event-type color so the activity feed reads as a multi-channel
// stream instead of one repetitive line. Soft bg + bold icon color.
const ACTIVITY_TONE = {
  property_view: { fg: '#2F6FB3', bg: 'rgba(47,111,179,0.12)' },   // 👀 blue
  photo_click: { fg: '#C77D3A', bg: 'rgba(199,125,58,0.14)' },     // 📸 orange
  offer_button_click: { fg: '#7E57C2', bg: 'rgba(126,87,194,0.14)' }, // 💎 purple
  showing_request: { fg: '#2E7D49', bg: 'rgba(46,125,73,0.14)' },  // calendar green
  message_sent: { fg: '#D8593E', bg: 'rgba(216,89,62,0.14)' },     // 💬 red
  message: { fg: '#D8593E', bg: 'rgba(216,89,62,0.14)' },
  open: { fg: GREEN, bg: 'rgba(46,158,91,0.12)' },                 // 📩 green
  click: { fg: '#C77D3A', bg: 'rgba(199,125,58,0.14)' },           // click orange
};

// Map raw interest level to display label + tone the client asked for
// (HIGH DEMAND / MODERATE INTEREST / LOW ENGAGEMENT).
const SCORE_TONE = {
  High:   { label: 'HIGH DEMAND',        emoji: '🟢', ring: '#2E9E5B', soft: 'rgba(46,158,91,0.14)', track: 'rgba(46,158,91,0.18)' },
  Medium: { label: 'MODERATE INTEREST',  emoji: '🟡', ring: '#E0A12E', soft: 'rgba(224,161,46,0.14)', track: 'rgba(224,161,46,0.18)' },
  Low:    { label: 'LOW ENGAGEMENT',     emoji: '🔴', ring: '#D8593E', soft: 'rgba(216,89,62,0.14)', track: 'rgba(216,89,62,0.18)' },
};

// Auto-generate "hot" badges for the hero from KPI signals. We never show
// more than 3 — they're a curiosity hook, not a list.
const computeHotBadges = ({ kpis, buyerQuality, buyerMatch }) => {
  const badges = [];
  const wg = kpis?.weeklyGrowth?.value;
  const lvl = kpis?.interestScore?.level;
  const active24 = buyerQuality?.activeLast24h || 0;
  const matched = buyerMatch?.matchedCount || 0;
  const viewsDelta = kpis?.views?.deltaPct;

  if (lvl === 'High') badges.push({ icon: Flame, label: 'Trending', tone: 'red' });
  if (typeof viewsDelta === 'number' && viewsDelta >= 100) badges.push({ icon: Zap, label: 'Buyer Surge', tone: 'orange' });
  if (active24 >= 5) badges.push({ icon: Eye, label: 'Most Viewed Today', tone: 'blue' });
  if (matched >= 10 || lvl === 'High') badges.push({ icon: Gem, label: 'Featured Property', tone: 'purple' });
  if (typeof wg === 'number' && wg >= 50 && badges.length < 3) badges.push({ icon: TrendingUp, label: 'Rising Fast', tone: 'green' });
  return badges.slice(0, 3);
};

const HOT_BADGE_TONES = {
  red:    { bg: 'linear-gradient(135deg, #FFE2D8 0%, #FFB8A3 100%)', fg: '#9B2A14', bd: 'rgba(155,42,20,0.35)' },
  orange: { bg: 'linear-gradient(135deg, #FFE8C2 0%, #F5B66A 100%)', fg: '#7A4A0E', bd: 'rgba(122,74,14,0.3)' },
  blue:   { bg: 'linear-gradient(135deg, #D9EAFB 0%, #95C0E8 100%)', fg: '#1B4A78', bd: 'rgba(27,74,120,0.3)' },
  purple: { bg: 'linear-gradient(135deg, #ECDDFB 0%, #B999E0 100%)', fg: '#4A2A75', bd: 'rgba(74,42,117,0.3)' },
  green:  { bg: 'linear-gradient(135deg, #D6F0DB 0%, #8FCB9A 100%)', fg: '#1F5A30', bd: 'rgba(31,90,48,0.3)' },
};

// Dynamic activity ticker — one-line live-feel headline.
const buildActivityTicker = (kpis) => {
  const wg = kpis?.weeklyGrowth?.value;
  if (wg == null) return { color: GOLD_DEEP, dot: GOLD_BASE, text: 'Just listed — collecting buyer activity…' };
  if (wg > 0) return { color: '#1F5A30', dot: GREEN, text: `Buyer activity up ${wg}% this week` };
  if (wg < 0) return { color: '#9B2A14', dot: RED, text: `Buyer activity down ${Math.abs(wg)}% — consider re-blasting to buyers` };
  return { color: GOLD_DEEP, dot: GOLD_BASE, text: 'Buyer activity is steady this week' };
};

// Generate Buyer-Psychology insights from quality metrics. Each item has
// a severity ("good" | "neutral" | "warn") that drives the color dot.
const computePsychologyInsights = (q = {}) => {
  const out = [];
  const time = q.avgTimeOnPage || 0;
  if (time >= 90) out.push({ sev: 'good', text: `Buyers spend above-average time (${secToMS(time)}) on this property` });
  else if (time > 0 && time < 30) out.push({ sev: 'warn', text: `Visitors leave within ${secToMS(time)} — consider stronger photos or description` });

  if ((q.returningBuyers || 0) > 0)
    out.push({ sev: 'good', text: `${q.returningBuyers} returning investor${q.returningBuyers === 1 ? '' : 's'} revisiting this listing` });

  if ((q.highIntentBuyers || 0) > 0)
    out.push({ sev: 'good', text: `${q.highIntentBuyers} high-intent buyer${q.highIntentBuyers === 1 ? '' : 's'} detected (deep engagement)` });

  if ((q.photoClicks || 0) > 0 && (q.offerClicks || 0) === 0)
    out.push({ sev: 'warn', text: 'Buyers engage with photos but stop short of making an offer' });

  if ((q.activeLast24h || 0) >= 3)
    out.push({ sev: 'good', text: `${q.activeLast24h} buyers active in the last 24 hours — momentum is building` });

  if ((q.showingRequests || 0) > 0)
    out.push({ sev: 'good', text: `${q.showingRequests} buyer${q.showingRequests === 1 ? '' : 's'} requesting showings — schedule fast` });

  if (out.length === 0)
    out.push({ sev: 'neutral', text: 'Behavioral patterns will appear here as buyers engage with this listing' });

  return out.slice(0, 5);
};

const SEV_TONE = {
  good:    { dot: GREEN,  fg: '#1F5A30', soft: 'rgba(46,158,91,0.08)',  bd: 'rgba(46,158,91,0.25)' },
  warn:    { dot: RED,    fg: '#9B2A14', soft: 'rgba(216,89,62,0.08)',  bd: 'rgba(216,89,62,0.28)' },
  neutral: { dot: '#E0A12E', fg: '#7B5A1F', soft: 'rgba(224,161,46,0.08)', bd: 'rgba(224,161,46,0.28)' },
};

const ctrTone = (ctr) => {
  if (ctr >= 25) return { bar: 'linear-gradient(90deg, #67BD7E 0%, #2E9E5B 100%)', chip: '#1F5A30', soft: 'rgba(46,158,91,0.14)' };
  if (ctr >= 10) return { bar: 'linear-gradient(90deg, #F5DC9A 0%, #E0A12E 100%)', chip: '#7B5A1F', soft: 'rgba(217,180,95,0.18)' };
  return { bar: 'linear-gradient(90deg, #F0B7A4 0%, #D8593E 100%)', chip: '#9B2A14', soft: 'rgba(216,89,62,0.14)' };
};

const LOCATION_TONES = ['#2F6FB3', '#2E9E5B', '#C77D3A', '#7E57C2', '#D8593E'];

// Locked preview shown to non-subscribed sellers — teases the report behind
// a blur with an upgrade CTA.
const LockedReport = ({ property, onBack, onUpgrade }) => {
  const img = property?.images?.[property?.mainPhotoIndex || 0] || property?.images?.[0] || '';
  const addr = property?.location?.address || {};
  const addrLine = [addr.city, addr.state, addr.zipCode].filter(Boolean).join(', ');
  return (
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100%', p: { xs: 1.5, md: 2.5 } }}>
      <Button startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ textTransform: 'none', color: GOLD_DEEP, fontWeight: 700, fontSize: '0.85rem', mb: 1.5 }}>My Properties</Button>
      <Box sx={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', border: CARD_BORDER, bgcolor: '#fff', minHeight: 460 }}>
        {/* blurred skeleton teaser (no real numbers) */}
        <Box sx={{ filter: 'blur(7px)', opacity: 0.55, p: 3, pointerEvents: 'none' }} aria-hidden>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.5, mb: 2 }}>
            {Array.from({ length: 8 }).map((_, i) => <Box key={i} sx={{ height: 64, borderRadius: '12px', bgcolor: 'rgba(0,0,0,0.07)' }} />)}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 1.5 }}>
            <Box sx={{ height: 200, borderRadius: '12px', bgcolor: 'rgba(0,0,0,0.07)' }} />
            <Box sx={{ height: 200, borderRadius: '12px', bgcolor: 'rgba(0,0,0,0.07)' }} />
          </Box>
        </Box>
        {/* lock overlay */}
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 3, background: 'rgba(247,243,233,0.55)' }}>
          {img && <Box sx={{ width: 60, height: 60, borderRadius: '14px', overflow: 'hidden', mb: 1.5, border: '1px solid rgba(182,138,55,0.3)', backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />}
          <Box sx={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', mb: 1.5, background: 'linear-gradient(135deg, #EFD58A, #B68A37)', color: '#1B1408', boxShadow: '0 10px 24px -10px rgba(123,90,31,0.6)' }}><Lock size={24} /></Box>
          <Typography sx={{ fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif', fontWeight: 700, fontSize: { xs: '1.5rem', md: '1.9rem' }, color: INK, mb: 0.75 }}>Unlock Full Exposure Report</Typography>
          <Typography sx={{ fontSize: '0.9rem', color: INK_BODY, maxWidth: 460, mb: 0.5 }}>{property?.title}{addrLine ? ` · ${addrLine}` : ''}</Typography>
          <Typography sx={{ fontSize: '0.86rem', color: INK_MUTED, maxWidth: 480, mb: 2.5 }}>Upgrade to Premium to see buyer activity, email performance, traffic sources, buyer quality, and smart insights for this property.</Typography>
          <Button onClick={onUpgrade} sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.95rem', color: '#1B1408', background: goldButtonShine, borderRadius: '10px', px: 3, py: 1.1, border: '1px solid rgba(184,139,56,0.7)', boxShadow: '0 10px 22px -10px rgba(143,100,30,0.55)', '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' } }}>Upgrade to Premium</Button>
        </Box>
      </Box>
    </Box>
  );
};

const ExposureReport = ({ previewData }) => {
  document.title = 'Exposure Report';
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const [range, setRange] = useState('30d');
  const [explainAnchor, setExplainAnchor] = useState(null);
  const explainOpen = Boolean(explainAnchor);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['exposure', propertyId, range],
    queryFn: () => ApiService.getPropertyExposure(propertyId, range),
    keepPreviousData: true,
    enabled: !!propertyId && !previewData,
  });
  const report = previewData || data?.data;

  // Subscription gate — full report is Premium-only. previewData bypasses.
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
    staleTime: 300_000,
    enabled: !previewData,
  });
  const isPremium = previewData ? previewData.__premium !== false : !!subData?.data?.current?.autoEmailEnabled;

  const hasEngagement = useMemo(() => (report?.engagement || []).some((e) => e.views || e.opens || e.clicks), [report]);

  const lineData = useMemo(() => {
    const eng = report?.engagement || [];
    return {
      labels: eng.map((e) => shortDate(e.date)),
      datasets: [
        { label: 'Views', data: eng.map((e) => e.views), borderColor: GOLD_BASE, backgroundColor: 'rgba(182,138,55,0.14)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2.5 },
        { label: 'Opens', data: eng.map((e) => e.opens), borderColor: GREEN, backgroundColor: 'rgba(46,158,91,0.1)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2.5 },
        { label: 'Clicks', data: eng.map((e) => e.clicks), borderColor: '#C77D3A', backgroundColor: 'rgba(199,125,58,0.08)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2.5 },
      ],
    };
  }, [report]);
  const lineOptions = {
    responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 7, font: { size: 11 }, color: INK_BODY } }, tooltip: { backgroundColor: '#171819', padding: 10, cornerRadius: 8, titleColor: GOLD_HIGHLIGHT } },
    scales: { x: { grid: { display: false }, ticks: { color: INK_MUTED, font: { size: 10 }, maxTicksLimit: 8 } }, y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: INK_MUTED, font: { size: 10 }, precision: 0 } } },
  };
  const donutData = useMemo(() => {
    const src = report?.trafficSources || [];
    return { labels: src.map((s) => s.label), datasets: [{ data: src.map((s) => s.value), backgroundColor: DONUT_COLORS, borderWidth: 3, borderColor: '#fff', hoverOffset: 6 }] };
  }, [report]);
  const donutOptions = { responsive: true, maintainAspectRatio: false, cutout: '66%', plugins: { legend: { display: false }, tooltip: { backgroundColor: '#171819', padding: 10, cornerRadius: 8, titleColor: GOLD_HIGHLIGHT } } };

  // Auto-derived UI signals (badges / live ticker / psychology insights).
  // Defined HERE — alongside the other useMemos and BEFORE any early
  // return — so the hook count stays identical across renders regardless
  // of subscription/loading state. Helpers are defensive against undefined
  // report fields (first render fires before data arrives).
  const hotBadges = useMemo(
    () => computeHotBadges({ kpis: report?.kpis, buyerQuality: report?.buyerQuality, buyerMatch: report?.buyerMatch }),
    [report]
  );
  const ticker = useMemo(() => buildActivityTicker(report?.kpis), [report]);
  const psychInsights = useMemo(() => computePsychologyInsights(report?.buyerQuality), [report]);

  // Per-day series extracted for KPI sparklines (real engagement data —
  // skipped where no daily history exists, e.g. Buyers Matched / Score).
  const engagementSeries = useMemo(() => {
    const eng = report?.engagement || [];
    return {
      views: eng.map((e) => e.views || 0),
      sent: eng.map((e) => e.sent || 0),
      opens: eng.map((e) => e.opens || 0),
      clicks: eng.map((e) => e.clicks || 0),
      messages: eng.map((e) => e.messages || 0),
    };
  }, [report]);

  // The 4 colored insight cards under the KPI row. Derived from real
  // numbers (weeklyGrowth, portfolioComparison, buyerMatch, buyerQuality)
  // — never canned. Falls back to encouraging copy when the metric isn't
  // ready yet so the row stays alive.
  const reportInsights = useMemo(() => {
    const kp = report?.kpis || {};
    const cmp = report?.portfolioComparison || {};
    const bm = report?.buyerMatch || {};
    const bq = report?.buyerQuality || {};
    const wg = kp.weeklyGrowth?.value;
    const matched = bm.matchedCount || 0;
    const outPct = cmp.outperformancePct;
    const propertyCount = cmp.propertyCount || 0;

    // 1) HOT ACTIVITY — buyer-activity growth signal
    const hot = typeof wg === 'number' && wg > 0
      ? { tone: 'red', icon: Flame, title: 'Hot Activity', text: `Buyer activity is up ${wg}% vs last 30 days` }
      : typeof wg === 'number' && wg < 0
        ? { tone: 'red', icon: Flame, title: 'Cooling Off', text: `Buyer activity is down ${Math.abs(wg)}% — consider re-blasting` }
        : { tone: 'red', icon: Flame, title: 'Just Listed', text: 'Buyer activity will heat up soon — share to accelerate' };

    // 2) TOP PERFORMING — vs portfolio ranking (only valid if > 1 property)
    const top = propertyCount > 1 && typeof outPct === 'number'
      ? { tone: 'green', icon: TrendingUp, title: 'Top Performing', text: outPct >= 50 ? `This property is in the top ${100 - outPct}% of your portfolio` : `Currently ranked below ${100 - outPct}% of your portfolio — boost to climb` }
      : { tone: 'green', icon: TrendingUp, title: 'Top Performing', text: 'Add more listings to see how this property ranks against your portfolio' };

    // 3) BUYER MATCH — eligible buyer count
    const match = matched > 0
      ? { tone: 'blue', icon: Users, title: 'Buyer Match', text: `${matched} high-intent buyer${matched === 1 ? '' : 's'} matched this property` }
      : { tone: 'blue', icon: Users, title: 'Buyer Match', text: 'No buyers matched yet — encourage buyers to fill their Buy Box' };

    // 4) AI TIP — heuristic from the strongest signal
    let aiTip = 'Share this listing on social to grow buyer reach';
    if ((bq.photoClicks || 0) > 0 && (bq.offerClicks || 0) === 0) aiTip = 'Add interior photos to increase engagement';
    else if ((bq.highIntentBuyers || 0) > 0) aiTip = 'Send a personal follow-up to your high-intent buyers';
    else if (kp.emailOpens?.openRate >= 40 && (kp.clicks?.value || 0) === 0) aiTip = 'High opens but no clicks — refresh the cover photo';
    else if ((kp.views?.value || 0) >= 30 && (kp.conversations?.value || 0) === 0) aiTip = 'Strong views but no messages — sharpen the deal summary';
    else if ((bq.returningBuyers || 0) >= 2) aiTip = 'Returning buyers detected — schedule a follow-up campaign';
    const ai = { tone: 'purple', icon: Wand2, title: 'AI Tip', text: aiTip };

    return [hot, top, match, ai];
  }, [report]);

  const handleExport = async () => {
    if (!report) return;
    try {
      const rangeLabel = RANGES.find((r) => r.key === range)?.label || '';
      const blob = await pdf(<ExposureReportPDF report={report} rangeLabel={rangeLabel} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `exposure-report-${(report.property?.title || 'property').replace(/\s+/g, '-').toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Report exported as PDF');
    } catch (e) {
      toast.error('Could not export the report');
    }
  };

  if (isLoading && !previewData) return <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', bgcolor: PAGE_BG }}><CircularProgress sx={{ color: GOLD_BASE }} /></Box>;
  if ((isError || !report) && !previewData) return (
    <Box sx={{ p: 4, bgcolor: PAGE_BG, minHeight: '70vh' }}>
      <Button startIcon={<ArrowLeft size={16} />} onClick={() => navigate('/user/properties')} sx={{ textTransform: 'none', color: GOLD_DEEP, mb: 2 }}>Back to My Properties</Button>
      <Typography color="error">{error?.message || 'Could not load this report.'}</Typography>
    </Box>
  );

  // Non-Premium sellers see the full report rendered behind a blurred /
  // dimmed ghost, with a dark Premium upsell overlay on top — matches the
  // My Properties pattern the client loved. Per-section locks were removed.
  const locked = false; // kept for the (now dead) ternary branches below
  const goUpgrade = () => navigate('/user/subscription');

  const { property, kpis, badges = [], buyerMatch, topCampaigns, buyerActivity, buyerQuality, trafficSources, insights, topLocations = [], heatmap = [], thisPropertyMetrics, portfolioComparison } = report;
  const interestRaw = Math.max(0, Math.min(100, Number(kpis?.interestScore?.value || 0)));
  const interestTone = SCORE_TONE[kpis?.interestScore?.level] || SCORE_TONE.Low;
  const maxHeat = Math.max(1, ...heatmap.flat());
  const hasHeatmap = heatmap.length > 0 && heatmap.flat().some((v) => v > 0);
  const maxLoc = Math.max(1, ...topLocations.map((l) => l.count));
  const img = property.images?.[property.mainPhotoIndex || 0] || property.images?.[0] || '';
  const addr = property.location?.address || {};
  const addrLine = [addr.city, addr.state, addr.zipCode].filter(Boolean).join(', ');
  const trafficTotal = (trafficSources || []).reduce((a, s) => a + s.value, 0);
  const q = buyerQuality || {};
  const hasEventData = (q.uniqueBuyers || 0) > 0 || (trafficSources || []).length > 0 || (q.photoClicks || 0) > 0 || (q.offerClicks || 0) > 0 || (q.showingRequests || 0) > 0;
  const maxCampaign = Math.max(1, ...(topCampaigns || []).map((c) => c.openRate));

  return (
    <Box sx={{ position: 'relative', bgcolor: PAGE_BG, minHeight: '100%', p: { xs: 1.5, md: 2.5 } }}>
      {/* Basic-tier Premium upsell overlay — anchored top, sticky so it
          stays in view while user scrolls past the blurred ghost report
          underneath. Matches the My Properties pattern the client loved. */}
      {!isPremium && (
        <Box sx={{
          position: 'sticky', top: { xs: 8, md: 16 }, zIndex: 5,
          mb: { xs: 2, md: 2.5 }, maxWidth: 920, mx: 'auto',
          borderRadius: '20px', overflow: 'hidden',
          background: 'linear-gradient(135deg, #1B1408 0%, #2A2010 55%, #1B1408 100%)',
          border: '1px solid rgba(217,180,95,0.35)',
          boxShadow: '0 24px 50px -22px rgba(20,18,10,0.55)',
        }}>
          {/* Gold radial accents */}
          <Box sx={{ position: 'absolute', top: -80, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <Box sx={{ position: 'absolute', bottom: -60, left: -40, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.14) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <Box sx={{ position: 'relative', p: { xs: 3, md: 4.5 }, textAlign: 'center' }}>
            {/* Back link (Basic users still need to get out) */}
            <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
              <Button
                startIcon={<ArrowLeft size={15} />}
                onClick={() => navigate('/user/properties')}
                sx={{ textTransform: 'none', color: GOLD_HIGHLIGHT, fontWeight: 700, fontSize: '0.78rem', p: 0.5, '&:hover': { bgcolor: 'rgba(239,213,138,0.08)' } }}
              >
                My Properties
              </Button>
            </Box>

            {/* Crown */}
            <Box sx={{
              width: 56, height: 56, mx: 'auto', mt: { xs: 3, md: 1 }, mb: 2,
              borderRadius: '14px', display: 'grid', placeItems: 'center',
              background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
              color: '#1B1408',
              boxShadow: '0 14px 28px -10px rgba(143,100,30,0.55), inset 0 1px 0 rgba(255,255,255,0.55)',
            }}>
              <Crown size={26} strokeWidth={2.2} />
            </Box>

            <Typography sx={{
              fontFamily: '"Sora", "Inter", sans-serif',
              fontWeight: 700, fontSize: { xs: '1.4rem', md: '1.75rem' },
              color: '#fff', lineHeight: 1.2, mb: 0.5,
            }}>
              Upgrade to Premium to Unlock
            </Typography>
            <Typography sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 700, fontSize: { xs: '1.5rem', md: '1.9rem' }, lineHeight: 1.1, mb: 1.5,
              background: 'linear-gradient(135deg, #F6E4A8 0%, #D9B45F 45%, #B68A37 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              The Full Exposure Report
            </Typography>
            {property?.title && (
              <Typography sx={{ fontSize: '0.86rem', color: '#C9BFA8', maxWidth: 560, mx: 'auto', mb: 0.5, fontWeight: 600 }}>
                {property.title}{addrLine ? ` · ${addrLine}` : ''}
              </Typography>
            )}
            <Typography sx={{ fontSize: { xs: '0.84rem', md: '0.9rem' }, color: '#A8A39A', maxWidth: 580, mx: 'auto', mb: 3, lineHeight: 1.55 }}>
              See exactly who is engaging with this property — buyer activity, email performance, smart insights and more.
            </Typography>

            {/* 7 feature icons with lock badges */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', lg: 'repeat(7, 1fr)' },
              gap: { xs: 1.5, md: 2 }, mb: 3.5,
            }}>
              {[
                { icon: Users,      label: 'Buyer Match Distribution' },
                { icon: Send,       label: 'Email Delivery Tracking' },
                { icon: MailOpen,   label: 'Open & Click Analytics' },
                { icon: ActivityIcon, label: 'Buyer Activity Timeline' },
                { icon: Brain,      label: 'Interest Score & AI Read' },
                { icon: Target,     label: 'Send to Matched Buyers' },
                { icon: Wand2,      label: 'Smart Insights' },
              ].map((f) => {
                const Ic = f.icon;
                return (
                  <Box key={f.label} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.85 }}>
                    <Box sx={{
                      position: 'relative',
                      width: 46, height: 46, borderRadius: '12px',
                      display: 'grid', placeItems: 'center',
                      bgcolor: 'rgba(239,213,138,0.08)',
                      border: '1px solid rgba(239,213,138,0.22)',
                      color: '#EFD58A',
                    }}>
                      <Ic size={20} strokeWidth={2.1} />
                      <Box sx={{
                        position: 'absolute', right: -4, bottom: -4,
                        width: 18, height: 18, borderRadius: '50%',
                        display: 'grid', placeItems: 'center',
                        bgcolor: '#1B1408',
                        border: '1.5px solid rgba(239,213,138,0.55)',
                        color: '#EFD58A',
                        boxShadow: '0 4px 8px -2px rgba(0,0,0,0.55)',
                      }}>
                        <Lock size={9} strokeWidth={2.6} />
                      </Box>
                    </Box>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#C9BFA8', textAlign: 'center', lineHeight: 1.3 }}>{f.label}</Typography>
                  </Box>
                );
              })}
            </Box>

            <Button
              onClick={goUpgrade}
              startIcon={<Lock size={15} strokeWidth={2.4} />}
              sx={{
                textTransform: 'none', fontWeight: 800, fontSize: '0.98rem',
                color: '#1B1408', background: goldButtonShine,
                borderRadius: '11px', px: 3.5, py: 1.25,
                border: '1px solid rgba(255,235,165,0.55)',
                boxShadow: '0 14px 30px -12px rgba(143,100,30,0.65), inset 0 1px 0 rgba(255,255,255,0.55)',
                '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
              }}
            >
              Upgrade to Premium
            </Button>

            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: { xs: 1.25, md: 2.5 }, color: '#A8A39A', fontSize: '0.78rem' }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <ShieldCheck size={13} /> Cancel Anytime
              </Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <CreditCard size={13} /> Secure Payment
              </Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <Zap size={13} /> Instant Access
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Full report — for Basic users this serves as the blurred ghost. */}
      <Box
        aria-hidden={!isPremium}
        sx={!isPremium ? {
          filter: 'blur(8px)', opacity: 0.45, pointerEvents: 'none', userSelect: 'none',
          // Pull up so the sticky overlay above sits over the report's hero
          mt: { xs: -10, md: -14 },
        } : undefined}
      >
      {/* ===== HERO ===== */}
      <Box sx={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', background: formGradient, border: '1px solid rgba(217,180,95,0.3)', p: { xs: 2, md: 3 }, mb: { xs: 2, md: 2.5 }, boxShadow: '0 4px 24px -8px rgba(20,18,10,0.35)' }}>
        {/* subtle gold radial accents */}
        <Box sx={{ position: 'absolute', top: -80, right: -60, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', bottom: -50, left: -30, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* top bar — back link left, range + export right */}
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mb: 2.5 }}>
          <Button startIcon={<ArrowLeft size={16} />} onClick={() => navigate('/user/properties')} sx={{ textTransform: 'none', color: GOLD_HIGHLIGHT, fontWeight: 700, fontSize: '0.85rem', p: 0.5, '&:hover': { bgcolor: 'rgba(239,213,138,0.08)' } }}>Back to My Properties</Button>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'inline-flex', bgcolor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(217,180,95,0.3)', borderRadius: '10px', p: 0.4 }}>
              {RANGES.map((r) => (
                <Box key={r.key} onClick={() => setRange(r.key)} sx={{ px: 1.4, py: 0.5, borderRadius: '7px', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700, color: range === r.key ? '#1B1408' : 'rgba(255,255,255,0.55)', background: range === r.key ? goldButtonShine : 'transparent' }}>{r.label}</Box>
              ))}
            </Box>
            <Button onClick={handleExport} startIcon={<Download size={15} />} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', color: GOLD_HIGHLIGHT, border: '1px solid rgba(217,180,95,0.4)', borderRadius: '9px', px: 1.5, py: 0.7, '&:hover': { bgcolor: 'rgba(217,180,95,0.1)' } }}>Export Report</Button>
          </Box>
        </Box>

        {/* identity row — image (with price overlay) | title + chips + listed/ID/status | interest gauge */}
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: { xs: 2, md: 2.5 }, flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
          {/* image */}
          <Box sx={{ position: 'relative', width: { xs: '100%', sm: 200, md: 220 }, height: { xs: 160, sm: 145, md: 155 }, borderRadius: '14px', overflow: 'hidden', flexShrink: 0, bgcolor: '#ECE5D6', border: '1px solid rgba(217,180,95,0.35)', backgroundImage: img ? `url(${img})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
            {property.price > 0 && (
              <Box sx={{ position: 'absolute', left: 10, bottom: 10, bgcolor: 'rgba(20,18,10,0.82)', color: '#fff', fontSize: '0.86rem', fontWeight: 800, px: 1, py: 0.4, borderRadius: '8px', letterSpacing: '0.01em' }}>
                ${fmt(property.price)}
              </Box>
            )}
          </Box>

          {/* title + chips + meta */}
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography sx={{ fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif', fontWeight: 800, fontSize: { xs: '1.55rem', md: '1.95rem' }, color: '#fff', lineHeight: 1.05, mb: 0.5 }}>{property.title}</Typography>
            {addrLine && <Typography sx={{ color: '#C9BFA8', fontSize: '0.92rem', mb: 1.25 }}>{addrLine}</Typography>}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.25 }}>
              {property.propertyType?.name && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '8px', bgcolor: 'rgba(239,213,138,0.1)', border: '1px solid rgba(217,180,95,0.3)', fontSize: '0.74rem', color: GOLD_HIGHLIGHT, fontWeight: 700 }}>{property.propertyType.name}</Box>
              )}
              {property.bedrooms > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '8px', bgcolor: 'rgba(239,213,138,0.1)', border: '1px solid rgba(217,180,95,0.3)', fontSize: '0.74rem', color: GOLD_HIGHLIGHT, fontWeight: 700 }}>{property.bedrooms} Bed</Box>
              )}
              {property.bathrooms > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '8px', bgcolor: 'rgba(239,213,138,0.1)', border: '1px solid rgba(217,180,95,0.3)', fontSize: '0.74rem', color: GOLD_HIGHLIGHT, fontWeight: 700 }}>{property.bathrooms} Bath</Box>
              )}
              {property.area > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '8px', bgcolor: 'rgba(239,213,138,0.1)', border: '1px solid rgba(217,180,95,0.3)', fontSize: '0.74rem', color: GOLD_HIGHLIGHT, fontWeight: 700 }}>{fmt(property.area)} Sq Ft</Box>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25, fontSize: '0.78rem', color: '#A8A39A' }}>
              <Box>Listed {new Date(property.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</Box>
              <Box>·</Box>
              <Box>ID: DOM-{String(property._id).slice(-6).toUpperCase()}</Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, ml: 0.25, px: 0.85, py: 0.25, borderRadius: '999px', bgcolor: property.propertyStatus === 'active' ? 'rgba(46,158,91,0.2)' : 'rgba(255,255,255,0.08)', color: property.propertyStatus === 'active' ? '#86C98A' : '#A8A39A', border: `1px solid ${property.propertyStatus === 'active' ? 'rgba(46,158,91,0.4)' : 'rgba(255,255,255,0.15)'}`, fontSize: '0.7rem', fontWeight: 800, textTransform: 'capitalize' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: property.propertyStatus === 'active' ? '#86C98A' : '#A8A39A' }} />
                {property.propertyStatus === 'active' ? 'Active' : property.propertyStatus === 'under_contract' ? 'Under Contract' : 'Sold'}
              </Box>
            </Box>
          </Box>

          {/* right: interest gauge + Explain ? */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: { xs: '100%', md: 180 }, flexShrink: 0, pt: { md: 0.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography sx={{ fontSize: '0.62rem', color: GOLD_HIGHLIGHT, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Interest Score</Typography>
              <IconButton
                size="small"
                aria-label="Explain Interest Score"
                onClick={(e) => setExplainAnchor(explainAnchor ? null : e.currentTarget)}
                sx={{ p: 0.25, color: explainOpen ? GOLD_HIGHLIGHT : 'rgba(255,255,255,0.4)', bgcolor: explainOpen ? 'rgba(239,213,138,0.12)' : 'transparent', '&:hover': { bgcolor: 'rgba(239,213,138,0.15)', color: GOLD_HIGHLIGHT } }}
              >
                <HelpCircle size={13} strokeWidth={2.3} />
              </IconButton>
            </Box>
            <SemiGauge score={interestRaw} level={kpis?.interestScore?.level || 'Low'} size={108} stroke={9} />
            {typeof kpis?.weeklyGrowth?.value === 'number' && (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, mt: -0.5, fontSize: '0.7rem', fontWeight: 800, color: kpis.weeklyGrowth.value >= 0 ? '#86C98A' : '#E68A7A' }}>
                {kpis.weeklyGrowth.value >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {kpis.weeklyGrowth.value >= 0 ? '+' : ''}{kpis.weeklyGrowth.value}% vs last period
              </Box>
            )}
          </Box>
        </Box>

        {/* Explain popover — stays open until clicked outside (client direction). */}
        <Popover
          open={explainOpen}
          anchorEl={explainAnchor}
          onClose={() => setExplainAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          transformOrigin={{ vertical: 'top', horizontal: 'center' }}
          slotProps={{ paper: { sx: { mt: 1, p: 2.25, maxWidth: 340, borderRadius: '14px', border: '1px solid rgba(182,138,55,0.25)', boxShadow: '0 16px 40px -16px rgba(20,18,10,0.32)' } } }}
        >
          <Typography sx={{ fontSize: '0.92rem', fontWeight: 800, color: INK, mb: 0.6 }}>Interest Score</Typography>
          <Typography sx={{ fontSize: '0.78rem', color: INK_BODY, lineHeight: 1.55, mb: 1.25 }}>Measures how strongly buyers are engaging with this listing.</Typography>
          <Typography sx={{ fontSize: '0.66rem', color: GOLD_DEEP, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.85 }}>Calculated using</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.55, mb: 1.4 }}>
            {[
              { label: 'Property views',                       color: '#2F6FB3' },
              { label: 'Email opens',                          color: '#2E9E5B' },
              { label: 'Buyer matches',                        color: '#7E57C2' },
              { label: 'Returning buyer activity',             color: '#E0A12E' },
              { label: 'Buyer actions and engagement trends',  color: '#D8593E' },
            ].map((f) => (
              <Box key={f.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: f.color, flexShrink: 0 }} />
                <Typography sx={{ fontSize: '0.78rem', color: INK_BODY, fontWeight: 600 }}>{f.label}</Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, lineHeight: 1.55, fontStyle: 'italic' }}>Higher scores indicate stronger buyer demand and greater exposure across your portfolio.</Typography>
        </Popover>
      </Box>

      {/* ===== KPI ROW — 7 sparkline tiles ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(4,1fr)', lg: 'repeat(7,1fr)' }, gap: 1.25, mb: { xs: 2, md: 2.5 } }}>
        <SparkKpi icon={Eye}      label="Property Views" value={kpis.views.value}        delta={kpis.views.deltaPct}        series={engagementSeries.views}     color="#2F6FB3" />
        <SparkKpi icon={Send}     label="Emails Sent"    value={kpis.emailsSent.value}   delta={kpis.emailsSent.deltaPct}   series={engagementSeries.sent}      color={GOLD_DEEP} />
        <SparkKpi icon={MailOpen} label="Email Opens"    value={kpis.emailOpens.value}   delta={kpis.emailOpens.deltaPct}   series={engagementSeries.opens}     color={GREEN}
                  sub={kpis.emailsSent.value ? `${kpis.emailOpens.openRate}% open rate` : null} />
        <SparkKpi icon={MousePointerClick} label="Clicks" value={kpis.clicks.value}      delta={kpis.clicks.deltaPct}       series={engagementSeries.clicks}    color="#C77D3A"
                  sub={kpis.emailsSent.value ? `${kpis.clicks.clickRate}% CTR` : null} />
        <SparkKpi icon={Users}    label="Buyers Matched" value={kpis.buyersMatched.value} delta={kpis.buyersMatched.deltaPct} color="#7E57C2" />
        <SparkKpi icon={MessageSquare} label="Conversations" value={kpis.conversations.value} delta={kpis.conversations.deltaPct} series={engagementSeries.messages} color="#D8593E" />
        <SparkKpi icon={Brain}    label="Interest Score" value={kpis.interestScore.value} color={GOLD_BASE} />
      </Box>

      {/* ===== 4 INSIGHT CARDS ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 1.5, mb: { xs: 2, md: 2.5 } }}>
        {reportInsights.map((it, i) => (
          <InsightCard key={i} tone={it.tone} icon={it.icon} title={it.title} text={it.text} />
        ))}
      </Box>

      {/* ===== CHARTS ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.5fr 1fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        {locked ? (
          <LockedPanelStub title="Engagement Over Time" icon={LineChartIcon} note="Daily views, opens and clicks chart." onUpgrade={goUpgrade} sx={{ minHeight: 340 }} />
        ) : (
          <Panel title="Engagement Over Time" icon={LineChartIcon}>
            {hasEngagement ? <Box sx={{ height: 280 }}><Line data={lineData} options={lineOptions} /></Box> : <Collecting icon={LineChartIcon} title="No engagement yet" note="Daily views, opens and clicks will start charting here the moment buyers begin interacting with this listing." />}
          </Panel>
        )}
        {locked ? (
          <LockedPanelStub title="Traffic Sources" icon={PieChartIcon} note="Where your buyers came from — email, Buy Box, Google, direct." onUpgrade={goUpgrade} sx={{ minHeight: 340 }} />
        ) : (
        <Panel title="Traffic Sources" icon={PieChartIcon}>
          {trafficTotal > 0 ? (
            <Box>
              <Box sx={{ position: 'relative', height: 190 }}>
                <Doughnut data={donutData} options={donutOptions} />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: INK }}>{fmt(trafficTotal)}</Typography>
                  <Typography sx={{ fontSize: '0.64rem', color: INK_MUTED, fontWeight: 700, textTransform: 'uppercase' }}>Visits</Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 1.5 }}>
                {trafficSources.map((s, i) => (
                  <Box key={s.label} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.4 }}>
                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                    <Typography sx={{ fontSize: '0.78rem', color: INK_BODY, flex: 1 }}>{s.label}</Typography>
                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 800, color: INK }}>{s.pct}%</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          ) : <Collecting icon={PieChartIcon} title="No traffic data yet" note="Once buyers start visiting, you'll see where they came from — email, Buy Box, Google, Facebook, direct and shared links." />}
        </Panel>
        )}
      </Box>

      {/* ===== ACTIVITY + QUALITY + LOCATIONS (with US map) ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.05fr 1.3fr 1.05fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        <Panel title="Live Buyer Activity" icon={ActivityIcon} sx={{ minHeight: 320 }} action={
          <Box sx={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.12em', color: GREEN, bgcolor: 'rgba(46,158,91,0.12)', border: '1px solid rgba(46,158,91,0.25)', px: 0.7, py: 0.2, borderRadius: '999px', textTransform: 'uppercase' }}>● Live</Box>
        }>
          {buyerActivity?.length ? (
            <Box sx={{ position: 'relative', maxHeight: 380, overflowY: 'auto', pr: 0.5, '&::-webkit-scrollbar': { width: 6 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(182,138,55,0.32)', borderRadius: 3 } }}>
              {buyerActivity.map((e, i) => {
                const Ic = ACTIVITY_ICON[e.type] || ActivityIcon;
                const tone = ACTIVITY_TONE[e.type] || { fg: GOLD_DEEP, bg: 'rgba(217,180,95,0.16)' };
                const isFirst = i === 0;
                return (
                  <Box key={i} sx={{ display: 'flex', gap: 1.25, pb: i < buyerActivity.length - 1 ? 1.5 : 0, position: 'relative' }}>
                    {i < buyerActivity.length - 1 && <Box sx={{ position: 'absolute', left: 14, top: 28, bottom: -2, width: '2px', bgcolor: 'rgba(182,138,55,0.16)' }} />}
                    <Box sx={{
                      width: 29, height: 29, borderRadius: '50%', flexShrink: 0,
                      display: 'grid', placeItems: 'center',
                      bgcolor: tone.bg, color: tone.fg, zIndex: 1,
                      ...(isFirst && {
                        boxShadow: `0 0 0 0 ${tone.fg}66`,
                        animation: 'feedPulse 2.2s infinite',
                        '@keyframes feedPulse': {
                          '0%':   { boxShadow: `0 0 0 0 ${tone.fg}66` },
                          '70%':  { boxShadow: `0 0 0 10px transparent` },
                          '100%': { boxShadow: `0 0 0 0 transparent` },
                        },
                      }),
                    }}><Ic size={14} /></Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: INK, lineHeight: 1.3 }}>{e.label}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                        <Typography sx={{ fontSize: '0.68rem', color: INK_MUTED }}>{timeAgo(e.time)}</Typography>
                        {e.duration && <Typography sx={{ fontSize: '0.66rem', color: GREEN, fontWeight: 700 }}>· spent {e.duration}</Typography>}
                        {e.source && <Box sx={{ fontSize: '0.62rem', fontWeight: 700, color: tone.fg, bgcolor: tone.bg, px: 0.6, py: 0.1, borderRadius: '5px' }}>{e.source}</Box>}
                      </Box>
                    </Box>
                  </Box>
                );
              })}
              <Box onClick={() => navigate('/user/inbox')} sx={{ cursor: 'pointer', mt: 1, textAlign: 'center', fontSize: '0.74rem', fontWeight: 700, color: GOLD_DEEP, '&:hover': { color: GOLD_BASE } }}>View All Activity →</Box>
            </Box>
          ) : <Collecting icon={ActivityIcon} title="No buyer activity yet" note="Buyer views, photo clicks and offers will appear here as buyers engage with this listing." />}
        </Panel>

        <Panel title="Buyer Quality Breakdown" icon={UserCheck} sx={{ minHeight: 320 }}>
          {hasEventData ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25 }}>
              <QualityTile icon={Repeat}        value={fmt(q.returningBuyers)}    label="Returning Buyers" color="#5B8DB8" soft="rgba(91,141,184,0.12)" />
              <QualityTile icon={UserCheck}     value={fmt(q.highIntentBuyers)}   label="High-Intent Buyers" color="#2E9E5B" soft="rgba(46,158,91,0.12)" />
              <QualityTile icon={Eye}           value={fmt(q.repeatViews)}        label="Repeat Views"     color="#2F6FB3" soft="rgba(47,111,179,0.1)" />
              <QualityTile icon={Clock}         value={secToMS(q.avgTimeOnPage)}  label="Avg. Time on Page" color={GOLD_DEEP} soft="rgba(217,180,95,0.16)" />
              <QualityTile icon={ImageIcon}     value={fmt(q.photoClicks)}        label="Photo Clicks"     color="#C77D3A" soft="rgba(199,125,58,0.12)" />
              <QualityTile icon={CalendarClock} value={fmt(q.showingRequests)}    label="Showings Requested" color="#2E7D49" soft="rgba(46,125,73,0.12)" />
            </Box>
          ) : <Collecting icon={UserCheck} title="No buyer data yet" note="Returning buyers, repeat views, high-intent buyers and average time-on-page will appear once buyers start visiting." />}
        </Panel>

        <Panel title="Top Buyer Locations" icon={MapIcon} sx={{ minHeight: 320 }}>
          {topLocations.length ? (
            <Box>
              <USStatesMap topLocations={topLocations} />
              <Box sx={{ mt: 0.5 }}>
                {topLocations.slice(0, 5).map((l, i) => {
                  const totalCount = topLocations.reduce((a, x) => a + x.count, 0) || 1;
                  const pct = Math.round((l.count / totalCount) * 100);
                  const tone = LOCATION_TONES[i % LOCATION_TONES.length];
                  return (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.55, borderBottom: i < Math.min(topLocations.length, 5) - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tone, flexShrink: 0 }} />
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.name}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: '0.78rem', fontWeight: 800, color: INK, flexShrink: 0, ml: 1 }}>{pct}%</Typography>
                    </Box>
                  );
                })}
              </Box>
              <Box onClick={() => navigate('/user/my-buyers')} sx={{ cursor: 'pointer', mt: 1, textAlign: 'center', fontSize: '0.74rem', fontWeight: 700, color: GOLD_DEEP, '&:hover': { color: GOLD_BASE } }}>View Full Map →</Box>
            </Box>
          ) : <Collecting icon={MapIcon} title="No location data yet" note="The cities your matched buyers are searching in will appear here." />}
        </Panel>
      </Box>

      {/* ===== ACTIVITY HEATMAP + BUYER PSYCHOLOGY (kept side by side) ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        <Panel title="Activity Heatmap" icon={Grid3x3} sx={{ minHeight: 280 }}>
          {hasHeatmap ? (
            <Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {heatmap.map((row, d) => (
                  <Box key={d} sx={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Typography sx={{ width: 30, fontSize: '0.6rem', color: INK_MUTED, fontWeight: 700, flexShrink: 0 }}>{DAYS[d]}</Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(24, 1fr)', gap: '3px', flex: 1 }}>
                      {row.map((c, h) => (
                        <Box key={h} title={`${DAYS[d]} ${h}:00 — ${c} event${c === 1 ? '' : 's'}`} sx={{ aspectRatio: '1 / 1', borderRadius: '2px', bgcolor: c > 0 ? `rgba(182,138,55,${0.16 + 0.8 * (c / maxHeat)})` : 'rgba(0,0,0,0.045)' }} />
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>
              <Box sx={{ display: 'flex', mt: 0.75, pl: '33px' }}>
                {['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p', '12a'].map((t, i, arr) => (
                  <Typography key={i} sx={{ flex: 1, fontSize: '0.56rem', color: INK_MUTED, textAlign: i === 0 ? 'left' : i === arr.length - 1 ? 'right' : 'center' }}>{t}</Typography>
                ))}
              </Box>
              {/* Low → High legend */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, justifyContent: 'flex-end' }}>
                <Typography sx={{ fontSize: '0.62rem', color: INK_MUTED, fontWeight: 600 }}>Low Activity</Typography>
                <Box sx={{ display: 'flex', gap: 0.4 }}>
                  {[0.16, 0.32, 0.5, 0.7, 0.95].map((a) => (
                    <Box key={a} sx={{ width: 14, height: 9, borderRadius: '2px', bgcolor: `rgba(182,138,55,${a})` }} />
                  ))}
                </Box>
                <Typography sx={{ fontSize: '0.62rem', color: INK_MUTED, fontWeight: 600 }}>High Activity</Typography>
              </Box>
            </Box>
          ) : <Collecting icon={Grid3x3} title="Not enough activity yet" note="The best days and times for buyer engagement will appear here as visits add up." />}
        </Panel>

        <Panel
          title="Buyer Psychology Insights"
          icon={Brain}
          sx={{ minHeight: 280 }}
          action={
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, px: 0.85, py: 0.25, borderRadius: '999px', bgcolor: 'rgba(126,87,194,0.1)', color: '#7E57C2', border: '1px solid rgba(126,87,194,0.3)', fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <Wand2 size={11} strokeWidth={2.4} /> AI Powered
            </Box>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {psychInsights.map((it, i) => {
              const tone = SEV_TONE[it.sev] || SEV_TONE.neutral;
              return (
                <Box key={i} sx={{
                  display: 'flex', alignItems: 'flex-start', gap: 1,
                  p: 1.15, borderRadius: '12px', bgcolor: tone.soft, border: `1px solid ${tone.bd}`,
                }}>
                  <Box sx={{
                    width: 9, height: 9, borderRadius: '50%', bgcolor: tone.dot, flexShrink: 0, mt: '5px',
                    boxShadow: `0 0 0 4px ${tone.dot}22`,
                  }} />
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: tone.fg, lineHeight: 1.45 }}>{it.text}</Typography>
                </Box>
              );
            })}
          </Box>
        </Panel>
      </Box>

      {/* ===== COMPARE PERFORMANCE + RECOMMENDED ACTIONS ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        <Panel title="Compare Performance" icon={Trophy} sx={{ minHeight: 240 }}>
          {portfolioComparison && portfolioComparison.propertyCount > 1 ? (
            <Box>
              <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, mb: 1.5 }}>How this property compares to your portfolio.</Typography>
              <CompareBar label="Views" value={thisPropertyMetrics?.views || 0} max={Math.max(thisPropertyMetrics?.views || 0, portfolioComparison.portfolioAvg.views, 1)} accent="#2F6FB3" />
              <CompareBar label="Email Open Rate" value={thisPropertyMetrics?.openRate || 0} max={100} accent={GREEN} format={(v) => `${v}%`} />
              <CompareBar label="Click Through Rate" value={thisPropertyMetrics?.clickRate || 0} max={100} accent="#C77D3A" format={(v) => `${v}%`} />
              <CompareBar label="Interest Score" value={thisPropertyMetrics?.interestScore || 0} max={100} accent={GOLD_BASE} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, pt: 1, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, fontWeight: 600 }}>
                  Portfolio avg.{' '}
                  <Box component="span" sx={{ color: INK, fontWeight: 800 }}>{portfolioComparison.portfolioAvg.interestScore}%</Box>
                </Typography>
              </Box>
            </Box>
          ) : <Collecting icon={Trophy} title="Add more listings to compare" note="Portfolio comparison appears once you have at least two properties." />}
        </Panel>

        <Panel title="Recommended Actions" icon={Sparkles} sx={{ minHeight: 240 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <ActionCard
              icon={Camera}
              title="Add more interior photos"
              note="Listings with 15+ photos get 2.4x more views"
              buttonLabel="Add Photos"
              onClick={() => navigate(`/user/post-property?edit=${property._id}`)}
            />
            <ActionCard
              icon={MessageSquare}
              title="Send follow-up to interested buyers"
              note={`${q.highIntentBuyers || 0} buyer${(q.highIntentBuyers || 0) === 1 ? '' : 's'} showed high interest but didn't respond`}
              buttonLabel="Send Message"
              onClick={() => navigate('/user/inbox')}
            />
            <ActionCard
              icon={Rocket}
              title="Boost this listing"
              note="Get more visibility with featured placement"
              buttonLabel="Boost Listing"
              onClick={() => navigate('/user/subscription')}
            />
          </Box>
        </Panel>
      </Box>

      {/* ===== OUTPERFORMING BANNER ===== */}
      {portfolioComparison && portfolioComparison.propertyCount > 1 && typeof portfolioComparison.outperformancePct === 'number' && (
        <Box sx={{
          mt: { xs: 1, md: 1.5 }, mb: { xs: 1, md: 2 },
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5,
          p: { xs: 1.75, md: 2 }, borderRadius: '14px',
          background: 'linear-gradient(135deg, #1B1408 0%, #2A2010 100%)',
          border: '1px solid rgba(239,213,138,0.35)',
          color: '#fff',
          boxShadow: '0 12px 28px -16px rgba(20,18,10,0.45)',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1, minWidth: 0 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: '10px', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #EFD58A, #B68A37)', color: '#1B1408', flexShrink: 0 }}>
              <Trophy size={18} strokeWidth={2.3} />
            </Box>
            <Typography sx={{ fontSize: { xs: '0.85rem', md: '0.95rem' }, fontWeight: 700, lineHeight: 1.4 }}>
              This property is outperforming{' '}
              <Box component="span" sx={{ color: GOLD_HIGHLIGHT, fontWeight: 800 }}>{portfolioComparison.outperformancePct}%</Box>
              {' '}of similar listings on OffMarket Deals
            </Typography>
          </Box>
          <Button
            onClick={() => navigate('/user/inbox')}
            endIcon={<Send size={14} />}
            sx={{
              textTransform: 'none', fontWeight: 800, fontSize: '0.85rem', color: '#1B1408',
              background: goldButtonShine, borderRadius: '10px', px: 2.25, py: 0.9,
              border: '1px solid rgba(255,235,165,0.55)',
              boxShadow: '0 8px 18px -8px rgba(143,100,30,0.6)',
              '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
            }}
          >
            Share Report with Team
          </Button>
        </Box>
      )}
      </Box>{/* /blur wrapper */}
    </Box>
  );
};

export default ExposureReport;
