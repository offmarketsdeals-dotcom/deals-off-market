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

// Status badge — only ONE shows per spec, in priority order
const getMainBadge = ({
  propertyStatus,
  underContract,
  createdAt,
  viewCount,
  priceDrop,
}) => {
  if (propertyStatus === 'sold') {
    return { label: 'Sold', bg: 'linear-gradient(135deg, #B23A3A 0%, #7A1F1F 100%)' };
  }
  if (underContract) {
    return { label: 'Under Contract', bg: 'linear-gradient(135deg, #5A4FCF 0%, #312A88 100%)' };
  }
  if (priceDrop) {
    return { label: 'Price Drop', bg: 'linear-gradient(135deg, #D97706 0%, #92400E 100%)' };
  }
  if (createdAt) {
    const hoursSince = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
    if (hoursSince <= 48 && hoursSince >= 0) {
      return { label: 'Just Listed', bg: 'linear-gradient(135deg, #1B5E20 0%, #0A3E1C 100%)' };
    }
  }
  // Hot Deal — only for genuinely high-engagement listings (250+ views)
  // so it doesn't end up plastered across every card.
  if (viewCount && viewCount >= 250) {
    return { label: 'Hot Deal', bg: 'linear-gradient(135deg, #DC2626 0%, #7F1D1D 100%)' };
  }
  return null;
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
  // Real-data activity props
  propertyStatus,
  underContract,
  createdAt,
  viewCount,
  savedCount,
  priceDrop,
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
    underContract,
    createdAt,
    viewCount,
    priceDrop,
  });

  // Guest restriction: show only city/state (not exact address)
  const cityState = [city, state].filter(Boolean).join(', ');
  const displayLocation = isLoggedIn
    ? truncate(location || cityState, 32)
    : cityState || 'Off-market property';

  // Trending tagline: "Hot in [city]" if viewCount >= 50 + city present
  const isHot = viewCount >= 50 && city;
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

        {/* Bottom-row activity bar — views + saved + hot-in-city for FOMO */}
        {(viewCount > 0 || savedCount > 0 || isHot) && (
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              right: 10,
              flexWrap: 'wrap',
              alignItems: 'center',
              rowGap: 0.6,
            }}
          >
            {viewCount > 0 && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.25,
                  py: 0.4,
                  borderRadius: '999px',
                  bgcolor: 'rgba(11, 12, 13, 0.7)',
                  backdropFilter: 'blur(6px)',
                  color: GOLD_HIGHLIGHT,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  border: '1px solid rgba(239, 213, 138, 0.25)',
                }}
              >
                <Eye size={11} strokeWidth={2.4} />
                {viewCount.toLocaleString()}
              </Box>
            )}
            {savedCount > 0 && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.25,
                  py: 0.4,
                  borderRadius: '999px',
                  bgcolor: 'rgba(11, 12, 13, 0.7)',
                  backdropFilter: 'blur(6px)',
                  color: GOLD_HIGHLIGHT,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  border: '1px solid rgba(239, 213, 138, 0.25)',
                }}
              >
                <Heart size={11} strokeWidth={2.4} />
                {savedCount.toLocaleString()}
              </Box>
            )}
            {isHot && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.25,
                  py: 0.4,
                  borderRadius: '999px',
                  background:
                    'linear-gradient(135deg, rgba(220, 38, 38, 0.95) 0%, rgba(127, 29, 29, 0.95) 100%)',
                  backdropFilter: 'blur(6px)',
                  color: '#fff',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  border: '1px solid rgba(255, 200, 200, 0.3)',
                }}
              >
                <Flame size={11} strokeWidth={2.4} />
                Hot in {city}
              </Box>
            )}
          </Stack>
        )}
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
