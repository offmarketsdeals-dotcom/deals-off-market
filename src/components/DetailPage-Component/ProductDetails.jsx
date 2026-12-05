import React from 'react';
import { Box, Typography, Stack, Avatar, Chip, Divider, Button } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import FlagIcon from '@mui/icons-material/Flag';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PropertyCard from '../HomePage-Component/PropertyCard';
import { useQuery, useMutation } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import UploadSvg from '../../assets/SVG/upload.svg';
import Home2Svg from '../../assets/SVG/home2.svg';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const ProductDetails = ({ property, onMakeOffer }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useApp();
  const user = property?.user;
  const address = property?.location?.address;
  const images = property?.images;
  const title = property?.title;
  const price = property?.price;
  const bedrooms = property?.bedrooms;
  const bathrooms = property?.bathrooms;
  const area = property?.area;
  const status = property?.status;
  const condition = property?.condition;
  const isTurnKey = condition === 'Turnkey';
  const isRehab = condition === 'Needs Rehabilitation';

  // Mutation for getting chat ID
  const chatMutation = useMutation({
    mutationFn: (params) => ApiService.getChatId(params.userId, params.propertyId),
    onSuccess: (response) => {
      const chatId = response.data;
      if (chatId) {
        navigate(`/user/inbox?chatId=${chatId}`);
        toast.success('Chat opened successfully!');
      } else {
        toast.error('Unable to create chat. Please try again.');
      }
    },
    onError: (error) => {
      console.error('Error getting chat ID:', error);
      toast.error('Failed to start chat. Please try again later.');
    }
  });

  // Handler for message button
  const handleMessageClick = () => {
    // Check if user is logged in
    if (!isAuthenticated) {
      toast.error('Sign In to send a message');
      navigate('/login');
      return;
    }

    if (!user?._id) {
      toast.error('Unable to start chat: User information not available');
      return;
    }

    // Pass both userId and propertyId to associate chat with property
    chatMutation.mutate({ userId: user._id, propertyId: property?._id });
  };

  // Fetch similar properties
  const { data: similarData, isLoading: loadingSimilar, isError: errorSimilar } = useQuery({
    queryKey: ['similar-properties', property?._id],
    queryFn: () => property?._id ? ApiService.getSimilarProperties(property._id) : Promise.resolve({ data: [] }),
    enabled: !!property?._id,
  });
  const similarProperties = similarData?.data || [];
  const similar = similarProperties[0];

  // Watchlist logic for similar properties
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    // Guests have no watchlist: skip the call instead of logging a 401.
    enabled: !!localStorage.getItem('token'),
  });
  const likedPropertyIds = (watchlistData?.data || []).map(item => item.property?._id || item.property);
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

  return (
    <Box
      sx={{
        bgcolor: '#fff',
        p: 2,
        borderRadius: 2,
        border: '1px solid #e0e0e0',
        boxShadow: '0px 1px 3px rgba(0,0,0,0.1)',
        maxWidth: 450,
        minHeight:280
      }}
    >
   
      {/* Posted By section */}
      <Typography variant="h6" color="textSecondary" fontWeight={600} mt={0}>
        Posted By
      </Typography>
      <Box mt={1} display="flex" flexDirection="column" alignItems="center">
        <Avatar
          alt={user?.name || 'User'}
          src={user?.imgUrl || user?.avatar || undefined}
          sx={{ width: 75, height: 75, mb: 1 }}
        />
        <Typography variant="subtitle2" fontWeight={500} color='#6C6C6C'>
          {user?.name || 'Unknown'}
        </Typography>
        <Box mt={1} display="flex" justifyContent="center" width="100%" flexDirection="row" gap={1.5}>
          <Button
            variant="outlined"
            startIcon={<WhatsAppIcon sx={{ color: '#25D366' }} />}
            onClick={handleMessageClick}
            disabled={chatMutation.isPending}
            sx={{
              bgcolor: '#fff',
              color: '#da9500',
              borderColor: '#da9500',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
              fontSize: 12,
              opacity: chatMutation.isPending ? 0.6 : 1,
              '&:hover': {
                bgcolor: '#fffbe6',
                borderColor: '#b87a00',
                color: '#b87a00',
              },
            }}
          >
            {chatMutation.isPending ? 'Opening...' : 'Message'}
          </Button>
          <Button
            variant="contained"
            sx={{
              bgcolor: '#C49A00',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              textTransform: 'none',
              boxShadow: 'none',
              fontSize: 12,
              '&:hover': { bgcolor: '#a17d00' }
            }}
            onClick={onMakeOffer}
          >
            Make an Offer
          </Button>
        </Box>
        
        {/* View All Properties Button */}
        <Box mt={1.5} display="flex" justifyContent="center" width="100%">
          <Button
            variant="text"
            onClick={() => navigate(`/user-properties/${user?._id}`)}
            sx={{
              color: '#da9500',
              fontWeight: 600,
              textTransform: 'none',
              fontSize: 12,
              textDecoration: 'underline',
              '&:hover': {
                color: '#6C6C6C',

                background: 'transparent',
              },
            }}
          >
            View All Properties by {user?.name || 'This User'}
          </Button>
        </Box>
      </Box>

      <Divider sx={{ my: 2, borderColor: '#969696', borderWidth: '1px' }} />

      <Typography variant="h6" color="textSecondary" fontWeight={600} mb={1} >
        More Like This
      </Typography>
      {/* Famous places nearby */}
      <Box my={1} sx={{display:"flex", flexDirection:"column", gap:3,alignItems:"center"}}>
        {loadingSimilar ? (
          <Typography>Loading...</Typography>
        ) : errorSimilar ? (
          <Typography color="error">Failed to load similar properties.</Typography>
        ) : similar ? (
          <PropertyCard 
            id={similar._id}
            isDetailPage={true}
            title={similar.title}
            price={`$${similar.price}`}
            rooms={similar.bedrooms}
            userId={similar.user}
            bathrooms={similar.bathrooms}
            area={similar.area}
            tenantStatus={similar.status}
            isTurnKey={similar.condition === 'Turnkey'}
            isRehab={similar.condition === 'Needs Rehabilitation'}
            image={similar.images[similar.mainPhotoIndex || 0]}
            location={similar.location?.address?.streetAddress || ''}
            liked={likedPropertyIds.includes(similar._id)}
            onLike={() => handleLike(similar._id, likedPropertyIds.includes(similar._id))}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3, minHeight: 120 }}>
            <img src={Home2Svg} alt="No properties" style={{ width: 60, height: 60, marginBottom: 8, opacity: 0.7 }} />
            <Typography color="text.secondary" fontSize={14}>No similar properties found.</Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ProductDetails;
