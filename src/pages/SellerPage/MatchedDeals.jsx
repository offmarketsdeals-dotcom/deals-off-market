import React from 'react';
import { Box, Typography, Button, CircularProgress, Grid } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../api/api_service';
import SearchPropertyCard from '../../components/SearchPage-Component/SearchPropertyCard';
import {
  GOLD, PAGE_BG, INK_HEADING, INK_MUTED, goldButtonSx, sectionEyebrowSx,
} from '../../theme/gold';

const LINE = 'rgba(182, 138, 55, 0.15)';

const MatchedDeals = () => {
  document.title = 'Matched Deals';
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['buybox-matches', 'full'],
    queryFn: () => ApiService.getBuyboxMatches(48),
    retry: false,
  });

  const payload = data?.data || {};
  const properties = payload.properties || [];
  const newCount = payload.newCount ?? 0;
  const count = payload.count ?? 0;

  return (
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100%', width: '100%', px: { xs: 1.5, sm: 3, md: 4 }, py: { xs: 2.5, sm: 3.5 } }}>
      <Button
        onClick={() => navigate('/user')}
        startIcon={<ArrowBackIcon />}
        sx={{ textTransform: 'none', fontWeight: 700, color: INK_MUTED, mb: 2, px: 0, '&:hover': { bgcolor: 'transparent', color: GOLD } }}
      >
        Back to Dashboard
      </Button>

      <Box sx={{ mb: 3 }}>
        <Typography sx={{ ...sectionEyebrowSx, color: GOLD, mb: 0.75, display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <AutoAwesomeIcon sx={{ fontSize: 14 }} /> Buy Box Matches
        </Typography>
        <Typography sx={{
          fontFamily: '"Sora", sans-serif', fontWeight: 800, fontSize: { xs: 22, sm: 28 },
          color: INK_HEADING, letterSpacing: '-0.025em',
        }}>
          New Properties Matching My Buy Box
        </Typography>
        <Typography sx={{ fontSize: 14, color: INK_MUTED, mt: 0.75 }}>
          {isLoading
            ? 'Finding deals that match your criteria…'
            : count === 0
              ? 'No active matched deals right now.'
              : `${newCount} new · ${count} total matching active deal${count === 1 ? '' : 's'}`}
        </Typography>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: GOLD }} />
        </Box>
      ) : isError ? (
        <Box sx={{ textAlign: 'center', py: 6, color: 'error.main' }}>
          {error?.message || 'Failed to load matched deals.'}
        </Box>
      ) : properties.length === 0 ? (
        <Box sx={{
          textAlign: 'center', py: 6, px: 2, bgcolor: '#fff', borderRadius: 3,
          border: `1px solid ${LINE}`,
        }}>
          <Typography sx={{ fontWeight: 700, fontSize: 16, color: INK_HEADING, mb: 1 }}>
            No matches yet
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: INK_MUTED, mb: 2.5, maxWidth: 420, mx: 'auto' }}>
            Update your Buy Box criteria or check back soon — new off-market deals are posted regularly.
          </Typography>
          <Button onClick={() => navigate('/user/buy-box')} sx={{ ...goldButtonSx, mr: 1 }}>
            Edit Buy Box
          </Button>
          <Button onClick={() => navigate('/search')} sx={{ textTransform: 'none', fontWeight: 700, color: GOLD, ml: 1 }}>
            Browse All Deals
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2.5}>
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
                  monthlyRent: property.monthlyRent || property.rent || '',
                  tenantStatus: property.status,
                  status: property.status,
                  postDate: property.createdAt ? new Date(property.createdAt).toLocaleDateString() : '',
                  images: property.images,
                  title: property.title,
                }}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default MatchedDeals;
