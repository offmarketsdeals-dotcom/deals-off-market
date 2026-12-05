import React from 'react';
import { Box, Typography, Button, IconButton, Stack } from '@mui/material';
import {
  Heart,
  MessageCircle,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  Eye,
  Clock,
  Flame,
  Lock,
  TrendingDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../api/api_service';
import cardImg from '../../assets/cardimg.png';

const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldButtonShine = `linear-gradient(
  90deg,
  #B68A37 0%,
  #F5DC9A 50%,
  #B68A37 100%
)`;

const formatPrice = (price) => {
  if (price === 0 || price === '0') return '$0';
  if (price === undefined || price === null || price === '') return '—';
  const cleaned = String(price).replace(/[^0-9.]/g, '');
  const num = Number(cleaned);
  return !isNaN(num) && isFinite(num)
    ? `$${num.toLocaleString()}`
    : typeof price === 'string' && price.trim() !== ''
    ? price
    : '—';
};

const truncate = (s, n = 30) => (s && s.length > n ? s.slice(0, n) + '…' : s || '');

const formatListedAgo = (createdAt) => {
  if (!createdAt) return null;
  const created = new Date(createdAt);
  const diffMs = Date.now() - created.getTime();
  if (!isFinite(diffMs) || diffMs < 0) return null;

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `Uploaded ${minutes || 1}m ago`;
  if (hours < 24) return `Uploaded ${hours}h ago`;
  if (days < 7) return `Listed ${days}d ago`;
  if (days < 30) return `Listed ${Math.floor(days / 7)}w ago`;
  return `Listed ${Math.floor(days / 30)}mo ago`;
};

// Hash a string to a non-negative int — used to deterministically pick
// among equally eligible signals so each card shows a stable but varied
// signal, instead of every card defaulting to the same one.
const hashId = (id) => {
  if (!id) return 0;
  const s = String(id);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

const hoursSince = (date) => {
  if (!date) return Infinity;
  return (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60);
};

const formatTimeAgo = (date) => {
  const h = hoursSince(date);
  if (!isFinite(h) || h < 0) return null;
  if (h < 1) return `${Math.max(1, Math.floor(h * 60))}m ago`;
  if (h < 24) return `${Math.floor(h)}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  if (d < 30) return `${Math.floor(d / 7)}w ago`;
  return `${Math.floor(d / 30)}mo ago`;
};

// Status badge — picks ONE based on the property's real status/data.
// Priority (highest → lowest): SOLD → UNDER CONTRACT → PRICE DROP →
// JUST LISTED → HOT DEAL → NEW → ACTIVE. Always returns a badge so
// cards never look "empty" the way they did before.
//
// `suppress` lets a parent section silence badges the section header
// already conveys — e.g. inside a "Most Viewed Deals" rail, HOT DEAL on
// every card is redundant noise (every card is hot by definition), and
// since the section is sorted by views, it produces an ugly red→green
// cluster from top to bottom. Skipping the redundant tier lets each
// card surface its real distinguishing signal instead (price drop,
// recency, status).
const getMainBadge = ({
  propertyStatus,
  createdAt,
  viewCount,
  priceDroppedAt,
  suppress = [],
}) => {
  const skip = (label) => suppress.includes(label);

  if (propertyStatus === 'sold') {
    return { label: 'Sold', bg: 'linear-gradient(135deg, #6B7280 0%, #374151 100%)' };
  }
  if (propertyStatus === 'under_contract') {
    return { label: 'Under Contract', bg: 'linear-gradient(135deg, #5A4FCF 0%, #312A88 100%)' };
  }
  if (!skip('Price Drop') && priceDroppedAt && hoursSince(priceDroppedAt) <= 14 * 24) {
    return { label: 'Price Drop', bg: 'linear-gradient(135deg, #D97706 0%, #92400E 100%)' };
  }
  const ageH = hoursSince(createdAt);
  if (!skip('Just Listed') && ageH <= 24) {
    return { label: 'Just Listed', bg: 'linear-gradient(135deg, #1B5E20 0%, #0A3E1C 100%)' };
  }
  if (!skip('Hot Deal') && viewCount && viewCount >= 200) {
    return { label: 'Hot Deal', bg: 'linear-gradient(135deg, #DC2626 0%, #7F1D1D 100%)' };
  }
  if (!skip('New') && ageH <= 7 * 24) {
    return { label: 'New', bg: 'linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)' };
  }
  return { label: 'Active', bg: 'linear-gradient(135deg, #047857 0%, #064E3B 100%)' };
};

// Activity signal — picks ONE based on what's most distinctive about
// this specific property. When multiple are eligible we deterministically
// pick by hashing the property id so different cards show different
// signals instead of all displaying the same one. Returns null when
// there's nothing meaningful to surface (some cards intentionally show
// no signal to keep the feed varied).
const pickActivitySignal = ({
  id,
  propertyStatus,
  createdAt,
  viewCount = 0,
  savedCount = 0,
  priceDroppedAt,
  city,
}) => {
  if (propertyStatus === 'sold') {
    return {
      text: 'Sold',
      icon: CheckCircle2,
      tone: 'mute',
    };
  }
  if (propertyStatus === 'under_contract') {
    return {
      text: 'Pending close',
      icon: CheckCircle2,
      tone: 'info',
    };
  }

  const candidates = [];

  if (priceDroppedAt && hoursSince(priceDroppedAt) <= 30 * 24) {
    const ago = formatTimeAgo(priceDroppedAt);
    candidates.push({
      text: hoursSince(priceDroppedAt) < 24 ? 'Price dropped today' : `Price dropped ${ago}`,
      icon: TrendingDown,
      tone: 'price',
    });
  }
  if (savedCount >= 3) {
    candidates.push({
      text: `${savedCount} ${savedCount === 1 ? 'buyer' : 'buyers'} saved this`,
      icon: Heart,
      tone: 'gold',
    });
  }
  if (viewCount >= 200 && city) {
    candidates.push({
      text: `Hot in ${city}`,
      icon: Flame,
      tone: 'fire',
    });
  } else if (viewCount >= 30) {
    candidates.push({
      text: `${viewCount.toLocaleString()} investors viewed`,
      icon: Eye,
      tone: 'gold',
    });
  }
  const ageH = hoursSince(createdAt);
  if (ageH <= 48) {
    candidates.push({
      text: `Listed ${formatTimeAgo(createdAt)}`,
      icon: Sparkles,
      tone: 'fresh',
    });
  } else if (ageH <= 7 * 24) {
    const days = Math.max(1, Math.floor(ageH / 24));
    candidates.push({
      text: `${days} ${days === 1 ? 'day' : 'days'} on market`,
      icon: Clock,
      tone: 'mute',
    });
  }

  if (candidates.length === 0) return null;
  // Stable per-card pick — same property always surfaces the same signal,
  // but different properties highlight different ones.
  return candidates[hashId(id) % candidates.length];
};

const SIGNAL_TONES = {
  fire: {
    bg: 'linear-gradient(135deg, rgba(220, 38, 38, 0.95) 0%, rgba(127, 29, 29, 0.95) 100%)',
    color: '#fff',
    border: '1px solid rgba(255, 200, 200, 0.3)',
  },
  price: {
    bg: 'linear-gradient(135deg, rgba(217, 119, 6, 0.95) 0%, rgba(146, 64, 14, 0.95) 100%)',
    color: '#fff',
    border: '1px solid rgba(255, 220, 165, 0.35)',
  },
  fresh: {
    bg: 'linear-gradient(135deg, rgba(27, 94, 32, 0.92) 0%, rgba(10, 62, 28, 0.92) 100%)',
    color: '#fff',
    border: '1px solid rgba(180, 235, 195, 0.3)',
  },
  gold: {
    bg: 'rgba(11, 12, 13, 0.7)',
    color: '#EFD58A',
    border: '1px solid rgba(239, 213, 138, 0.3)',
  },
  info: {
    bg: 'linear-gradient(135deg, rgba(90, 79, 207, 0.95) 0%, rgba(49, 42, 136, 0.95) 100%)',
    color: '#fff',
    border: '1px solid rgba(200, 195, 255, 0.3)',
  },
  mute: {
    bg: 'rgba(11, 12, 13, 0.7)',
    color: 'rgba(247, 243, 233, 0.85)',
    border: '1px solid rgba(247, 243, 233, 0.18)',
  },
};

const PropertyCard = ({
  id,
  location, // full street address (logged-in users)
  city, // city name (always shown, even to guests)
  state,
  rooms,
  bathrooms,
  area,
  price,
  liked = false,
  onLike,
  image,
  userId,
  // Real-data activity props (all derived from backend aggregations)
  propertyStatus,
  createdAt,
  viewCount,
  savedCount,
  priceDroppedAt,
  // Badges the parent section's header already conveys (e.g. "Most Viewed"
  // → 'Hot Deal'). Suppressing them prevents redundant stamps and the
  // ugly clustering effect when a section is sorted by that exact metric.
  suppressBadges,
}) => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const chatMutation = useMutation({
    mutationFn: (uid) => ApiService.getChatId(uid),
    onSuccess: (response) => {
      const chatId = response.data;
      if (chatId) {
        navigate(`/user/inbox?chatId=${chatId}`);
        toast.success('Chat opened');
      } else {
        toast.error('Unable to open chat. Try again.');
      }
    },
    onError: () => {
      toast.error('Failed to start chat. Try again later.');
    },
  });

  const handleLike = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
    } else if (onLike) {
      onLike();
    }
  };

  const handleMessage = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    if (!userId) {
      toast.error('User information not available');
      return;
    }
    chatMutation.mutate(userId);
  };

  const handleCardClick = () => {
    navigate(`/property/${id}`);
  };

  const handleViewDeal = (e) => {
    e.stopPropagation();
    navigate(`/property/${id}`);
  };

  const mainBadge = getMainBadge({
    propertyStatus,
    createdAt,
    viewCount,
    priceDroppedAt,
    suppress: suppressBadges,
  });

  const activitySignal = pickActivitySignal({
    id,
    propertyStatus,
    createdAt,
    viewCount,
    savedCount,
    priceDroppedAt,
    city,
  });

  // Guest restriction: show only city/state (not exact address)
  const cityState = [city, state].filter(Boolean).join(', ');
  const displayLocation = isLoggedIn
    ? truncate(location || cityState, 32)
    : cityState || 'Off-market property';

  const listedAgo = formatListedAgo(createdAt);

  return (
    <Box
      onClick={handleCardClick}
      sx={{
        width: '100%',
        maxWidth: 320,
        minWidth: 260,
        borderRadius: '16px',
        bgcolor: '#fff',
        cursor: 'pointer',
        overflow: 'hidden',
        border: '1px solid rgba(182, 138, 55, 0.15)',
        boxShadow:
          '0 4px 14px -6px rgba(123, 90, 31, 0.15), 0 2px 6px -2px rgba(20, 18, 10, 0.08)',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow:
            '0 18px 32px -10px rgba(123, 90, 31, 0.28), 0 8px 16px -4px rgba(20, 18, 10, 0.12)',
          borderColor: 'rgba(182, 138, 55, 0.35)',
          '& .pc-image': { transform: 'scale(1.05)' },
        },
      }}
    >
      {/* Image */}
      <Box
        sx={{
          position: 'relative',
          height: 220,
          overflow: 'hidden',
          background: '#1A1408',
        }}
      >
        <Box
          component="img"
          className="pc-image"
          src={image || cardImg}
          onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = "1"; e.currentTarget.src = cardImg }}
          alt="Property"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transition: 'transform 0.5s ease',
          }}
        />

        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, transparent 30%, transparent 70%, rgba(0, 0, 0, 0.4) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Main status badge — top left */}
        {mainBadge && (
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              px: 1.5,
              py: 0.5,
              borderRadius: '999px',
              background: mainBadge.bg,
              color: '#fff',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              boxShadow:
                '0 4px 10px -3px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
            }}
          >
            {mainBadge.label}
          </Box>
        )}

        {/* Heart — top right */}
        <IconButton
          onClick={handleLike}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 36,
            height: 36,
            bgcolor: 'rgba(255, 255, 255, 0.92)',
            color: liked ? '#DC2626' : INK_HEADING,
            backdropFilter: 'blur(6px)',
            transition: 'all 0.25s ease',
            '&:hover': { bgcolor: '#fff', transform: 'scale(1.08)' },
          }}
        >
          <Heart size={18} strokeWidth={2} fill={liked ? '#DC2626' : 'none'} />
        </IconButton>

        {/* Single most-relevant activity signal — chosen by pickActivitySignal
            so different cards highlight different live signals (price drop,
            saves, views, listing time, sold/pending), instead of every card
            stamping the same "Hot in city" chip. */}
        {activitySignal && (() => {
          const tone = SIGNAL_TONES[activitySignal.tone] || SIGNAL_TONES.gold;
          const Icon = activitySignal.icon;
          return (
            <Box
              sx={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.6,
                px: 1.4,
                py: 0.55,
                borderRadius: '999px',
                background: tone.bg,
                backdropFilter: 'blur(6px)',
                color: tone.color,
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.03em',
                border: tone.border,
                boxShadow: '0 4px 10px -3px rgba(0, 0, 0, 0.35)',
                maxWidth: 'calc(100% - 20px)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <Icon size={12} strokeWidth={2.4} />
              {activitySignal.text}
            </Box>
          );
        })()}
      </Box>

      {/* Content */}
      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          flexGrow: 1,
        }}
      >
        {/* Location + Listed time row */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ color: GOLD, display: 'flex', flexShrink: 0 }}>
              <MapPin size={15} strokeWidth={2.2} />
            </Box>
            <Typography
              sx={{
                fontSize: '0.92rem',
                fontWeight: 600,
                color: INK_HEADING,
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: 1,
              }}
            >
              {displayLocation}
            </Typography>
            {!isLoggedIn && (
              <Box
                title="Sign in to view exact address"
                sx={{ color: INK_MUTED, display: 'flex', flexShrink: 0 }}
              >
                <Lock size={12} strokeWidth={2.2} />
              </Box>
            )}
          </Box>
          {listedAgo && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                mt: 0.5,
                fontSize: '0.72rem',
                color: INK_MUTED,
              }}
            >
              <Clock size={11} strokeWidth={2} />
              {listedAgo}
            </Box>
          )}
        </Box>

        {/* Specs */}
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
          {(rooms || rooms === 0) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <BedDouble size={14} strokeWidth={2} color={INK_MUTED} />
              <Typography sx={{ fontSize: '0.82rem', color: INK_BODY, fontWeight: 500 }}>
                {rooms} bd
              </Typography>
            </Box>
          )}
          {(bathrooms || bathrooms === 0) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Bath size={14} strokeWidth={2} color={INK_MUTED} />
              <Typography sx={{ fontSize: '0.82rem', color: INK_BODY, fontWeight: 500 }}>
                {bathrooms} ba
              </Typography>
            </Box>
          )}
          {(area || area === 0) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Ruler size={14} strokeWidth={2} color={INK_MUTED} />
              <Typography sx={{ fontSize: '0.82rem', color: INK_BODY, fontWeight: 500 }}>
                {area} m²
              </Typography>
            </Box>
          )}
        </Stack>

        {/* Price + actions */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            mt: 'auto',
            pt: 1.25,
            borderTop: '1px solid rgba(182, 138, 55, 0.12)',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: INK_MUTED,
                lineHeight: 1,
                mb: 0.25,
              }}
            >
              Price
            </Typography>
            <Typography
              sx={{
                fontSize: '1.1rem',
                fontWeight: 800,
                color: GOLD_DEEP,
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
              }}
            >
              {formatPrice(price)}
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.75} sx={{ flexShrink: 0 }}>
            <IconButton
              onClick={handleMessage}
              size="small"
              disabled={chatMutation.isPending}
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'rgba(182, 138, 55, 0.08)',
                color: GOLD_DEEP,
                border: '1px solid rgba(182, 138, 55, 0.25)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'rgba(182, 138, 55, 0.18)',
                  borderColor: 'rgba(182, 138, 55, 0.45)',
                },
              }}
            >
              <MessageCircle size={15} strokeWidth={2} />
            </IconButton>
            <Button
              onClick={handleViewDeal}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                py: 0.85,
                px: 2,
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: '#1B1408',
                background: goldButtonShine,
                borderRadius: '999px',
                border: '1px solid rgba(255, 235, 165, 0.55)',
                boxShadow:
                  '0 6px 14px -4px rgba(143, 100, 30, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                transition: 'all 0.25s ease',
                whiteSpace: 'nowrap',
                '&:hover': {
                  background: goldButtonShine,
                  transform: 'translateY(-1px)',
                  boxShadow:
                    '0 10px 18px -4px rgba(143, 100, 30, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
                },
              }}
            >
              View Deal
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
};

export default PropertyCard;
