import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, IconButton, Menu, MenuItem, CircularProgress, Divider } from '@mui/material';
import {
  Eye,
  Send,
  MailOpen,
  Users,
  BarChart3,
  MoreVertical,
  CheckCircle2,
  RotateCcw,
  Trash2,
  MapPin,
  Home as HomeIcon,
  Flame,
  Lock,
  ChevronDown,
  Target,
} from 'lucide-react';
import InterestGauge, { LEVEL_COLORS } from './InterestGauge';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD_DEEP = '#7B5A1F';
const INK = '#161616';
const INK_MUTED = '#7C786E';
const goldButtonShine = 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)';

const fmt = (n) => (n ?? 0).toLocaleString('en-US');
const fmtPrice = (n) =>
  typeof n === 'number' && n > 0 ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) : null;

const timeAgo = (t) => {
  if (!t) return null;
  const mins = Math.floor((Date.now() - new Date(t).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min${mins > 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};
const activityColor = (t) => {
  if (!t) return '#B7B2A6';
  const hrs = (Date.now() - new Date(t).getTime()) / 3600000;
  if (hrs < 24) return '#2E9E5B';
  if (hrs < 24 * 7) return '#E0A12E';
  return '#B7B2A6';
};

const STATUS_STYLES = {
  active: { label: 'Active', fg: '#1F3D19', chip: 'rgba(127,168,118,0.95)', dot: '#2E5226' },
  under_contract: { label: 'Under Contract', fg: '#3A2A07', chip: 'rgba(217,180,95,0.96)', dot: '#6B4F1B' },
  sold: { label: 'Sold', fg: '#fff', chip: 'rgba(40,40,40,0.84)', dot: '#cfcfcf' },
};

// One inline stat column (icon on top, number, label, optional sub).
// Optional onClick turns the column into a tappable control (Views → who watched).
const StatCol = ({ icon: Icon, value, label, suffix = '', color, soft, sub, onClick, clickHint }) => (
  <Box
    onClick={onClick}
    title={onClick ? (clickHint || label) : undefined}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    sx={{
      flex: '1 1 0',
      minWidth: 64,
      textAlign: 'center',
      px: { xs: 0.5, md: 0.75 },
      borderRadius: '10px',
      py: 0.35,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'background-color 0.18s ease, transform 0.18s ease',
      ...(onClick
        ? {
            '&:hover': { bgcolor: soft, transform: 'translateY(-1px)' },
            '&:focus-visible': { outline: `2px solid ${color}`, outlineOffset: 2 },
          }
        : {}),
    }}
  >
    <Box sx={{ width: 30, height: 30, mx: 'auto', mb: 0.6, borderRadius: '9px', display: 'grid', placeItems: 'center', bgcolor: soft, color }}>
      <Icon size={16} strokeWidth={2.2} />
    </Box>
    <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: INK, lineHeight: 1.05 }}>
      {fmt(value)}{suffix}
    </Typography>
    <Typography sx={{ fontSize: '0.66rem', color: INK_MUTED, fontWeight: 600, whiteSpace: 'nowrap', mt: 0.2 }}>{label}</Typography>
    {sub && <Typography sx={{ fontSize: '0.62rem', color, fontWeight: 700, mt: 0.1 }}>{sub}</Typography>}
  </Box>
);

const SellerPropertyCard = ({
  property,
  stats,
  onViewReport,
  onViewViewers,
  onMarkAsSold,
  onMarkAsActive,
  onDelete,
  showMarkAsSold,
  showMarkAsActive,
  deleteLoading,
  canSend,
  isVip,
  onSend,
  sending,
  onSendMyBuyers,
  sendingMyBuyers,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);
  // Send-dropdown anchor — single secondary button "Send Deal To Buyers ▾"
  // opens a menu with both targets (matched + private). Client direction:
  // one consolidated button instead of two siblings on the card.
  const [sendAnchorEl, setSendAnchorEl] = useState(null);
  const openSendMenu = Boolean(sendAnchorEl);
  const navigate = useNavigate();

  const img = property.images?.[property.mainPhotoIndex || 0] || property.images?.[0] || '';
  const addr = property.location?.address || {};
  const line1 = property.title || addr.streetAddress || 'Untitled property';
  const line2 = [addr.city, addr.state, addr.zipCode].filter(Boolean).join(', ');
  const status = STATUS_STYLES[property.propertyStatus] || STATUS_STYLES.active;
  const listed = property.createdAt
    ? new Date(property.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;
  const price = fmtPrice(property.price);
  const arv = fmtPrice(property.arv);
  const rent = fmtPrice(property.rent);
  const tags = [property.condition, property.status].filter(Boolean);

  const s = stats || {};
  const level = s.interestLevel || 'Low';
  const levelColor = (LEVEL_COLORS[level] || LEVEL_COLORS.Low).main;
  const recent = s.recentActivity || [];

  const handleMenuAction = (fn) => () => { setAnchorEl(null); fn?.(); };

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        bgcolor: '#fff',
        borderRadius: '16px',
        border: '1px solid rgba(0,0,0,0.07)',
        boxShadow: '0 1px 2px rgba(20,18,10,0.05)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.25, md: 1.75 },
        p: { xs: 1.5, md: 1.75 },
        pl: { xs: 2, md: 2.25 },
        flexWrap: { xs: 'wrap', md: 'nowrap' },
        transition: 'box-shadow 0.24s ease, transform 0.24s ease',
        '&:hover': { boxShadow: '0 20px 42px -24px rgba(123,90,31,0.4), 0 8px 18px -12px rgba(20,18,10,0.12)', transform: 'translateY(-2px)' },
        '&::before': {
          content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px',
          background: `linear-gradient(180deg, ${levelColor}, ${levelColor}88)`,
        },
      }}
    >
      {/* image — sized to anchor the card visually (client wanted this hero-sized).
          Click jumps to the public ad page so sellers can preview their own listing. */}
      <Box
        onClick={() => property?._id && navigate(`/property/${property._id}`)}
        sx={{
          position: 'relative', width: { xs: 130, md: 200 }, height: { xs: 105, md: 150 }, flexShrink: 0,
          borderRadius: '14px', overflow: 'hidden', bgcolor: '#ECE5D6',
          border: '1px solid rgba(182,138,55,0.22)',
          cursor: 'pointer',
          transition: 'transform 0.22s ease, box-shadow 0.22s ease',
          '&:hover img': { transform: 'scale(1.04)' },
          '&:hover': { boxShadow: '0 10px 22px -8px rgba(123,90,31,0.35)' },
          '& img': { transition: 'transform 0.45s ease' },
        }}
      >
        {img ? (
          <Box component="img" src={img} alt={line1} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: 'rgba(123,90,31,0.4)' }}><HomeIcon size={40} /></Box>
        )}
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 38%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
        {price && (
          <Box sx={{ position: 'absolute', top: 7, left: 7, px: 0.9, py: 0.3, borderRadius: '7px', bgcolor: 'rgba(11,12,13,0.78)', color: GOLD_HIGHLIGHT, fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.01em' }}>{price}</Box>
        )}
        <Box sx={{ position: 'absolute', bottom: 7, left: 7, display: 'inline-flex', alignItems: 'center', gap: 0.4, px: 0.75, py: 0.25, borderRadius: '999px', bgcolor: status.chip, color: status.fg, fontSize: '0.64rem', fontWeight: 800 }}>
          <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: status.dot }} />{status.label}
        </Box>
      </Box>

      {/* address block */}
      <Box sx={{ minWidth: { xs: 140, md: 150 }, flex: { xs: '1 1 40%', md: '0 1 200px' } }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: INK, lineHeight: 1.2, mb: 0.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{line1}</Typography>
        {line2 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: INK_MUTED, mb: 0.5 }}>
            <MapPin size={12} style={{ flexShrink: 0 }} />
            <Typography sx={{ fontSize: '0.78rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{line2}</Typography>
          </Box>
        )}
        {!!tags.length && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.5 }}>
            {tags.map((t) => (
              <Box key={t} sx={{ px: 0.7, py: 0.15, borderRadius: '5px', bgcolor: 'rgba(0,0,0,0.05)', color: INK_MUTED, fontSize: '0.62rem', fontWeight: 700 }}>{t}</Box>
            ))}
          </Box>
        )}
        {(arv || rent) && (
          <Typography sx={{ fontSize: '0.7rem', color: INK_MUTED, mb: 0.2 }}>
            {arv && <Box component="span" sx={{ color: '#2F6FB3', fontWeight: 700 }}>ARV {arv}</Box>}
            {arv && rent && ' · '}
            {rent && <Box component="span" sx={{ color: '#2E7D49', fontWeight: 700 }}>Rent {rent}/mo</Box>}
          </Typography>
        )}
        {listed && <Typography sx={{ fontSize: '0.68rem', color: INK_MUTED }}>Listed {listed}</Typography>}
      </Box>

      {/* stat columns — numbers are Premium-gated: Basic sellers see them
          blurred behind a "Premium" lock pill (client: "if he is not
          subscribed he can't see the number — make it blur"). Matches the
          approved ghost-behind + lock-badge upsell pattern. */}
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', flex: { xs: '1 1 100%', md: '1 1 auto' }, order: { xs: 3, md: 0 }, borderLeft: { md: '1px solid rgba(0,0,0,0.06)' }, borderRight: { md: '1px solid rgba(0,0,0,0.06)' }, px: { md: 1.25 } }}>
        <Box
          aria-hidden={!canSend}
          sx={{
            display: 'flex', alignItems: 'center', width: '100%',
            filter: canSend ? 'none' : 'blur(6px)',
            userSelect: canSend ? 'auto' : 'none',
            pointerEvents: canSend ? 'auto' : 'none',
            transition: 'filter 0.2s ease',
          }}
        >
          <StatCol
            icon={Eye}
            value={s.views}
            label="Views"
            color="#2F6FB3"
            soft="rgba(47,111,179,0.1)"
            onClick={isVip && onViewViewers ? () => onViewViewers(property) : undefined}
            clickHint={isVip ? 'See who watched this property' : 'VIP: see who watched this property'}
          />
          <StatCol icon={Send} value={s.emailsSent} label="Email Sent" color={GOLD_DEEP} soft="rgba(217,180,95,0.16)" />
          <StatCol icon={MailOpen} value={s.opens} label="Email Opens" color="#2E9E5B" soft="rgba(46,158,91,0.12)" sub={s.emailsSent ? `${s.openRate}% rate` : null} />
          <StatCol icon={Users} value={s.buyersMatched} label="Buyers Matched" color="#7E57C2" soft="rgba(126,87,194,0.12)" />
        </Box>
        {!canSend && (
          <Box
            onClick={() => navigate('/user/subscription')}
            title="Upgrade to Premium to see buyer activity"
            sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
          >
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1.1, py: 0.5, borderRadius: '999px', bgcolor: 'rgba(27,20,8,0.92)', color: GOLD_HIGHLIGHT, fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.04em', border: '1px solid rgba(217,180,95,0.5)', boxShadow: '0 6px 16px -8px rgba(20,18,10,0.6)', whiteSpace: 'nowrap' }}>
              <Lock size={11} strokeWidth={2.6} /> Premium
            </Box>
          </Box>
        )}
      </Box>

      {/* interest gauge — also Premium-gated (buyer-interest signal). Blurred
          for Basic sellers; the "Premium" pill on the stat columns covers the
          upgrade nudge, so this just blurs without a second badge. */}
      <Box
        aria-hidden={!canSend}
        sx={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, gap: 0.4, order: { xs: 4, md: 0 },
          filter: canSend ? 'none' : 'blur(6px)',
          userSelect: canSend ? 'auto' : 'none',
          pointerEvents: canSend ? 'auto' : 'none',
          transition: 'filter 0.2s ease',
        }}
      >
        <InterestGauge score={s.interestScore || 0} level={level} size={56} stroke={5} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
          {level === 'High' && <Flame size={11} color="#D8593E" fill="#D8593E" />}
          <Typography sx={{ fontSize: '0.62rem', fontWeight: 800, color: levelColor, whiteSpace: 'nowrap' }}>{level} Interest</Typography>
        </Box>
      </Box>

      {/* last activity feed — falls back to "Listed" so a fresh property still
          reads alive instead of an empty "no activity" column */}
      <Box sx={{ width: { xs: '100%', md: 188 }, flexShrink: 0, order: { xs: 5, md: 0 }, borderLeft: { md: '1px solid rgba(0,0,0,0.06)' }, pl: { md: 1.75 } }}>
        <Typography sx={{ fontSize: '0.6rem', color: INK_MUTED, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', mb: 0.5 }}>Last Activity</Typography>
        {(() => {
          const feed = recent.length
            ? recent
            : property.createdAt
              ? [{ label: 'Listed', at: property.createdAt }]
              : [];
          if (!feed.length) {
            return <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED }}>No activity yet</Typography>;
          }
          return feed.map((a, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.55, mb: 0.45 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: activityColor(a.at), flexShrink: 0 }} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: INK, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.label}</Typography>
              </Box>
              <Typography sx={{ fontSize: '0.62rem', color: INK_MUTED, whiteSpace: 'nowrap', flexShrink: 0 }}>{timeAgo(a.at)}</Typography>
            </Box>
          ));
        })()}
      </Box>

      {/* actions */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, flexShrink: 0, order: { xs: 6, md: 0 }, ml: { xs: 'auto', md: 0 }, width: { xs: '100%', md: 190 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Button
            onClick={onViewReport}
            startIcon={<BarChart3 size={16} strokeWidth={2.3} />}
            sx={{
              flex: 1, textTransform: 'none', fontWeight: 700, fontSize: '0.82rem', color: '#1B1408', background: goldButtonShine,
              borderRadius: '9px', py: 0.85, whiteSpace: 'nowrap', border: '1px solid rgba(184,139,56,0.7)',
              boxShadow: '0 6px 14px -7px rgba(143,100,30,0.45)', '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
            }}
          >
            View Report
          </Button>
          <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ color: INK_MUTED, border: '1px solid rgba(0,0,0,0.1)', borderRadius: '8px' }}>
            {deleteLoading ? <CircularProgress size={16} /> : <MoreVertical size={16} />}
          </IconButton>
        </Box>
        {/* Consolidated Send dropdown — one secondary button opens a menu
            with both targets (Matched Buyers + My private Buyers). Client
            direction: replace the two stacked buttons with a single ▾ menu. */}
        <Button
          fullWidth
          onClick={(e) => setSendAnchorEl(e.currentTarget)}
          disabled={sending || sendingMyBuyers}
          startIcon={(sending || sendingMyBuyers) ? <CircularProgress size={13} sx={{ color: GOLD_DEEP }} /> : <Send size={14} strokeWidth={2.3} />}
          endIcon={<ChevronDown size={14} strokeWidth={2.4} />}
          title="Choose who to send this deal to"
          sx={{
            textTransform: 'none', fontWeight: 700, fontSize: '0.78rem', borderRadius: '9px', py: 0.75, px: 1.25, whiteSpace: 'nowrap', justifyContent: 'center',
            color: GOLD_DEEP, border: '1.5px solid rgba(182,138,55,0.5)', bgcolor: '#fff',
            '& .MuiButton-startIcon': { mr: 0.6 }, '& .MuiButton-endIcon': { ml: 0.5 },
            '&:hover': { bgcolor: 'rgba(217,180,95,0.1)', borderColor: GOLD_BRIGHT, color: '#1B1408' },
            '&.Mui-disabled': { opacity: 0.7 },
          }}
        >
          {(sending || sendingMyBuyers) ? 'Sending…' : 'Send Deal To Buyers'}
        </Button>
        <Menu
          anchorEl={sendAnchorEl}
          open={openSendMenu}
          onClose={() => setSendAnchorEl(null)}
          PaperProps={{ sx: { borderRadius: '12px', mt: 0.5, minWidth: 280, border: '1px solid rgba(182,138,55,0.22)', boxShadow: '0 16px 36px -16px rgba(20,18,10,0.32)' } }}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {/* Matched Buyers — subscription-gated (Premium/VIP) */}
          <MenuItem
            onClick={() => { setSendAnchorEl(null); onSend?.(); }}
            disabled={sending}
            sx={{ alignItems: 'flex-start', gap: 1.25, py: 1.25, px: 1.5, '&:hover': { bgcolor: 'rgba(217,180,95,0.08)' } }}
          >
            <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: canSend ? 'rgba(217,180,95,0.16)' : 'rgba(0,0,0,0.06)', color: canSend ? GOLD_DEEP : INK_MUTED, mt: 0.25 }}>
              {canSend ? <Target size={16} strokeWidth={2.3} /> : <Lock size={14} strokeWidth={2.4} />}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontWeight: 800, fontSize: '0.88rem', color: INK, lineHeight: 1.25 }}>
                Send to Matched Buyers
                {!canSend && <Box component="span" sx={{ ml: 0.75, fontSize: '0.6rem', fontWeight: 800, color: GOLD_DEEP, bgcolor: 'rgba(217,180,95,0.16)', px: 0.6, py: 0.15, borderRadius: '999px', letterSpacing: '0.06em' }}>PREMIUM</Box>}
              </Typography>
              <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, mt: 0.3, whiteSpace: 'normal', lineHeight: 1.4 }}>
                Automatically send this property only to buyers matched by the Buy Box engine.
              </Typography>
            </Box>
          </MenuItem>
          <Divider sx={{ my: 0.25 }} />
          {/* My Buyers — owner's private list (no gate) */}
          <MenuItem
            onClick={() => { setSendAnchorEl(null); onSendMyBuyers?.(); }}
            disabled={sendingMyBuyers}
            sx={{ alignItems: 'flex-start', gap: 1.25, py: 1.25, px: 1.5, '&:hover': { bgcolor: 'rgba(217,180,95,0.08)' } }}
          >
            <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: '8px', display: 'grid', placeItems: 'center', bgcolor: canSend ? 'rgba(217,180,95,0.16)' : 'rgba(0,0,0,0.06)', color: canSend ? GOLD_DEEP : INK_MUTED, mt: 0.25 }}>
              {canSend ? <Users size={16} strokeWidth={2.3} /> : <Lock size={14} strokeWidth={2.4} />}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontWeight: 800, fontSize: '0.88rem', color: INK, lineHeight: 1.25 }}>
                Send to My Buyers
                {!canSend && <Box component="span" sx={{ ml: 0.75, fontSize: '0.6rem', fontWeight: 800, color: GOLD_DEEP, bgcolor: 'rgba(217,180,95,0.16)', px: 0.6, py: 0.15, borderRadius: '999px', letterSpacing: '0.06em' }}>PREMIUM</Box>}
              </Typography>
              <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, mt: 0.3, whiteSpace: 'normal', lineHeight: 1.4 }}>
                Send this property only to your private buyer list.
              </Typography>
            </Box>
          </MenuItem>
        </Menu>
        <Menu anchorEl={anchorEl} open={openMenu} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { borderRadius: '10px', mt: 0.5 } }}>
          {showMarkAsSold && (
            <MenuItem onClick={handleMenuAction(onMarkAsSold)} sx={{ fontSize: '0.88rem', gap: 1 }}><CheckCircle2 size={16} /> Mark as Sold</MenuItem>
          )}
          {showMarkAsActive && (
            <MenuItem onClick={handleMenuAction(onMarkAsActive)} sx={{ fontSize: '0.88rem', gap: 1 }}><RotateCcw size={16} /> Mark as Active</MenuItem>
          )}
          {(showMarkAsSold || showMarkAsActive) && <Divider sx={{ my: 0.5 }} />}
          <MenuItem onClick={handleMenuAction(onDelete)} sx={{ fontSize: '0.88rem', gap: 1, color: '#C0392B' }}><Trash2 size={16} /> Delete</MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default SellerPropertyCard;
