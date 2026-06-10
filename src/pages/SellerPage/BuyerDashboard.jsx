import React from 'react';
import { Box, Typography, Button, CircularProgress } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import AddHomeWorkIcon from '@mui/icons-material/AddHomeWork';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';

// Shared premium palette — one gold accent over ink/graphite neutrals.
const GOLD = '#C49A00';
const GOLD_SOFT = '#FBF6E6';
const INK = '#0F172A';
const INK2 = '#475467';
const MUTED = '#98A2B3';
const LINE = '#ECEEF2';
const PAGE_BG = '#F6F7F9';

const Card = ({ children, sx }) => (
  <Box sx={{ bgcolor: '#fff', borderRadius: 2.5, border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.04)', ...sx }}>
    {children}
  </Box>
);

const SectionHead = ({ icon, title, right }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.75 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15 }}>
      <Box sx={{ width: 30, height: 30, borderRadius: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'center', color: GOLD, bgcolor: GOLD_SOFT, '& svg': { fontSize: 17 } }}>
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: INK, letterSpacing: '-0.01em' }}>{title}</Typography>
    </Box>
    {right}
  </Box>
);

// Buy-box locations can be plain strings, flat objects ({ city, state,
// country }) OR Google-Places-shaped ({ address: { city, state, country } }).
// Always resolve to a clean string label — never return the object itself,
// or React throws "Objects are not valid as a React child".
const locationLabel = (loc) => {
  if (!loc) return '';
  if (typeof loc === 'string') return loc;
  const a = (loc.address && typeof loc.address === 'object') ? loc.address : loc;
  if (a.city && a.state) return `${a.city}, ${a.state}`;
  return a.city || a.state || a.country || loc.name || loc.label || loc.formatted_address || loc.description || '';
};

const BuyerDashboard = () => {
  document.title = 'Dashboard';
  const navigate = useNavigate();
  const { user } = useApp();
  const firstName = (user?.name || user?.firstName || 'there').split(' ')[0];

  const { data: buyBoxData, isLoading: bbLoading } = useQuery({
    queryKey: ['my-buybox'],
    queryFn: () => ApiService.getMyBoxBuy(),
    retry: false,
  });
  const { data: watchData, isLoading: wlLoading } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    retry: false,
  });

  const buyBox = buyBoxData?.data || null;
  const watchlist = watchData?.data || [];

  const propertyTypes = buyBox
    ? (Array.isArray(buyBox.propertyType) ? buyBox.propertyType : buyBox.propertyType ? [buyBox.propertyType] : [])
    : [];
  const locations = (buyBox?.locations || []).map(locationLabel).filter(Boolean);
  const hasBuyBox = buyBox && (buyBox.minPrice || buyBox.maxPrice || propertyTypes.length || locations.length);

  const priceRange = (() => {
    if (!buyBox) return null;
    const min = buyBox.minPrice ? `$${Number(buyBox.minPrice).toLocaleString()}` : null;
    const max = buyBox.maxPrice ? `$${Number(buyBox.maxPrice).toLocaleString()}` : null;
    if (min && max) return `${min} – ${max}`;
    if (max) return `Up to ${max}`;
    if (min) return `${min}+`;
    return null;
  })();

  const Chip = ({ children }) => (
    <Box sx={{ px: 1.1, py: 0.4, borderRadius: 999, bgcolor: GOLD_SOFT, color: '#8A6D00', fontSize: 11.5, fontWeight: 700 }}>
      {children}
    </Box>
  );

  return (
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100%', width: '100%', maxWidth: '100%', overflowX: 'hidden', px: { xs: 1.5, sm: 3, md: 4 }, py: { xs: 2.5, sm: 3.5 } }}>
      {/* Welcome banner */}
      <Box sx={{
        position: 'relative', overflow: 'hidden', borderRadius: 3, mb: 3,
        p: { xs: 2.75, sm: 4 },
        background: 'linear-gradient(120deg, #14130F 0%, #2A2110 58%, #1A1408 100%)',
      }}>
        <Box sx={{ position: 'absolute', top: -50, right: -30, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,154,0,0.30) 0%, transparent 70%)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 23, sm: 30 }, color: '#fff', letterSpacing: '-0.025em', lineHeight: 1.1 }}>
              Welcome back, {firstName}
            </Typography>
            <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', mt: 0.85, maxWidth: 460 }}>
              Discover off-market investment deals matched to your Buy Box — before they hit the open market.
            </Typography>
          </Box>
          <Button
            onClick={() => navigate('/search')}
            endIcon={<ArrowForwardIcon />}
            sx={{ textTransform: 'none', fontWeight: 800, fontSize: 14, color: '#1B1408', bgcolor: GOLD, borderRadius: 999, px: 3, py: 1.1, flexShrink: 0, boxShadow: '0 10px 24px -10px rgba(196,154,0,0.7)', '&:hover': { bgcolor: '#D9B45F' } }}
          >
            Browse Deals
          </Button>
        </Box>
      </Box>

      {/* Two columns: Buy Box + Watchlist */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.25fr' }, gap: 2.5, mb: 3, alignItems: 'start' }}>
        {/* Buy Box summary */}
        <Card sx={{ p: 2.5 }}>
          <SectionHead
            icon={<ShoppingCartIcon />}
            title="Your Buy Box"
            right={hasBuyBox ? (
              <Button onClick={() => navigate('/user/buy-box')} startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12, color: GOLD, minWidth: 0, '&:hover': { bgcolor: GOLD_SOFT } }}>
                Edit
              </Button>
            ) : null}
          />
          {bbLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={24} sx={{ color: GOLD }} /></Box>
          ) : hasBuyBox ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              {priceRange && (
                <Box>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: MUTED, letterSpacing: '0.06em', textTransform: 'uppercase', mb: 0.5 }}>Price Range</Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 800, color: INK, letterSpacing: '-0.02em' }}>{priceRange}</Typography>
                </Box>
              )}
              {locations.length > 0 && (
                <Box>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: MUTED, letterSpacing: '0.06em', textTransform: 'uppercase', mb: 0.65 }}>Locations</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.65 }}>
                    {locations.slice(0, 6).map((l, i) => (
                      <Box key={i} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.35, px: 1, py: 0.4, borderRadius: 1.5, bgcolor: '#F4F5F7', color: INK2, fontSize: 11.5, fontWeight: 600 }}>
                        <PlaceOutlinedIcon sx={{ fontSize: 13, color: GOLD }} />{l}
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
              {propertyTypes.length > 0 && (
                <Box>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: MUTED, letterSpacing: '0.06em', textTransform: 'uppercase', mb: 0.65 }}>Property Types</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.65 }}>
                    {propertyTypes.map((t, i) => <Chip key={i}>{t}</Chip>)}
                  </Box>
                </Box>
              )}
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 2.5 }}>
              <Box sx={{ width: 52, height: 52, borderRadius: '50%', bgcolor: GOLD_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 1.5 }}>
                <ShoppingCartIcon sx={{ color: GOLD, fontSize: 26 }} />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: INK, mb: 0.5 }}>Set up your Buy Box</Typography>
              <Typography sx={{ fontSize: 12.5, color: INK2, mb: 2, maxWidth: 280, mx: 'auto' }}>
                Tell us your investment criteria and we'll match you with off-market deals automatically.
              </Typography>
              <Button onClick={() => navigate('/user/buy-box')}
                sx={{ textTransform: 'none', fontWeight: 700, fontSize: 13, color: '#fff', bgcolor: GOLD, borderRadius: 2, px: 2.5, py: 0.85, '&:hover': { bgcolor: '#A68200' } }}>
                Create Buy Box
              </Button>
            </Box>
          )}
        </Card>

        {/* Saved / Watchlist preview */}
        <Card sx={{ p: 2.5 }}>
          <SectionHead
            icon={<FavoriteBorderIcon />}
            title="Saved Properties"
            right={watchlist.length > 0 ? (
              <Button onClick={() => navigate('/user/watchlist')}
                sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12, color: GOLD, minWidth: 0, '&:hover': { bgcolor: GOLD_SOFT } }}>
                View all
              </Button>
            ) : null}
          />
          {wlLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={24} sx={{ color: GOLD }} /></Box>
          ) : watchlist.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 2.5 }}>
              <Box sx={{ width: 52, height: 52, borderRadius: '50%', bgcolor: '#F4F5F7', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 1.5 }}>
                <FavoriteBorderIcon sx={{ color: MUTED, fontSize: 26 }} />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: INK, mb: 0.5 }}>No saved deals yet</Typography>
              <Typography sx={{ fontSize: 12.5, color: INK2, mb: 2, maxWidth: 300, mx: 'auto' }}>
                Browse the marketplace and tap the heart on any deal to save it here.
              </Typography>
              <Button onClick={() => navigate('/search')} startIcon={<SearchIcon sx={{ fontSize: 17 }} />}
                sx={{ textTransform: 'none', fontWeight: 700, fontSize: 13, color: INK2, bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: 2, px: 2.5, py: 0.85, '&:hover': { bgcolor: GOLD_SOFT, borderColor: GOLD, color: GOLD } }}>
                Browse Deals
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {watchlist.slice(0, 4).map((item) => {
                const p = item.property || {};
                const img = p.images?.[p.mainPhotoIndex || 0] || p.images?.[0];
                return (
                  <Box key={item._id} onClick={() => p._id && navigate(`/property/${p._id}`)}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1, borderRadius: 2, border: `1px solid ${LINE}`, cursor: 'pointer', '&:hover': { borderColor: GOLD, bgcolor: '#FFFDF6' } }}>
                    {img ? (
                      <Box component="img" src={img} alt="" sx={{ width: 56, height: 56, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ width: 56, height: 56, borderRadius: 1.5, bgcolor: '#F4F5F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <HomeWorkIcon sx={{ color: '#CBD2DC', fontSize: 24 }} />
                      </Box>
                    )}
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 700, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title || p.location?.address?.streetAddress || 'Property'}
                      </Typography>
                      {p.location?.address && (
                        <Typography sx={{ fontSize: 11.5, color: INK2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.location.address.city || p.location.address.streetAddress}
                        </Typography>
                      )}
                      {p.price != null && (
                        <Typography sx={{ fontSize: 12.5, color: GOLD, fontWeight: 800, mt: 0.2 }}>${Number(p.price).toLocaleString()}</Typography>
                      )}
                    </Box>
                    <ArrowForwardIcon sx={{ fontSize: 17, color: MUTED, flexShrink: 0 }} />
                  </Box>
                );
              })}
            </Box>
          )}
        </Card>
      </Box>

      {/* Become a seller — post a property to unlock seller tools */}
      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
        borderRadius: 3, p: { xs: 2.25, sm: 3 },
        bgcolor: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 52, height: 52, borderRadius: 2.5, bgcolor: GOLD_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AddHomeWorkIcon sx={{ fontSize: 26, color: GOLD }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 16.5, color: INK, letterSpacing: '-0.01em' }}>Have a property to sell?</Typography>
            <Typography sx={{ fontSize: 13, color: INK2, mt: 0.35, maxWidth: 520 }}>
              Post your first deal to unlock the full seller suite — buyer activity analytics, your private buyer CRM, and matched-buyer email blasts.
            </Typography>
          </Box>
        </Box>
        <Button
          onClick={() => navigate('/user/post-property')}
          endIcon={<ArrowForwardIcon />}
          sx={{ textTransform: 'none', fontWeight: 800, fontSize: 13.5, color: '#fff', bgcolor: INK, borderRadius: 999, px: 3, py: 1.05, flexShrink: 0, '&:hover': { bgcolor: '#000' } }}
        >
          Post a Property
        </Button>
      </Box>
    </Box>
  );
};

export default BuyerDashboard;
