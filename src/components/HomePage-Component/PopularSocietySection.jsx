import React from 'react';
import { Box, Container, Typography, IconButton } from '@mui/material';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import ApiService from '../../api/api_service';
import PropertyCard from './PropertyCard';
import PropertyCardSkeleton from './PropertyCardSkeleton';
import SectionHeader from './SectionHeader';

const PAGE_BG = '#F7F3E9';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const INK_MUTED = '#7C786E';

const ScrollButton = ({ direction, onClick }) => (
  <IconButton
    onClick={onClick}
    aria-label={`scroll ${direction}`}
    sx={{
      position: 'absolute',
      [direction]: { xs: -8, md: -22 },
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 2,
      width: 44,
      height: 44,
      bgcolor: '#fff',
      color: GOLD_DEEP,
      border: '1px solid rgba(182, 138, 55, 0.25)',
      boxShadow:
        '0 6px 16px -6px rgba(123, 90, 31, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
      transition: 'all 0.25s ease',
      display: { xs: 'none', sm: 'flex' },
      '&:hover': {
        bgcolor: '#fff',
        color: GOLD,
        transform: 'translateY(-50%) scale(1.06)',
        boxShadow:
          '0 12px 22px -6px rgba(123, 90, 31, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
      },
    }}
  >
    {direction === 'left' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
  </IconButton>
);

const PopularSocietySection = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['recent-popular-properties'],
    queryFn: () => ApiService.getRecentPopularProperties(),
  });
  const properties = data?.data || [];

  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
  });
  const likedPropertyIds = (watchlistData?.data || []).map(
    (item) => item.property?._id || item.property
  );

  const handleLike = async (propertyId, isLiked) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      toast.success(isLiked ? 'Removed from watchlist' : 'Added to watchlist');
      refetchWatchlist();
    } catch (err) {
      if (!(err?.status === 401 || err?.status === 403)) {
        toast.error('Failed to update watchlist');
      }
    }
  };

  const scrollRef = React.useRef(null);
  const scrollAmount = 340;
  const scrollLeft = () =>
    scrollRef.current?.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  const scrollRight = () =>
    scrollRef.current?.scrollBy({ left: scrollAmount, behavior: 'smooth' });

  return (
    <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: PAGE_BG }}>
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="Just Hit the Network"
          title="Recently Added Deals Near You"
          subtitle="Fresh off-market properties added by sellers in the last few days — first to claim wins."
          align="left"
        />

        {isLoading ? (
          <Box sx={{ display: 'flex', gap: 3, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
            {[...Array(4)].map((_, idx) => (
              <Box key={idx} sx={{ minWidth: 290, maxWidth: 290, flex: '0 0 auto' }}>
                <PropertyCardSkeleton />
              </Box>
            ))}
          </Box>
        ) : isError ? (
          <Typography color="error">{error?.message || 'Failed to load.'}</Typography>
        ) : properties.length === 0 ? (
          <Box sx={{ textAlign: 'center', minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Home size={48} color={INK_MUTED} strokeWidth={1.5} />
            <Typography sx={{ color: INK_MUTED, fontSize: 15, mt: 1 }}>No properties yet.</Typography>
          </Box>
        ) : (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <ScrollButton direction="left" onClick={scrollLeft} />
            <Box
              ref={scrollRef}
              sx={{
                display: 'flex',
                overflowX: 'auto',
                gap: 3,
                pb: 1,
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
              }}
            >
              {properties.map((property) => {
                const isLiked = likedPropertyIds.includes(property._id);
                return (
                  <Box key={property._id} sx={{ minWidth: 290, maxWidth: 290, flex: '0 0 auto' }}>
                    <PropertyCard
                      id={property._id}
                      location={property.location?.address?.streetAddress}
                      city={property.location?.address?.city}
                      state={property.location?.address?.state}
                      rooms={property.bedrooms}
                      userId={property.user}
                      bathrooms={property.bathrooms}
                      area={property.area}
                      price={property.price}
                      image={property.images?.[property.mainPhotoIndex || 0]}
                      liked={isLiked}
                      onLike={() => handleLike(property._id, isLiked)}
                      propertyStatus={property.propertyStatus}
                      createdAt={property.createdAt}
                      viewCount={property.totalViews}
                    />
                  </Box>
                );
              })}
            </Box>
            <ScrollButton direction="right" onClick={scrollRight} />
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PopularSocietySection;
