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
import USStatesMap from '../../components/SellerPage-Component/USStatesMap';
import ExposureReportPDF from '../../components/SellerPage-Component/ExposureReportPDF';
import { pdf } from '@react-pdf/renderer';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler, Legend);
import ViewersTeaser from '../../components/SellerPage-Component/ViewersTeaser';
import { PropertyViewersList } from '../../components/SellerPage-Component/PropertyViewersDialog';

const PAGE_BG = '#F6F5F2';
const INK = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BASE = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN = '#2E9E5B';
const RED = '#C0392B';
const CARD_BORDER = '1px solid #E8E6E0';
const CARD_SHADOW = '0 1px 2px rgba(20,18,10,0.04)';
const formGradient = '#17181B';
const goldText = 'linear-gradient(135deg, #F6E4A8 0%, #D9B45F 45%, #B68A37 100%)';
const goldButtonShine = 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';

const DONUT_COLORS = ['#B68A37', '#E0BE6C', '#7FA876', '#C77D3A', '#5B8DB8', '#9A6FB0', '#9A8050'];
const RANGES = [{ key: '7d', label: '7D' }, { key: '30d', label: '30D' }, { key: '90d', label: '90D' }, { key: 'all', label: 'All' }];
const HEAT_RAMP = ['#F6E8BE', '#E3C373', '#C2933F', '#855E1C'];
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
  <Box sx={{ bgcolor: '#fff', borderRadius: '10px', border: CARD_BORDER, boxShadow: CARD_SHADOW, p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', ...sx }}>
    {title && (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {Icon && <Box sx={{ display: 'grid', placeItems: 'center', color: GOLD_DEEP }}><Icon size={17} strokeWidth={2} /></Box>}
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

// KPI tile: label and icon on top, the number with its change below.
const SparkKpi = ({ icon: Icon, value, label, delta, sub, wide, fmtValue = fmt }) => (
  <Box sx={{ p: 1.75, borderRadius: '10px', bgcolor: '#fff', border: CARD_BORDER, boxShadow: CARD_SHADOW, display: 'flex', flexDirection: 'column', minHeight: wide ? 82 : 104 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
      <Typography sx={{ fontSize: '0.68rem', color: INK_BODY, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</Typography>
      <Box sx={{ color: INK_MUTED, display: 'grid', placeItems: 'center' }}><Icon size={15} strokeWidth={2} /></Box>
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: wide ? 'flex-start' : 'space-between', gap: 1 }}>
      <Typography sx={{ fontWeight: 800, fontSize: '1.45rem', lineHeight: 1.1, color: INK }}>{fmtValue(value)}</Typography>
      {wide && sub && <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, fontWeight: 600 }}>{sub}</Typography>}
      <Delta value={delta} />
    </Box>
    {!wide && sub && <Typography sx={{ fontSize: '0.7rem', color: INK_MUTED, mt: 0.75, fontWeight: 500 }}>{sub}</Typography>}
  </Box>
);

// Free-plan replacement for a KPI tile. Shows the icon
// + label but blurs the value behind a lock pill — keeps the layout intact
// while teasing real data. Client direction (2026-05-24): only Views stays
// unlocked; every other metric is locked to drive VIP upgrades.
const LockedKpiTile = ({ icon: Icon, label, onUpgrade }) => (
  <Box
    onClick={onUpgrade}
    role="button"
    sx={{
      position: 'relative', p: 1.25, borderRadius: '12px',
      bgcolor: '#fff', border: '1px dashed rgba(182,138,55,0.45)',
      cursor: 'pointer', overflow: 'hidden', transition: 'all 0.2s ease',
      '&:hover': { bgcolor: 'rgba(217,180,95,0.06)', borderColor: GOLD_BASE, transform: 'translateY(-1px)' },
    }}
    title="Upgrade to VIP to unlock this metric"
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

// Free-plan replacement for a full Panel. Same chrome (white card, gold
// border, header strip) but the body is a locked teaser with Upgrade CTA.
const LockedPanelStub = ({ title, icon: Icon, note, onUpgrade, sx }) => (
  <Box sx={{ bgcolor: '#fff', borderRadius: '10px', border: CARD_BORDER, boxShadow: CARD_SHADOW, p: { xs: 2, md: 2.5 }, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', ...sx }}>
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

const QualityTile = ({ value, label }) => (
  <Box sx={{ px: 1, py: 1.5, borderRadius: '8px', border: '1px solid #F0EEE9', bgcolor: '#FAF9F7', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: INK, lineHeight: 1 }}>{value}</Typography>
    <Typography sx={{ fontSize: '0.68rem', color: INK_BODY, fontWeight: 500, mt: 0.5 }}>{label}</Typography>
  </Box>
);

// Hot Activity / Buyer Match / AI Tip: white cards, a small accent icon, and
// the action under a divider. Buyer Match is the highlighted one (gold border).
const INSIGHT_ICON = { red: '#D97706', blue: GOLD_BASE, purple: GOLD_BASE, green: GREEN };
const InsightCard = ({ tone = 'blue', icon: Ic, title, text, footer }) => (
  <Box sx={{ p: 2, borderRadius: '10px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', bgcolor: '#fff', boxShadow: CARD_SHADOW, border: tone === 'blue' ? `1.5px solid ${GOLD_BASE}` : CARD_BORDER }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
      {Ic ? <Box sx={{ display: 'grid', placeItems: 'center', color: INSIGHT_ICON[tone] }}><Ic size={15} strokeWidth={2.4} /></Box> : null}
      <Typography sx={{ fontSize: '0.88rem', fontWeight: 800, color: INK }}>{title}</Typography>
    </Box>
    <Typography sx={{ fontSize: '0.8rem', color: INK_BODY, lineHeight: 1.5, flex: 1, mb: 1.5 }}>{text}</Typography>
    {footer && <Box sx={{ borderTop: '1px solid #F0EEE9', pt: 1.25 }}>{footer}</Box>}
  </Box>
);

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
const ActionCard = ({ icon: Ic, title, note, buttonLabel, onClick, primary }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.4, borderRadius: '8px', border: '1px solid #F0EEE9', bgcolor: '#FAF9F7' }}>
    <Box sx={{ color: GOLD_BASE, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
      {Ic ? <Ic size={17} strokeWidth={2} /> : null}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography sx={{ fontSize: '0.86rem', fontWeight: 800, color: INK, lineHeight: 1.3 }}>{title}</Typography>
      <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, mt: 0.2, lineHeight: 1.4 }}>{note}</Typography>
    </Box>
    <Button onClick={onClick} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.74rem', borderRadius: '6px', px: 1.5, py: 0.55, flexShrink: 0, whiteSpace: 'nowrap',
      ...(primary ? { color: '#1B1408', background: goldButtonShine, border: '1px solid #B88932', '&:hover': { background: goldButtonShine } } : { color: INK, bgcolor: '#fff', border: '1px solid #E0DDD5', '&:hover': { bgcolor: '#FBF6E9', borderColor: GOLD_BASE } }) }}>{buttonLabel}</Button>
  </Box>
);

const ACTIVITY_ICON = {
  property_view: Eye, photo_click: ImageIcon, offer_button_click: FileSignature,
  showing_request: CalendarClock, message_sent: MessageSquare, open: MailOpen, click: MousePointerClick, message: MessageSquare,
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
    out.push({ sev: 'neutral', text: 'Buyers engage with photos but stop short of making an offer' });

  if ((q.activeLast24h || 0) >= 3)
    out.push({ sev: 'good', text: `${q.activeLast24h} buyers active in the last 24 hours — momentum is building` });

  if ((q.showingRequests || 0) > 0)
    out.push({ sev: 'good', text: `${q.showingRequests} buyer${q.showingRequests === 1 ? '' : 's'} requesting showings — schedule fast` });

  if (out.length === 0)
    out.push({ sev: 'neutral', text: 'Behavioral patterns will appear here as buyers engage with this listing' });

  return out.slice(0, 5);
};

const SEV_TONE = {
  good:    { dot: GREEN,     fg: '#1E2B22', soft: '#DFF6E7' },
  warn:    { dot: RED,       fg: '#2E1C1A', soft: '#FDE3E1' },
  neutral: { dot: '#D99A1E', fg: '#2E2715', soft: '#FDF3CB' },
};

const ctrTone = (ctr) => {
  if (ctr >= 25) return { bar: 'linear-gradient(90deg, #67BD7E 0%, #2E9E5B 100%)', chip: '#1F5A30', soft: 'rgba(46,158,91,0.14)' };
  if (ctr >= 10) return { bar: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', chip: '#7B5A1F', soft: 'rgba(217,180,95,0.18)' };
  return { bar: 'linear-gradient(90deg, #F0B7A4 0%, #D8593E 100%)', chip: '#9B2A14', soft: 'rgba(216,89,62,0.14)' };
};

const LOCATION_TONES = ['#B68A37', '#7B5A1F', '#D9B65E', '#9A8050', '#E3C373'];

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
          <Typography sx={{ fontSize: '0.86rem', color: INK_MUTED, maxWidth: 480, mb: 2.5 }}>Upgrade to VIP to see buyer activity, email performance, traffic sources, buyer quality, and smart insights for this property.</Typography>
          <Button onClick={onUpgrade} sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.95rem', color: '#1B1408', background: goldButtonShine, borderRadius: '10px', px: 3, py: 1.1, border: '1px solid rgba(184,139,56,0.7)', boxShadow: '0 10px 22px -10px rgba(143,100,30,0.55)', '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' } }}>Upgrade to VIP</Button>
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
  const [messaging, setMessaging] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['exposure', propertyId, range],
    queryFn: () => ApiService.getPropertyExposure(propertyId, range),
    keepPreviousData: true,
    enabled: !!propertyId && !previewData,
  });
  const report = previewData || data?.data;

  // Subscription gate — full report is VIP-only. previewData bypasses.
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
    staleTime: 300_000,
    enabled: !previewData,
  });
  // The server decides: below VIP it sends the headline numbers only.
  const isPremium = previewData ? previewData.__premium !== false : !report?.locked;

  const isVip = !!subData?.data?.current?.access?.viewerInsights;
  const { data: summaryData } = useQuery({ queryKey: ['exposure-summary'], queryFn: () => ApiService.getExposureSummary(), staleTime: 60_000, enabled: !previewData });
  const registeredViewers = (summaryData?.data || []).find((x) => x.propertyId === propertyId)?.registeredViewers || 0;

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
    if ((bq.photoClicks || 0) > 0 && (bq.offerClicks || 0) === 0) aiTip = 'Add interior photos to increase engagement and time on page.';
    else if ((bq.highIntentBuyers || 0) > 0) aiTip = 'Send a personal follow-up to your high-intent buyers';
    else if (kp.emailOpens?.openRate >= 40 && (kp.clicks?.value || 0) === 0) aiTip = 'High opens but no clicks — refresh the cover photo';
    else if ((kp.views?.value || 0) >= 30 && (kp.conversations?.value || 0) === 0) aiTip = 'Strong views but no messages — sharpen the deal summary';
    else if ((bq.returningBuyers || 0) >= 2) aiTip = 'Returning buyers detected — schedule a follow-up campaign';
    const ai = { tone: 'purple', icon: Wand2, title: 'AI Tip', text: aiTip };

    return [hot, top, match, ai];
  }, [report]);


  const handleMessageMatched = async () => {
    if (!window.confirm('Send this property to the buyers whose Buy Box matches it? Their contact details stay private.')) return;
    try {
      setMessaging(true);
      const res = await ApiService.sendToMatchedBuyers(propertyId);
      toast.success(res?.message || 'Sent to matching buyers through the platform');
    } catch (e) {
      toast.error(e?.response?.data?.message || e?.message || 'Could not send to matched buyers');
    } finally {
      setMessaging(false);
    }
  };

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

  // Free sellers see the full report rendered behind a blurred /
  // dimmed ghost, with a dark VIP upsell overlay on top — matches the
  // My Properties pattern the client loved. Per-section locks were removed.
  const locked = false; // kept for the (now dead) ternary branches below
  const goUpgrade = () => navigate('/user/subscription');

  const { property, kpis, badges = [], buyerMatch, topCampaigns, buyerActivity, buyerQuality, trafficSources, insights, topLocations = [], heatmap = [], thisPropertyMetrics, portfolioComparison } = report;
  const maxHeat = Math.max(1, ...heatmap.flat());
  const heatColor = (c) => HEAT_RAMP[Math.min(HEAT_RAMP.length - 1, Math.ceil((c / maxHeat) * HEAT_RAMP.length) - 1)];
  // Busiest 3-hour block, from the same counts the grid shows.
  let peak = null;
  heatmap.forEach((row, d) => {
    for (let h = 0; h < 24; h += 3) {
      const n = row.slice(h, h + 3).reduce((a, c) => a + c, 0);
      if (n > 0 && (!peak || n > peak.n)) peak = { n, d, h };
    }
  });
  const hourLabel = (h) => `${h % 12 || 12}${h % 24 < 12 ? 'a' : 'p'}`;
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
      {/* back / range / export bar (above the hero, as in the design) */}
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
          <Button startIcon={<ArrowLeft size={16} />} onClick={() => navigate('/user/properties')} sx={{ textTransform: 'none', color: INK_BODY, fontWeight: 600, fontSize: '0.85rem', p: 0.5, '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' } }}>Back to My Properties</Button>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'inline-flex', bgcolor: '#fff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', p: 0.4 }}>
              {RANGES.map((r) => (
                <Box key={r.key} onClick={() => setRange(r.key)} sx={{ px: 1.4, py: 0.5, borderRadius: '7px', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700, color: range === r.key ? '#1B1408' : INK_MUTED, background: range === r.key ? goldButtonShine : 'transparent' }}>{r.label}</Box>
              ))}
            </Box>
            {isPremium && <Button onClick={handleExport} startIcon={<Download size={15} />} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', color: INK, bgcolor: '#fff', border: '1px solid rgba(0,0,0,0.12)', borderRadius: '9px', px: 1.5, py: 0.7, '&:hover': { bgcolor: 'rgba(217,180,95,0.1)' } }}>Export Report</Button>}
          </Box>
      </Box>
      {/* ===== HERO ===== */}
      <Box sx={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: formGradient, p: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25, fontSize: '0.78rem', color: '#A8A39A', mb: 1 }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, ml: 0.25, px: 0.85, py: 0.25, borderRadius: '999px', bgcolor: property.propertyStatus === 'active' && (!property.adminStatus || property.adminStatus === 'ok') ? '#D9F2E1' : '#E9E7E2', color: property.propertyStatus === 'active' && (!property.adminStatus || property.adminStatus === 'ok') ? '#1F6B3A' : '#4A4740', fontSize: '0.7rem', fontWeight: 800, textTransform: 'capitalize' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: property.propertyStatus === 'active' && (!property.adminStatus || property.adminStatus === 'ok') ? '#2E9E5B' : '#7C786E' }} />
                {property.propertyStatus !== 'sold' && ['paused', 'rejected', 'pending'].includes(property.adminStatus) ? 'Hidden from buyers' : property.propertyStatus === 'active' ? 'Active' : property.propertyStatus === 'under_contract' ? 'Under Contract' : 'Sold'}
              </Box>
              <Box>ID: DOM-{String(property._id).slice(-6).toUpperCase()}</Box>
              <Box>·</Box>
              <Box>Listed {new Date(property.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</Box>
            </Box>
            <Typography sx={{ fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif', fontWeight: 800, fontSize: { xs: '1.55rem', md: '1.95rem' }, color: '#fff', lineHeight: 1.05, mb: 0.5 }}>{property.title}</Typography>
            {addrLine && <Typography sx={{ color: '#C9BFA8', fontSize: '0.92rem', mb: 1.25 }}>{addrLine}</Typography>}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.25 }}>
              {property.propertyType?.name && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '6px', bgcolor: '#2B2C30', fontSize: '0.74rem', color: '#F2F0EB', fontWeight: 700 }}>{property.propertyType.name}</Box>
              )}
              {property.bedrooms > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '6px', bgcolor: '#2B2C30', fontSize: '0.74rem', color: '#F2F0EB', fontWeight: 700 }}>{property.bedrooms} Bed</Box>
              )}
              {property.bathrooms > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '6px', bgcolor: '#2B2C30', fontSize: '0.74rem', color: '#F2F0EB', fontWeight: 700 }}>{property.bathrooms} Bath</Box>
              )}
              {property.area > 0 && (
                <Box sx={{ px: 1, py: 0.35, borderRadius: '6px', bgcolor: '#2B2C30', fontSize: '0.74rem', color: '#F2F0EB', fontWeight: 700 }}>{fmt(property.area)} Sq Ft</Box>
              )}
            </Box>
          </Box>

        </Box>
      </Box>

      {/* ===== KPI ROW (4 tiles) ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', md: 'repeat(4,1fr)' }, gap: 1.25, mb: 1.25 }}>
        <SparkKpi icon={Eye}      label="Property Views" value={kpis.views.value}        delta={kpis.views.deltaPct}            sub="Repeat buyer interest" />
        {isPremium ? (
          <>
            <SparkKpi icon={Send}     label="Emails Sent"    value={kpis.emailsSent.value}   delta={kpis.emailsSent.deltaPct}        sub={kpis.emailsSent.value ? null : 'No campaign sent yet'} />
            <SparkKpi icon={MailOpen} label="Email Opens"    value={kpis.emailOpens.value}   delta={kpis.emailOpens.deltaPct}       sub={`${kpis.emailOpens.openRate || 0}% open rate`} />
            <SparkKpi icon={MousePointerClick} label="Clicks" value={kpis.clicks.value}      delta={kpis.clicks.deltaPct}          sub={`${kpis.clicks.clickRate || 0}% click-through rate`} />
          </>
        ) : (
          <>
            <LockedKpiTile icon={Send} label="Emails Sent" onUpgrade={goUpgrade} />
            <LockedKpiTile icon={MailOpen} label="Email Opens" onUpgrade={goUpgrade} />
            <LockedKpiTile icon={MousePointerClick} label="Clicks" onUpgrade={goUpgrade} />
          </>
        )}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25, mb: { xs: 2, md: 2.5 } }}>
        {isPremium ? (
          <>
            <SparkKpi icon={Users}    label="Buyers Matched" value={kpis.buyersMatched.value} delta={kpis.buyersMatched.deltaPct} sub="High-intent" wide />
            <SparkKpi icon={MessageSquare} label="Conversations" value={kpis.conversations.value} delta={kpis.conversations.deltaPct} wide />
          </>
        ) : (
          <>
            <LockedKpiTile icon={Users} label="Buyers Matched" onUpgrade={goUpgrade} />
            <LockedKpiTile icon={MessageSquare} label="Conversations" onUpgrade={goUpgrade} />
          </>
        )}
      </Box>

      {/* VIP sellers contact eligible viewers right here; everyone else sees the count. */}
      {isVip && !previewData ? (
        <Panel title="Property Viewer Insights" icon={Users} sx={{ mb: { xs: 2, md: 2.5 } }}>
          <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mt: -1, mb: 1 }}>
            Registered buyers who viewed this property. Email and phone are shown for those who agreed to share them; Send Email or Send SMS appears for buyers who allow it.
          </Typography>
          <Box sx={{ mx: { xs: -2, md: -2.5 }, mb: { xs: -2, md: -2.5 }, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <PropertyViewersList propertyId={propertyId} propertyTitle={property?.title} maxHeight={420} />
          </Box>
        </Panel>
      ) : (
        <ViewersTeaser count={registeredViewers} isVip={isVip} onSee={() => navigate('/user/properties')} sx={{ mb: { xs: 2, md: 2.5 }, p: 1.5, bgcolor: '#fff', borderRadius: '10px', border: CARD_BORDER }} />
      )}

      {!isPremium && (
        <Box sx={{ textAlign: 'center', mb: 2, p: 2.5, borderRadius: '16px', bgcolor: '#fff', border: CARD_BORDER, boxShadow: CARD_SHADOW }}>
          <Typography sx={{ fontWeight: 800, color: INK, mb: 0.4 }}>Upgrade to VIP for the full report</Typography>
          <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mb: 1.5 }}>Buyer activity timeline, traffic sources, locations, heatmap and recommendations.</Typography>
          <Button onClick={goUpgrade} startIcon={<Lock size={14} />} sx={{ textTransform: 'none', fontWeight: 800, color: '#1B1408', background: goldButtonShine, borderRadius: '9px', px: 2.5, '&:hover': { background: goldButtonShine } }}>Upgrade to VIP</Button>
        </Box>
      )}
      <Box inert={!isPremium} sx={!isPremium ? { filter: 'blur(8px)', opacity: 0.45, pointerEvents: 'none', userSelect: 'none' } : undefined}>

      {/* ===== 3 INSIGHT CARDS (Hot Activity / Buyer Match / AI Tip) ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.5, mb: { xs: 2, md: 2.5 } }}>
        {reportInsights.filter((it) => it.title !== 'Top Performing').map((it, i) => {
          const nMatched = buyerMatch?.matchedCount || 0;
          const footer = it.tone === 'red'
            ? <Button onClick={() => navigate('/user/buyer-activity')} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', color: GOLD_DEEP, p: 0, minWidth: 0 }}>View Activity Log →</Button>
            : it.tone === 'blue'
              ? <Button fullWidth onClick={handleMessageMatched} disabled={messaging || nMatched === 0} sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.82rem', color: '#1B1408', background: goldButtonShine, borderRadius: '6px', py: 0.6, '&.Mui-disabled': { opacity: 0.55, color: '#1B1408' } }}>{messaging ? 'Sending…' : `Message ${nMatched} Buyer${nMatched === 1 ? '' : 's'}`}</Button>
              : <Button onClick={() => navigate(`/user/post-property?edit=${property._id}`)} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.8rem', color: GOLD_DEEP, p: 0, minWidth: 0 }} endIcon={<ImageIcon size={14} />}>Upload Photos</Button>;
          return <InsightCard key={i} tone={it.tone} icon={it.icon} title={it.title} text={it.text} footer={footer} />;
        })}
      </Box>

      {/* ===== ACTIVITY + QUALITY + LOCATIONS (with US map) ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.05fr 1.3fr 1.05fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        <Panel title="Live Buyer Activity" icon={ActivityIcon} sx={{ minHeight: 280 }} action={
          <Box sx={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.12em', color: GREEN, bgcolor: 'rgba(46,158,91,0.12)', border: '1px solid rgba(46,158,91,0.25)', px: 0.7, py: 0.2, borderRadius: '999px', textTransform: 'uppercase' }}>● Live</Box>
        }>
          {buyerActivity?.length ? (
            <Box sx={{ position: 'relative', maxHeight: 380, overflowY: 'auto', pr: 0.5, '&::-webkit-scrollbar': { width: 6 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(182,138,55,0.32)', borderRadius: 3 } }}>
              {buyerActivity.map((e, i) => {
                const Ic = ACTIVITY_ICON[e.type] || ActivityIcon;
                                return (
                  <Box key={i} sx={{ display: 'flex', gap: 1.1, py: 1.1, borderBottom: i < buyerActivity.length - 1 ? '1px solid #F0EEE9' : 'none' }}>
                    <Box sx={{ color: GOLD_BASE, flexShrink: 0, mt: '2px' }}><Ic size={14} /></Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: INK, lineHeight: 1.3 }}>{e.label}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                        <Typography sx={{ fontSize: '0.68rem', color: INK_MUTED }}>{timeAgo(e.time)}</Typography>
                        {e.duration && <Typography sx={{ fontSize: '0.66rem', color: GREEN, fontWeight: 700 }}>· spent {e.duration}</Typography>}
                        {e.source && <Box sx={{ fontSize: '0.62rem', fontWeight: 700, color: GOLD_DEEP, bgcolor: '#F8EFD8', px: 0.6, py: 0.1, borderRadius: '5px' }}>{e.source}</Box>}
                      </Box>
                    </Box>
                  </Box>
                );
              })}
              <Box onClick={() => navigate('/user/buyer-activity')} sx={{ cursor: 'pointer', mt: 1, textAlign: 'center', fontSize: '0.74rem', fontWeight: 700, color: GOLD_DEEP, '&:hover': { color: GOLD_BASE } }}>View All Activity →</Box>
            </Box>
          ) : <Collecting icon={ActivityIcon} title="No buyer activity yet" note="Buyer views, photo clicks and offers will appear here as buyers engage with this listing." />}
        </Panel>

        <Panel title="Buyer Quality Breakdown" icon={UserCheck} sx={{ minHeight: 280 }}>
          {hasEventData ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25 }}>
              <QualityTile icon={Repeat}        value={fmt(q.returningBuyers)}    label="Returning Buyers" />
              <QualityTile icon={UserCheck}     value={fmt(q.highIntentBuyers)}   label="High-Intent Buyers" />
              <QualityTile icon={Eye}           value={fmt(q.repeatViews)}        label="Repeat Views"     />
              <QualityTile icon={Clock}         value={secToMS(q.avgTimeOnPage)}  label="Avg. Time on Page" />
              <QualityTile icon={ImageIcon}     value={fmt(q.photoClicks)}        label="Photo Clicks"     />
              <QualityTile icon={CalendarClock} value={fmt(q.showingRequests)}    label="Showings Requested" />
            </Box>
          ) : <Collecting icon={UserCheck} title="No buyer data yet" note="Returning buyers, repeat views, high-intent buyers and average time-on-page will appear once buyers start visiting." />}
        </Panel>

        <Panel title="Top Buyer Locations" icon={MapIcon} sx={{ minHeight: 280 }}>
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
        <Panel title="Activity Heatmap" icon={Grid3x3} action={peak && (
          <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, fontWeight: 600, whiteSpace: 'nowrap' }}>Peak: {DAYS[peak.d]} {hourLabel(peak.h)}-{hourLabel(peak.h + 3)}</Typography>
        )}>
          {hasHeatmap ? (
            <Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {heatmap.map((row, d) => (
                  <Box key={d} sx={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Typography sx={{ width: 30, fontSize: '0.6rem', color: INK_MUTED, fontWeight: 700, flexShrink: 0 }}>{DAYS[d]}</Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(24, 1fr)', gap: '3px', flex: 1 }}>
                      {row.map((c, h) => (
                        <Box key={h} title={`${DAYS[d]} ${h}:00 — ${c} event${c === 1 ? '' : 's'}`} sx={{ height: 14, borderRadius: '3px', bgcolor: c > 0 ? heatColor(c) : '#F1F0EC' }} />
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
                  {HEAT_RAMP.map((c) => (
                    <Box key={c} sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: c }} />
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
          action={
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, px: 0.85, py: 0.25, borderRadius: '999px', bgcolor: '#F8EFD8', color: GOLD_DEEP, border: '1px solid #EBDDBE', fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <Wand2 size={11} strokeWidth={2.4} /> AI Powered
            </Box>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {psychInsights.map((it, i) => {
              const tone = SEV_TONE[it.sev] || SEV_TONE.neutral;
              return (
                <Box key={i} sx={{
                  display: 'flex', alignItems: 'flex-start', gap: 1,
                  px: 1.25, py: 0.8, borderRadius: '6px', bgcolor: tone.soft,
                }}>
                  <Box sx={{
                    width: 6, height: 6, borderRadius: '50%', bgcolor: tone.dot, flexShrink: 0, mt: '7px',
                  }} />
                  <Typography sx={{ fontSize: '0.78rem', fontWeight: 500, color: tone.fg, lineHeight: 1.5 }}>{it.text}</Typography>
                </Box>
              );
            })}
          </Box>
        </Panel>
      </Box>

      {/* ===== COMPARE PERFORMANCE + RECOMMENDED ACTIONS ===== */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' }, gap: { xs: 2, md: 2.5 }, mb: { xs: 2, md: 2.5 } }}>
        <Panel title="Compare Performance" icon={Trophy}>
          {portfolioComparison && portfolioComparison.propertyCount > 1 ? (
            <Box>
              <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, mb: 1.5 }}>How this property compares to your portfolio.</Typography>
              <CompareBar label="Views" value={thisPropertyMetrics?.views || 0} max={Math.max(thisPropertyMetrics?.views || 0, portfolioComparison.portfolioAvg.views, 1)} accent={GOLD_BASE} />
              <CompareBar label="Email Open Rate" value={thisPropertyMetrics?.openRate || 0} max={100} accent={GREEN} format={(v) => `${v}%`} />
              <CompareBar label="Click Through Rate" value={thisPropertyMetrics?.clickRate || 0} max={100} accent="#C77D3A" format={(v) => `${v}%`} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, pt: 1, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, fontWeight: 600 }}>
                  Portfolio avg.{' '}
                  <Box component="span" sx={{ color: INK, fontWeight: 800 }}>{portfolioComparison.portfolioAvg.interestScore}%</Box>
                </Typography>
              </Box>
            </Box>
          ) : <Collecting icon={Trophy} title="Add more listings to compare" note="Portfolio comparison appears once you have at least two properties." />}
        </Panel>

        <Panel title="Recommended Actions" icon={Sparkles}>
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
              primary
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

      </Box>{/* /blur wrapper */}
    </Box>
  );
};

export default ExposureReport;
