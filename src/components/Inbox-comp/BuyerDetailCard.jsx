import React from 'react';
import {
  Box, Typography, Avatar, Divider, Chip, Tooltip, Button,
  CircularProgress,
} from '@mui/material';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import SendIcon from '@mui/icons-material/Send';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HomeIcon from '@mui/icons-material/Home';
import BedIcon from '@mui/icons-material/Bed';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate } from 'react-router-dom';

const GOLD = '#C49A00';
const GOLD_LIGHT = '#EFD58A';

const BuyerDetailCard = ({ chatId }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['buyer-detail', chatId],
    queryFn: () => apiService.getBuyerDetail(chatId),
    enabled: !!chatId,
    staleTime: 60_000,
    retry: false,
  });

  const detail = data?.data || {};
  const { user, buybox, activity, isHot, property } = detail;

  const hotMutation = useMutation({
    mutationFn: () => apiService.toggleChatHot(chatId),
    onSuccess: (res) => {
      queryClient.setQueryData(['buyer-detail', chatId], (old) => {
        if (!old) return old;
        return { ...old, data: { ...old.data, isHot: res.data?.data?.isHot ?? !detail.isHot } };
      });
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ width: 280, bgcolor: '#fff', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={24} sx={{ color: GOLD }} />
      </Box>
    );
  }

  if (!user) return null;

  const locations = buybox?.locations?.map(l => l.address?.city).filter(Boolean) || [];
  const priceRange = buybox?.minPrice || buybox?.maxPrice
    ? `$${(buybox.minPrice || 0).toLocaleString()} – $${(buybox.maxPrice || 0).toLocaleString()}`
    : null;
  const propTypes = buybox?.propertyType || [];
  const viewedProps = activity?.viewedProperties || [];
  const eventSummary = activity?.eventSummary || {};
  const hasActivity = activity?.totalEvents > 0;

  return (
    <Box sx={{
      width: 280, bgcolor: '#fff', borderRadius: 2, overflowY: 'auto',
      display: 'flex', flexDirection: 'column', height: '100%',
      boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
      border: '1px solid #F0F0F0',
    }}>
      {/* Gold header banner + avatar */}
      <Box sx={{
        background: 'linear-gradient(135deg, #1A1A1A 0%, #2D2318 100%)',
        pt: 3, pb: 4, px: 2, textAlign: 'center', position: 'relative',
        borderRadius: '8px 8px 0 0',
      }}>
        <Avatar
          src={user.imgUrl}
          sx={{
            width: 64, height: 64, mx: 'auto',
            border: isHot ? '3px solid #FF5722' : `3px solid ${GOLD_LIGHT}`,
            boxShadow: isHot ? '0 0 12px rgba(255,87,34,0.3)' : '0 2px 8px rgba(0,0,0,0.2)',
          }}
        />
        <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#fff', mt: 1 }}>
          {user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Buyer'}
        </Typography>
        {user.createdAt && (
          <Typography sx={{ fontSize: 10, color: GOLD_LIGHT, mt: 0.2 }}>
            Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </Typography>
        )}
        {isHot && (
          <Chip
            icon={<LocalFireDepartmentIcon sx={{ fontSize: '0.8rem !important', color: '#FF5722 !important' }} />}
            label="Hot Buyer"
            size="small"
            sx={{
              mt: 0.8, height: 22, fontSize: '0.65rem', fontWeight: 700,
              bgcolor: 'rgba(255,87,34,0.15)', color: '#FF5722',
              '& .MuiChip-icon': { ml: 0.3 },
            }}
          />
        )}
      </Box>

      {/* Action buttons row */}
      <Box sx={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        gap: 0.8, px: 2, py: 1.5,
      }}>
        {user.phone && (
          <Tooltip title={user.phone}>
            <Button
              component="a"
              href={`tel:${user.phone}`}
              size="small"
              variant="contained"
              startIcon={<PhoneIcon sx={{ fontSize: '14px !important' }} />}
              sx={{
                bgcolor: '#2E7D32', color: '#fff', textTransform: 'none',
                fontSize: 11, fontWeight: 600, px: 1.5, py: 0.5, minWidth: 0,
                borderRadius: 5, boxShadow: '0 2px 6px rgba(46,125,50,0.3)',
                height: 32,
                '&:hover': { bgcolor: '#1B5E20' },
              }}
            >
              Call
            </Button>
          </Tooltip>
        )}
        <Tooltip title="Send a deal to this buyer">
          <Button
            size="small"
            variant="contained"
            startIcon={<SendIcon sx={{ fontSize: '14px !important' }} />}
            onClick={() => navigate('/user/post-property')}
            sx={{
              bgcolor: GOLD, color: '#fff', textTransform: 'none',
              fontSize: 11, fontWeight: 600, px: 1.5, py: 0.5, minWidth: 0,
              borderRadius: 5, boxShadow: '0 2px 6px rgba(196,154,0,0.3)',
              height: 32,
              '&:hover': { bgcolor: '#A68200' },
            }}
          >
            Send Deal
          </Button>
        </Tooltip>
        <Tooltip title={isHot ? 'Unmark Hot Buyer' : 'Mark as Hot Buyer'}>
          <Button
            size="small"
            variant={isHot ? 'contained' : 'outlined'}
            startIcon={<LocalFireDepartmentIcon sx={{ fontSize: '14px !important' }} />}
            onClick={() => hotMutation.mutate()}
            disabled={hotMutation.isPending}
            sx={{
              textTransform: 'none', fontSize: 11, fontWeight: 600,
              px: 1.5, py: 0.5, minWidth: 0, borderRadius: 5, height: 32,
              ...(isHot
                ? { bgcolor: '#FF5722', color: '#fff', boxShadow: '0 2px 6px rgba(255,87,34,0.3)', '&:hover': { bgcolor: '#E64A19' } }
                : { borderColor: '#E0E0E0', color: '#9E9E9E', '&:hover': { borderColor: '#FF5722', color: '#FF5722' } }
              ),
            }}
          >
            {isHot ? 'Hot' : 'Hot'}
          </Button>
        </Tooltip>
      </Box>

      <Divider />

      {/* Contact info */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.8 }}>
          Contact
        </Typography>
        {user.phone && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.6 }}>
            <PhoneIcon sx={{ fontSize: 14, color: GOLD }} />
            <Typography sx={{ fontSize: 12 }}>{user.phone}</Typography>
          </Box>
        )}
        {user.email && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.6 }}>
            <EmailIcon sx={{ fontSize: 14, color: GOLD }} />
            <Tooltip title={user.email}>
              <Typography sx={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </Typography>
            </Tooltip>
          </Box>
        )}
        {!user.phone && !user.email && (
          <Typography sx={{ fontSize: 11, color: 'text.disabled', fontStyle: 'italic' }}>No contact info available</Typography>
        )}
      </Box>

      <Divider />

      {/* Buy Box summary */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.8 }}>
          Buy Box
        </Typography>
        {buybox ? (
          <Box>
            {locations.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
                <LocationOnIcon sx={{ fontSize: 14, color: GOLD }} />
                <Typography sx={{ fontSize: 12 }}>{locations.join(', ')}</Typography>
              </Box>
            )}
            {priceRange && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
                <AttachMoneyIcon sx={{ fontSize: 14, color: GOLD }} />
                <Typography sx={{ fontSize: 12 }}>{priceRange}</Typography>
              </Box>
            )}
            {propTypes.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
                <HomeIcon sx={{ fontSize: 14, color: GOLD }} />
                <Typography sx={{ fontSize: 12 }}>{propTypes.join(', ')}</Typography>
              </Box>
            )}
            {(buybox.beds || buybox.bath) && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
                <BedIcon sx={{ fontSize: 14, color: GOLD }} />
                <Typography sx={{ fontSize: 12 }}>
                  {buybox.beds ? `${buybox.beds}+ beds` : ''}{buybox.beds && buybox.bath ? ', ' : ''}{buybox.bath ? `${buybox.bath}+ baths` : ''}
                </Typography>
              </Box>
            )}
            {!locations.length && !priceRange && !propTypes.length && (
              <Typography sx={{ fontSize: 11, color: 'text.disabled', fontStyle: 'italic' }}>Buy Box created but no criteria set</Typography>
            )}
          </Box>
        ) : (
          <Box sx={{
            p: 1.5, borderRadius: 1.5, bgcolor: '#FAFAFA', textAlign: 'center',
            border: '1px dashed #E0E0E0',
          }}>
            <ShoppingCartIcon sx={{ fontSize: 20, color: '#E0E0E0', mb: 0.3 }} />
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
              Buyer hasn't set up their Buy Box yet
            </Typography>
          </Box>
        )}
      </Box>

      <Divider />

      {/* Activity summary */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.8 }}>
          Activity on Your Properties
        </Typography>
        {hasActivity ? (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {eventSummary.property_view > 0 && (
              <Chip icon={<VisibilityIcon sx={{ fontSize: '0.7rem !important' }} />}
                label={`${eventSummary.property_view} views`} size="small"
                sx={{ height: 22, fontSize: '0.6rem', bgcolor: '#F3F4F6', fontWeight: 600, '& .MuiChip-icon': { ml: 0.3, color: '#6B7280' } }} />
            )}
            {eventSummary.offer_button_click > 0 && (
              <Chip label={`${eventSummary.offer_button_click} offer clicks`} size="small"
                sx={{ height: 22, fontSize: '0.6rem', bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 600 }} />
            )}
            {eventSummary.showing_request > 0 && (
              <Chip label={`${eventSummary.showing_request} showing req`} size="small"
                sx={{ height: 22, fontSize: '0.6rem', bgcolor: '#E3F2FD', color: '#1565C0', fontWeight: 600 }} />
            )}
            {eventSummary.message_sent > 0 && (
              <Chip label={`${eventSummary.message_sent} messages`} size="small"
                sx={{ height: 22, fontSize: '0.6rem', bgcolor: '#FFF8E1', color: GOLD, fontWeight: 600 }} />
            )}
          </Box>
        ) : (
          <Box sx={{
            p: 1.5, borderRadius: 1.5, bgcolor: '#FAFAFA', textAlign: 'center',
            border: '1px dashed #E0E0E0',
          }}>
            <TrendingUpPlaceholder />
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
              No tracked activity yet
            </Typography>
          </Box>
        )}
      </Box>

      {/* Viewed properties */}
      {viewedProps.length > 0 && (
        <>
          <Divider />
          <Box sx={{ px: 2, py: 1.5, flex: 1, overflowY: 'auto' }}>
            <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.8 }}>
              Viewed Properties
            </Typography>
            {viewedProps.map(p => (
              <Box
                key={p._id}
                onClick={() => navigate(`/property/${p._id}`)}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1,
                  p: 1, mb: 0.5, borderRadius: 1.5, cursor: 'pointer',
                  border: '1px solid #F5F5F5',
                  '&:hover': { bgcolor: '#FFF8E1', borderColor: GOLD_LIGHT },
                  transition: 'all 0.15s',
                }}
              >
                {p.images?.length > 0 ? (
                  <Box
                    component="img"
                    src={p.images[p.mainPhotoIndex || 0]}
                    alt=""
                    sx={{ width: 44, height: 44, borderRadius: 1, objectFit: 'cover', flexShrink: 0 }}
                  />
                ) : (
                  <Box sx={{ width: 44, height: 44, borderRadius: 1, bgcolor: '#F5F5F5', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HomeIcon sx={{ fontSize: 18, color: '#E0E0E0' }} />
                  </Box>
                )}
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{
                    fontSize: 11, fontWeight: 600,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {p.title || 'Property'}
                  </Typography>
                  {p.price && (
                    <Typography sx={{ fontSize: 10, color: GOLD, fontWeight: 600 }}>
                      ${p.price.toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
};

const TrendingUpPlaceholder = () => (
  <Box sx={{ color: '#E0E0E0', mb: 0.3 }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/>
    </svg>
  </Box>
);

export default BuyerDetailCard;
