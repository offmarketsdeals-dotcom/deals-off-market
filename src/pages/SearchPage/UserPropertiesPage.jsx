import { Box, Container, Typography, Button, Grid } from '@mui/material';
import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../../layouts/Navbar';
import SearchPropertyCard from '../../components/SearchPage-Component/SearchPropertyCard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { toast } from 'react-hot-toast';
import Loader from '../../components/HomePage-Component/Loader';
import Home2Svg from '../../assets/SVG/home2.svg';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

const UserPropertiesPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const status = searchParams.get('status') || 'active';

  // Define responsive maxWidth for containers
  const containerMaxWidth = { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' };

  // Fetch user properties
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['user-properties', userId, page, limit, status],
    queryFn: () => ApiService.getPropertiesByUser(userId, { page, limit, status }),
    enabled: !!userId,
    keepPreviousData: true,
  });

  const properties = data?.data || [];
  const meta = data?.meta || { count: 0, pages: 1 };

  // Seller's display name — the listing's `user` is populated with { name }
  // by the backend, so read it from the first property. Falls back to a
  // neutral label only when there are no listings to read it from.
  const sellerName =
    properties.find((p) => p?.user?.name)?.user?.name || 'This Seller';

  // Fetch user's watchlist for like functionality
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    // Guests have no watchlist: skip the call instead of logging a 401.
    enabled: !!localStorage.getItem('token'),
  });

  const likedPropertyIds = (watchlistData?.data || []).map(item => item.property?._id || item.property);

  // Like handler
  const handleLike = async (propertyId) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      if (likedPropertyIds.includes(propertyId)) {
        toast.success('Removed from watchlist');
      } else {
        toast.success('Added to watchlist');
      }
      refetchWatchlist();
    } catch (err) {
      if (!(err?.status === 401 || err?.status === 403)) {
        toast.error('Failed to update watchlist');
      }
    }
  };

  // Pagination
  const handlePageChange = (newPage) => {
    setSearchParams({
      ...Object.fromEntries(searchParams.entries()),
      page: newPage,
    });
  };

  // Status filter
  const handleStatusChange = (newStatus) => {
    setSearchParams({
      page: 1,
      limit,
      status: newStatus,
    });
  };

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [page, status]);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader message="Loading properties..." />
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={{ minHeight: 400, color: 'red', textAlign: 'center' }}>
        {error?.message || 'Failed to load properties.'}
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Header Section */}
      <Box sx={{ pt: { xs: 1, sm: 5 }, pb: 0, bgcolor: 'background.paper', height: 130 }}>
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          <Box sx={{ mb: { xs: 2, sm: 2 } }}>
            {/* Back Button and Title */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate(-1)}
                  sx={{
                    textTransform: 'none',
                    color: '#da9500',
                    borderColor: '#da9500',
                    '&:hover': { borderColor: '#B68A37' }
                  }}
                >
                  Back
                </Button>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0, fontSize: { xs: 24, sm: 30 } }}>
                  Properties by {sellerName}
                </Typography>
              </Box>

              {/* Results Count */}
              <Typography 
                variant="body1" 
                color="primary.main"
                sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}
              >
                ({meta.count} results)
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Status Filter Section */}
      <Box sx={{ bgcolor: '#D9D9D9', py: 2 }}>
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
            <Button
              variant={status === 'active' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => handleStatusChange('active')}
              sx={{
                textTransform: 'none',
                color: status === 'active' ? '#161616' : 'text.primary',
                borderColor: '#888',
                background: status === 'active' ? 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)' : 'transparent',
                '&:hover': {
                  background: status === 'active' ? 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)' : 'transparent',
                }
              }}
            >
              Active Properties
            </Button>
            <Button
              variant={status === 'sold' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => handleStatusChange('sold')}
              sx={{
                textTransform: 'none',
                color: status === 'sold' ? '#161616' : 'text.primary',
                borderColor: '#888',
                background: status === 'sold' ? 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)' : 'transparent',
                '&:hover': {
                  background: status === 'sold' ? 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)' : 'transparent',
                }
              }}
            >
              Sold Properties
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Properties List Section */}
      <Box sx={{ pb: 2, bgcolor: '#D9D9D9' }}>
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Properties Grid */}
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 400 }}>
              {properties.length === 0 ? (
                <Box sx={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  py: 8
                }}>
                  <img src={Home2Svg} alt="No properties" style={{ width: 60, height: 60, marginBottom: 8, opacity: 0.7 }} />
                  <Typography color="text.secondary" fontSize={16}>
                    No {status} properties found for this user.
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={3} alignItems="center" justifyContent="center">
                  {properties.map((property) => (
                    <Grid item xs={12} key={property._id}>
                      <SearchPropertyCard
                        property={{
                          id: property._id,
                          price: property.price,
                          year: property.year,
                          isTurnKey: property.condition === 'Turnkey',
                          isRehab: property.condition === 'Needs Rehabilitation',
                          location: property.location?.address?.streetAddress || '',
                          rooms: property.bedrooms,
                          userId: property.user,
                          bathrooms: property.bathrooms,
                          area: property.area,
                          monthlyRent: property.monthlyRent || '',
                          tenantStatus: property.status,
                          status: property.status,
                          postDate: new Date(property.createdAt).toLocaleDateString(),
                          images: property.images,
                          title: property.title,
                          sellerName,
                        }}
                        liked={likedPropertyIds.includes(property._id)}
                        onLike={() => handleLike(property._id)}
                      />
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>

            {/* Pagination Controls */}
            {meta.pages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, minHeight: 40 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                  disabled={page === 1}
                  sx={{ mr: 2, minHeight: 32, px: 2, py: 0.5, fontSize: 14 }}
                >
                  Previous
                </Button>
                <Typography sx={{ alignSelf: 'center', mx: 2, fontSize: 15 }}>
                  Page {page} of {meta.pages}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handlePageChange(Math.min(meta.pages, page + 1))}
                  disabled={page === meta.pages}
                  sx={{ ml: 2, minHeight: 32, px: 2, py: 0.5, fontSize: 14 }}
                >
                  Next
                </Button>
              </Box>
            )}
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default UserPropertiesPage;
