import React from "react";
import { Box, Container, Typography, IconButton } from '@mui/material';
import PropertyCard from './PropertyCard';
// import { officeProperties } from '../../data/data';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { toast } from 'react-hot-toast';
import PropertyCardSkeleton from './PropertyCardSkeleton';
import Home2Svg from '../../assets/SVG/home2.svg';

const PremiumOfficeSection = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['most-viewed-properties'],
    queryFn: () => ApiService.getMostViewedProperties(),
  });
  const properties = data?.data || [];

  // Fetch user's watchlist
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
  });
  const likedPropertyIds = (watchlistData?.data || []).map(item => item.property?._id || item.property);
  console.log('PremiumOfficeSection likedPropertyIds:', likedPropertyIds);

  // Like/unlike handler
  const handleLike = async (propertyId, isLiked) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      toast.success(isLiked ? 'Removed from watchlist' : 'Added to watchlist');
      refetchWatchlist();
    } catch (err) {
      // Only show error toast if not an auth error
      if (!(err?.status === 401 || err?.status === 403)) {
        toast.error('Failed to update watchlist');
      }
      // If auth error, do nothing (PropertyCard will redirect)
    }
  };

  // Horizontal scroll logic
  const scrollRef = React.useRef(null);
  const scrollAmount = 320;
  const handleScrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };
  const handleScrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ py: 3, bgcolor: 'background.paper' }}>
      <Container maxWidth={false} sx={{ maxWidth: { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' } }}>
        <Box sx={{ textAlign: 'left', mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
            Most Viewed Spaces in Your Area
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600 }}>
          Find flexible, fully-equipped workspaces tailored to your business needs.
          </Typography>
        </Box>
        {isLoading ? (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                overflowX: 'auto',
                gap: 3,
                pl: 1,
                pr: 1,
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
                width: '100%',
              }}
            >
              {[...Array(4)].map((_, idx) => (
                <Box key={idx} sx={{ minWidth: 270, maxWidth: 270, flex: '0 0 auto' }}>
                  <PropertyCardSkeleton />
                </Box>
              ))}
            </Box>
          </Box>
        ) : isError ? (
          <Typography color="error">{error?.message || 'Failed to load properties.'}</Typography>
        ) : properties.length === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 220 }}>
            <img src={Home2Svg} alt="No properties" style={{ width: 60, height: 60, marginBottom: 8, opacity: 0.7 }} />
            <Typography color="text.secondary" fontSize={16}>No properties found.</Typography>
          </Box>
        ) : (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <IconButton
              onClick={handleScrollLeft}
              sx={{
                position: 'absolute',
                left: { xs: -20, sm: -30, md: -40, lg: -50 },
                top: '50%',
                zIndex: 2,
                transform: 'translateY(-50%)',
                bgcolor: 'primary.main',
                color: 'white',
                width: 36,
                height: 36,
                borderRadius: 1,
                minWidth: 36,
                minHeight: 36,
                boxShadow: 'none',
                '&:hover': { bgcolor: 'primary.dark' },
                display: { xs: 'none', sm: 'flex' },
              }}
              size="large"
              aria-label="scroll left"
            >
              <ChevronLeftIcon fontSize="small" sx={{ color: 'white' }} />
            </IconButton>
            <Box
              ref={scrollRef}
              sx={{
                display: 'flex',
                overflowX: 'auto',
                gap: 3,
                pl: 1,
                pr: 1,
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
                width: '100%',
              }}
            >
              {properties.map((property) => {
                const isLiked = likedPropertyIds.includes(property._id);
                // Extract year from createdAt or yearBuilt
                let year = '';
                if (property.createdAt) {
                  year = new Date(property.createdAt).getFullYear();
                } else if (property.yearBuilt) {
                  year = property.yearBuilt;
                }
                console.log('PremiumOfficeSection PropertyCard', property._id, 'isLiked:', isLiked);
                return (
                  <Box key={property._id} sx={{ minWidth: 270, maxWidth: 270, flex: '0 0 auto' }}>
                    <PropertyCard 
                      id={property._id}
                      location={property.location?.address?.streetAddress}
                      rooms={property.bedrooms}
                      userId={property.user}
                      bathrooms={property.bathrooms}
                      area={property.area}
                      tenantStatus={property.status}
                      price={`$${property.price}`}
                      isTurnKey={property.condition === 'Turnkey'}
                      isRehab={property.condition === 'Needs Rehabilitation'}
                      image={property.images[property.mainPhotoIndex || 0]}
                      title={property.title}
                      liked={isLiked}
                      onLike={() => {
                        console.log('Like clicked for', property._id, 'currently liked:', isLiked);
                        handleLike(property._id, isLiked);
                      }}
                      year={year}
                    />
                  </Box>
                );
              })}
            </Box>
            <IconButton
              onClick={handleScrollRight}
              sx={{
                position: 'absolute',
                right: { xs: -20, sm: -30, md: -40, lg: -50 },
                top: '50%',
                zIndex: 2,
                transform: 'translateY(-50%)',
                bgcolor: 'primary.main',
                color: 'white',
                width: 36,
                height: 36,
                borderRadius: 1,
                minWidth: 36,
                minHeight: 36,
                boxShadow: 'none',
                '&:hover': { bgcolor: 'primary.dark' },
                display: { xs: 'none', sm: 'flex' },
              }}
              size="large"
              aria-label="scroll right"
            >
              <ChevronRightIcon fontSize="small" sx={{ color: 'white' }} />
            </IconButton>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PremiumOfficeSection; 