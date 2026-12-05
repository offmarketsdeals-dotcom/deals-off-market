import { Box, Typography, Button, Stack, Grid } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ConstructionIcon from '@mui/icons-material/Construction';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocationSvg from '../../assets/SVG/icon_location.svg';
import RoomSvg from '../../assets/SVG/room.svg';
import BathroomSvg from '../../assets/SVG/bathroom.svg';
import RulerSvg from '../../assets/SVG/icon_Ruler.svg';
import RentSvg from '../../assets/SVG/rent.svg';
import TentSvg from '../../assets/SVG/tent.svg';
import cardimg from "../../assets/cardimg.png"

const SearchPropertyCard = ({ property, isSellerPage, liked, onLike, onMarkAsSold, showMarkAsSold, onMarkAsActive, showMarkAsActive, onDelete, deleteLoading }) => {
  
  const navigate = useNavigate();
  // Handler for card click (navigate to detail page)
  const handleCardClick = () => {
    if (property.id) {
      navigate(`/property/${property.id}`);
    }
  };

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

  // Handler for message button
  const handleMessageClick = () => {
    if (!property.userId) {
      toast.error('Unable to start chat: User information not available');
      return;
    }

    chatMutation.mutate(property.userId);
  };

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: { xs: 'column', sm: 'row' }, 
      bgcolor: 'background.paper',
      borderRadius: 2,
      overflow: 'hidden',
      boxShadow: 3,
      width:{lg:880,xl:1100},
      gap: 1,
      cursor: 'pointer',
    }}
    onClick={handleCardClick}
    >
      <Box sx={{
        width: { xs: '100%', sm: '280px' ,xl:"350px"},
        height: { xs: '200px', sm: '250px' },
        bgcolor: 'grey.300', 
        flexShrink: 0, 
        borderRadius: 2, 
        overflow: 'hidden',
        
        '& img': {
            borderRadius: '8px 0 0 8px', 
            objectFit: 'cover',
          }
      }}>
        <img 
          src={property.images && property.images.length > 0 
            ? property.images[property.mainPhotoIndex || 0] 
            : cardimg}
          onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = "1"; e.currentTarget.src = cardimg }}
          alt="Property Image"
          style={{
            width: '100%',
            height: '100%',
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', p: 2 }}> {/* Add padding here */}

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.1 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600, mr: 1 }}>
            {(() => {
              if (property.price === 0 || property.price === '0') return '$0';
              if (property.price === undefined || property.price === null || property.price === '') return '-';
              // Remove all non-digit characters except dot (for decimals)
              const cleaned = String(property.price).replace(/[^0-9.]/g, '');
              const num = Number(cleaned);
              return !isNaN(num) && isFinite(num)
                ? `$${num.toLocaleString()}`
                : (typeof property.price === 'string' && property.price.trim() !== '' ? property.price : '-');
            })()}
          </Typography>
          {property.isTurnKey && (
            <Typography variant="body2"      icon={<ConstructionIcon />}
            sx={{ bgcolor: '#d4edda', color: '#155724', p: '2px 8px', borderRadius: 1, fontWeight: 500 }}>
              Turn Key
            </Typography>
          )}
         
          {isSellerPage && property.status === 'Active' && (
            <Typography variant="body2" sx={{ bgcolor: '#cce5ff', color: '#004085', p: '2px 8px', borderRadius: 1, fontWeight: 500, ml: 1 }}>
              Active
            </Typography>
          )}
          {isSellerPage && property.status === 'Inactive' && (
            <Typography variant="body2" sx={{ bgcolor: '#f8d7da', color: '#721c24', p: '2px 8px', borderRadius: 1, fontWeight: 500, ml: 1 }}>
              Inactive
            </Typography>
          )}
          {isSellerPage && property.status === 'Drafts' && (
            <Typography variant="body2" sx={{ bgcolor: '#e2e3e5', color: '#383d41', p: '2px 8px', borderRadius: 1, fontWeight: 500, ml: 1 }}>
              Draft
            </Typography>
          )}
        </Box>


        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}> {/* Gold color */}
          {property.title}
        </Typography>

        
        <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 2 }}>
          <img src={LocationSvg} alt="Location Icon" style={{ width: '20px', height: '18px', marginRight: '4px' }} />
          <Typography variant="body2" sx={{fontWeight:650}}>
            {property.location}
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 2, color: 'text.secondary' }}>
          <Grid item xs={6} sm={3} sx={{ display: 'flex', alignItems: 'center',gap:0.5 }}>

             <img src={RoomSvg} alt="Room Icon" style={{ width: '14px', height: '14px', marginRight: '4px' }} />
            <Typography sx={{fontSize:12}}>{property.rooms} Rooms</Typography>
          </Grid>
          <Grid item xs={6} sm={3} sx={{ display: 'flex', alignItems: 'center',gap:0.5  }}>
            
             <img src={BathroomSvg} alt="Bathroom Icon" style={{ width: '14px', height: '14px', marginRight: '4px' }} />
            <Typography sx={{fontSize:12}}>{property.bathrooms} Bath</Typography>
          </Grid>
          <Grid item xs={6} sm={3} sx={{ display: 'flex', alignItems: 'center',gap:0.5  }}>
        
             <img src={RulerSvg} alt="Area Icon" style={{ width: '14px', height: '14px', marginRight: '4px' }} />
            <Typography sx={{fontSize:12}}>{property.area} M²</Typography>
          </Grid>
          <Grid item xs={6} sm={3} sx={{ display: 'flex', alignItems: 'center',gap:0.5  }}>
        
             <img src={RentSvg} alt="Rent Icon" style={{ width: '14px', height: '14px', marginRight: '4px' }} />
            <Typography sx={{fontSize:12}}>{property.year}</Typography>
          </Grid>
           <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center',gap:0.5  }}>
            
             <img src={TentSvg} alt="Tenant Status Icon" style={{ width: '14px', height: '14px', marginRight: '4px' }} />
            <Typography sx={{fontSize:12}}>{property.tenantStatus}</Typography>
          </Grid>
        </Grid>

        {/* Contact Icons and View Listing Button */}
        <Box sx={{ display: 'flex', justifyContent: {xs:"flex-start",sm:"space-between"}, alignItems: {xs:"start",sm:"center"}, flexDirection:{xs:"column",sm:"row"} }}>
          {isSellerPage ? (
            <Stack direction="row" spacing={3} alignItems="center" sx={{ color: 'primary.main' }}>
              <Typography sx={{ fontWeight: 500, fontSize: 14 }}>Ad Posted: {property.postDate}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {/* <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: 18 }} /> */}
                {/* <Typography sx={{ fontWeight: 500, fontSize: 14 }}>Messages: 0/0</Typography> */}
              </Box>
            </Stack>
          ) : (
            <Stack direction="row" spacing={3} alignItems="center" sx={{ color: 'primary.main' }}> {/* Gold color, increased spacing, aligned items */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: chatMutation.isPending ? 'not-allowed' : 'pointer' }} onClick={chatMutation.isPending ? undefined : handleMessageClick}>
                <SmsOutlinedIcon sx={{ fontSize: 'large', opacity: chatMutation.isPending ? 0.6 : 1 }} />
                <Typography sx={{ fontWeight: 500, fontSize: 14, opacity: chatMutation.isPending ? 0.6 : 1 }}>
                  {chatMutation.isPending ? 'Opening...' : 'Message'}
                </Typography>
              </Box>
              {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <WhatsAppIcon sx={{ fontSize: 'large' }} />
                <Typography sx={{ fontWeight: 500 ,fontSize:14}}>Contact</Typography>
              </Box> */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer' }} onClick={onLike}>
                {liked ? (
                  <FavoriteIcon sx={{ fontSize: 'large', color: 'error.main' }} />
                ) : (
                <FavoriteBorderIcon sx={{ fontSize: 'large' }} />
                )}
                <Typography sx={{ fontWeight: 500,fontSize:16 }}>{liked ? 'Liked' : 'Like'}</Typography>
              </Box>
            </Stack>
          )}

          {/* View All Properties Button - Only show when not on seller page */}
          {!isSellerPage && property.userId && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Button
                variant="text"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/user-properties/${property.userId}`);
                }}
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
                View All Properties by {property.sellerName || 'This User'}
              </Button>
            </Box>
          )}

          {isSellerPage ? (
            <Box sx={{ display: 'flex', gap: 1, mt: { xs: 2, sm: 0 } }}>
              {showMarkAsSold && (
                <Button
                  variant="contained"
                  color="secondary"
                  sx={{ textTransform: 'none', bgcolor: '#C49A00', color: '#fff', '&:hover': { bgcolor: '#a17d00' } }}
                  onClick={e => { e.stopPropagation(); if (onMarkAsSold) onMarkAsSold(); }}
                >
                  Mark as Sold
                </Button>
              )}
              {showMarkAsActive && (
                <Button
                  variant="contained"
                  color="secondary"
                  sx={{ textTransform: 'none', bgcolor: '#2e7d32', color: '#fff', '&:hover': { bgcolor: '#1b5e20' } }}
                  onClick={e => { e.stopPropagation(); if (onMarkAsActive) onMarkAsActive(); }}
                >
                  Put Back On Sale
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="outlined"
                  color="error"
                  sx={{ textTransform: 'none', borderColor: '#f44336', color: '#f44336', '&:hover': { borderColor: '#d32f2f', color: '#d32f2f' } }}
                  onClick={e => { e.stopPropagation(); onDelete(); }}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? 'Deleting...' : 'Delete'}
                </Button>
              )}
              {/* Only show Edit button if property is not sold */}
              {property.status !== 'sold' && (
                <Button
                  variant="outlined"
                  color="primary"
                  sx={{ textTransform: 'none', borderColor: '#C49A00', color: '#C49A00', '&:hover': { borderColor: '#a17d00', color: '#a17d00' } }}
                  startIcon={<EditOutlinedIcon />}
                  onClick={e => { e.stopPropagation(); navigate(`/user/post-property?edit=${property.id}`); }}
                >
                  Edit
                </Button>
              )}
            </Box>
          ) : (
            <Button 
              variant="contained" 
              component={Link}
              to={`/property/${property.id}`}
              sx={{ 
                bgcolor: 'primary.main', 
                color: 'white',
                mt:{xs:2,sm:0}, 
                textTransform: 'none',
                mx:{xs:"auto", sm:0}, 
                '&:hover': { bgcolor: '#b87a00' }
              }}>
              View listing
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default SearchPropertyCard; 

