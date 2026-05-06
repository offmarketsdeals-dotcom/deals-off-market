import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  IconButton,
  Stack,
  Chip
} from '@mui/material';
import { toast } from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ConstructionIcon from '@mui/icons-material/Construction';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import cardImg from '../../assets/cardimg.png';
import roomIcon from '../../assets/SVG/room.svg';
import bathroomIcon from '../../assets/SVG/bathroom.svg';
import rulerIcon from '../../assets/SVG/icon_Ruler.svg';
import rentIcon from '../../assets/SVG/rent.svg';
import tentIcon from '../../assets/SVG/tent.svg';
import locationIcon from '../../assets/SVG/icon_location.svg';
import { useNavigate } from 'react-router-dom';


const PropertyCard = ({ 
  id,
  location,
  rooms,
  bathrooms,
  area,
  monthlyRent,
  tenantStatus,
  price,
  isTurnKey = false,
  isRehab = false,
  isDetailPage,
  liked = false,
  onLike,
  year,
  image,
  userId
}) => {
  const navigate = useNavigate();

  // Helper to limit location to 20 characters with ellipsis
  const getLimitedLocation = (loc) => {
    if (!loc) return '';
    if (loc.length <= 20) return loc;
    return loc.slice(0, 20) + '...';
  };

  // Check if user is logged in
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  // Mutation for getting chat ID
  const chatMutation = useMutation({
    mutationFn: (userId) => ApiService.getChatId(userId),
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

  // Handler for Like/Watchlist (auth required)
  const handleLike = (e) => {
    e.stopPropagation();
    if (!isLoggedIn && !isDetailPage) {
      navigate('/login');
    } else if (onLike) {
      onLike();
    }
  };

  // Handler for WhatsApp/Chat button
  const handleWhatsAppClick = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (!userId) {
      toast.error('Unable to start chat: User information not available');
      return;
    }

    chatMutation.mutate(userId);
  };

  // Handler for Get Access Now (no auth required)
  const handleGetAccess = (e) => {
    e.stopPropagation();
    navigate(`/property/${id}`);
  };

  // Handler for card click (navigate to detail page)
  const handleCardClick = () => {
    navigate(`/property/${id}`);
  };

  console.log('PropertyCard price:', price);

  return (
    <Card 
      sx={{ maxWidth: 270, borderRadius: 4, boxShadow: 3, minWidth:270, cursor: 'pointer' }}
      onClick={handleCardClick}
    >
      <Box position="relative">
        <CardMedia
          component="img"
          height={isDetailPage ? 120 : 280}
          image={image || cardImg}
          alt="Property"
          sx={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
        />
        <Box position="absolute" top={12} left={12} display="flex" gap={1}>
          <IconButton
            sx={{
              backgroundColor: 'primary.main',
              color: '#fff',
              borderRadius:1,
              '&:hover': { backgroundColor: 'primary.dark' }
            }}
            size="small"
            onClick={handleLike}
          >
            {liked ? (
              <FavoriteIcon sx={{fontSize:20, color: 'error.main'}} />
            ) : (
              <FavoriteBorderIcon sx={{fontSize:20}} />
            )}
          </IconButton>
        </Box>
        <Box position="absolute" top={12} right={12}>
          <IconButton
            sx={{
              backgroundColor: 'primary.main',
              color: '#fff',
              borderRadius:1,
              '&:hover': { backgroundColor: 'primary.dark' },
              opacity: chatMutation.isPending ? 0.6 : 1
            }}
            size="small"
            onClick={handleWhatsAppClick}
            disabled={chatMutation.isPending}
          >
            <WhatsAppIcon sx={{fontSize:20}} />
          </IconButton>
        </Box>
        <Box position="absolute" bottom={8} left={8} display="flex" gap={1}>
          {isTurnKey && (
            <Chip
              icon={<CheckCircleIcon />}
              label="Turn Key"
              size="small"
              sx={{
                bgcolor: '#80C72380',
                borderRadius:2,
                color: 'white',
                '& .MuiChip-icon': { color: 'white' },
                fontSize: '0.75rem'
              }}
            />
          )}
          {isRehab && (
            <Chip
              icon={<ConstructionIcon />}
              label="Rehab"
              size="small"
              sx={{
                bgcolor: '#C728234D',
                color: 'white',
                borderRadius:2,
                '& .MuiChip-icon': { color: 'white' },
                fontSize: '0.75rem'
              }}
            />
          )}
        </Box>
      </Box>

      <CardContent sx={{backgroundColor:"secondary.main"}}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Typography  fontWeight={600} sx={{ display: 'flex', alignItems: 'center', color: '#000',fontSize:15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
          <Box component="img" src={locationIcon} sx={{ width: '1rem', height: '1.1rem', display: 'flex', alignItems: 'center',mr:1,mb:0.4 }} /> 
          {getLimitedLocation(location)}
          </Typography>
        </Box>

        <Box display="flex" flexWrap="wrap" alignItems="center" gap={1.5} mt={1} mb={1} ml={0.3}>
          <Stack direction="row" alignItems="center" spacing={0.6} sx={{ display: 'flex', alignItems: 'center' }}>
            <Box component="img" src={roomIcon} sx={{ width: '0.9rem', height: '0.9rem', display: 'flex', alignItems: 'center' }} /> 
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight:500 }}>{rooms} Rooms</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.6} sx={{ display: 'flex', alignItems: 'center' }}>
            <Box component="img" src={bathroomIcon} sx={{ width: '0.9rem', height: '0.9rem', display: 'flex', alignItems: 'center' }} /> 
            <Typography variant="caption" sx={{ color: 'text.secondary',fontWeight:500 }}>{bathrooms} Bath</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.6} sx={{ display: 'flex', alignItems: 'center' }}>
            <Box component="img" src={rulerIcon} sx={{ width: '0.9rem', height: '0.9rem', display: 'flex', alignItems: 'center' }} /> 
            <Typography variant="caption" sx={{ color: 'text.secondary',fontWeight:500 }}>{area} m²</Typography>
          </Stack>
        </Box>

        <Box display="flex" flexWrap="wrap" alignItems="center" gap={1.5} ml={0.2}>
          {/* <Stack direction="row" alignItems="center" spacing={0.5} sx={{ display: 'flex', alignItems: 'center' }}> */}
            {/* <Box component="img" src={rentIcon} sx={{ width: '0.9rem', height: '0.9rem', display: 'flex', alignItems: 'center' }} />  */}
            {/* <Typography variant="caption" fontSize={12} sx={{ color: 'text.secondary',fontWeight:500 }}>{year}</Typography> */}
          {/* </Stack> */}
          {year && (
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ display: 'flex', alignItems: 'center', height: '24px', minHeight: '24px' }}>
              <CalendarMonthIcon sx={{ fontSize: '1rem', color: 'text.secondary', verticalAlign: 'middle', mb: '2px' }} />
              <Typography variant="caption" fontSize={12} sx={{ color: 'text.secondary', fontWeight: 500, display: 'flex', alignItems: 'center', lineHeight: 1, ml: 0.2 }}>
                {year}
              </Typography>
            </Stack>
          )}
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2,gap:1 ,backgroundColor:"secondary.main"}}>
        <Typography fontWeight="bold" sx={{fontSize:14}}>
          {(() => {
            if (price === 0 || price === '0') return '$0';
            if (price === undefined || price === null || price === '') return '-';
            // Remove all non-digit characters except dot (for decimals)
            const cleaned = String(price).replace(/[^0-9.]/g, '');
            const num = Number(cleaned);
            return !isNaN(num) && isFinite(num)
              ? `$${num.toLocaleString()}`
              : (typeof price === 'string' && price.trim() !== '' ? price : '-');
          })()}
        </Typography>
        <Button onClick={handleGetAccess} variant="contained" bgcolor="primary.main" sx={{ borderRadius: 2, fontSize: '0.7rem',color:"#fff" }}>
          Get Access Now
        </Button>
      </CardActions>
    </Card>
  );
};

export default PropertyCard;
