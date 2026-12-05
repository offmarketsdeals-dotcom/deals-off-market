import React from 'react';
import { Box, Typography, Grid, CircularProgress } from '@mui/material';
import SearchPropertyCard from '../../components/SearchPage-Component/SearchPropertyCard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { toast } from 'react-hot-toast';
import Home2Svg from '../../assets/SVG/home2.svg';

const Watchlist = () => {
  document.title = "My Watchlist";
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
  });

  const watchlist = data?.data || [];

  // Handler to unlike (remove from watchlist)
  const handleUnlike = async (propertyId) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      toast.success('Removed from watchlist');
      refetch();
    } catch (err) {
      toast.error('Failed to remove from watchlist');
    }
    // Optionally, refetch other queries if needed
    // queryClient.invalidateQueries(['search-properties']);
  };

  // For future: handleLike (add to watchlist)
  // const handleLike = async (propertyId) => {
  //   try {
  //     await ApiService.updateWatchlist(propertyId);
  //     toast.success('Added to watchlist');
  //     refetch();
  //   } catch (err) {
  //     toast.error('Failed to add to watchlist');
  //   }
  // };

  return (
    <Box sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
      <Typography variant="h6" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        My Watchlist
      </Typography>
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Typography color="error">{error?.message || 'Failed to load watchlist.'}</Typography>
      ) : watchlist.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <img src={Home2Svg} alt="No watchlist items" style={{ width: 80, height: 80, marginBottom: 16, opacity: 0.7 }} />
          <Typography color="text.secondary" fontSize={18} sx={{ mb: 1, fontWeight: 500 }}>
            Your watchlist is empty
          </Typography>
          <Typography color="text.secondary" fontSize={14} textAlign="center">
            Start exploring properties and add them to your watchlist to see them here.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3} direction="column" alignItems="start">
          {watchlist.filter((item) => item.property).map((item) => (
            <Grid item key={item._id} xs={12}>
              <SearchPropertyCard
                property={{
                  id: item.property._id,
                  price: item.property.price,
                  userId: item.property.user,
                  sellerName: item.property.sellerName,
                  year: item.property.year,
                  isTurnKey: item.property.condition === 'Turnkey',
                  isRehab: item.property.condition === 'Needs Rehabilitation',
                  location: item.property.location?.address?.streetAddress || '',
                  rooms: item.property.bedrooms,
                  bathrooms: item.property.bathrooms,
                  area: item.property.area,
                  monthlyRent: item.property.monthlyRent || '',
                  tenantStatus: item.property.status,
                  status: item.property.status,
                  postDate: new Date(item.property.createdAt).toLocaleDateString(),
                  images: item.property.images,
                  title: item.property.title,
                }}
                isSellerPage={false}
                liked={true}
                onLike={() => handleUnlike(item.property._id)}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Watchlist; 