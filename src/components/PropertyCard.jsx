import React from 'react';
import { Box, Typography, Button, IconButton } from '@mui/material';
import { Heart, MessageCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import ApiService from '../api/api_service';
import { D, outlineBtnSx, viewDealBtnSx } from '../theme/design';
import noPhoto from '../assets/no-photo.svg';
import { cityStateZip, maskPropertyForGuest } from '../utils/address';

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

// The one property card, used wherever a listing is shown as a card.
// `property` is the listing as the API returns it. `liked`/`onLike` show the save button,
// `label` is an optional line above the address (the homepage sections use it).
const PropertyCard = ({ property, liked = false, onLike, label, suppressBadges, imageHeight = 204 }) => {
  const navigate = useNavigate();
  const signedIn = Boolean(localStorage.getItem('token'));
  const p = signedIn ? property : maskPropertyForGuest(property);
  const ownerId = typeof p.user === 'string' ? p.user : p.user?._id;

  const chat = useMutation({
    mutationFn: (uid) => ApiService.getChatId(uid),
    onSuccess: (res) => (res.data ? navigate(`/user/inbox?chatId=${res.data}`) : toast.error('Unable to open chat. Try again.')),
    onError: () => toast.error('Failed to start chat. Try again later.'),
  });

  const open = () => navigate(`/property/${p._id}`);
  const stop = (fn) => (e) => {
    e.stopPropagation();
    if (!signedIn) navigate('/login');
    else fn();
  };

  // Guests see the street with the house number hidden.
  const a = p.location?.address || {};
  const cityState = signedIn ? [a.city, a.state].filter(Boolean).join(', ') : cityStateZip(a);
  const street = a.streetAddress?.split(',')[0];
  const title = street || cityState || 'Off-market property';
  const listed = p.createdAt ? formatTimeAgo(p.createdAt) : null;
  const facts = [
    p.bedrooms != null && `${p.bedrooms} bd`,
    p.bathrooms != null && `${p.bathrooms} ba`,
    p.area ? `${Number(p.area).toLocaleString()} m²` : null,
  ].filter(Boolean).join(' · ');
  const badge = getMainBadge({ propertyStatus: p.propertyStatus, createdAt: p.createdAt, viewCount: p.totalViews, priceDroppedAt: p.priceDroppedAt, suppress: suppressBadges });

  return (
    <Box
      onClick={open}
      sx={{ width: '100%', minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', textAlign: 'left', bgcolor: '#fff', border: '1px solid #E4E2E3', borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s ease', '&:hover': { borderColor: D.gold } }}
    >
      <Box sx={{ position: 'relative', height: imageHeight, flexShrink: 0, bgcolor: '#F0EDEE' }}>
        <Box
          component="img"
          src={p.images?.[p.mainPhotoIndex || 0] || noPhoto}
          onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = '1'; e.currentTarget.src = noPhoto; }}
          alt={title}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {badge && (
          <Box sx={{ position: 'absolute', top: 12, left: 12, px: 1.25, py: 0.35, borderRadius: '999px', background: badge.bg, color: '#fff', fontSize: '0.64rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {badge.label}
          </Box>
        )}
        {onLike && (
          <IconButton
            aria-label={liked ? 'Remove from saved' : 'Save property'}
            onClick={stop(onLike)}
            sx={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, bgcolor: '#fff', border: '1px solid #E4E2E3', color: liked ? '#DC2626' : '#161616', '&:hover': { bgcolor: '#fff', borderColor: D.gold } }}
          >
            <Heart size={16} fill={liked ? '#DC2626' : 'none'} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1, gap: 1.5, justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0 }}>
          {label && <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: D.goldDark, mb: 0.25 }}>{label}</Typography>}
          <Typography component="h3" noWrap title={title} sx={{ fontWeight: 700, fontSize: '1rem', color: '#161616' }}>{title}</Typography>
          {street && cityState && <Typography noWrap sx={{ fontSize: '0.82rem', color: D.muted }}>{cityState}</Typography>}
          <Typography sx={{ fontSize: '0.82rem', color: D.muted, mt: 0.5 }}>
            {[facts, listed && `Listed ${listed}`].filter(Boolean).join(' · ')}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, pt: 1.5, borderTop: '1px solid #E4E2E3' }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: '#B88932', whiteSpace: 'nowrap' }}>{formatPrice(p.price)}</Typography>
          <Box sx={{ display: 'flex', gap: 0.75, flexShrink: 0 }}>
            {ownerId && (
              <Button aria-label="Message seller" disabled={chat.isPending} onClick={stop(() => chat.mutate(ownerId))} sx={{ ...outlineBtnSx, minWidth: 36, width: 36, height: 34, p: 0 }}>
                <MessageCircle size={16} />
              </Button>
            )}
            <Button sx={viewDealBtnSx}>View Deal</Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default PropertyCard;
