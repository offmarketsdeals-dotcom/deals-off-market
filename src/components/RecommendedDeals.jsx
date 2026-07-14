import React from 'react';
import { Box, Typography, Button, CircularProgress, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import ApiService from '../api/api_service';
import SearchPropertyCard from './SearchPage-Component/SearchPropertyCard';
import {
  GOLD, GOLD_DEEP, PAGE_BG, goldCard, goldButtonSx, goldOutlineButtonSx,
  sectionEyebrowSx, INK_HEADING, INK_MUTED,
} from '../theme/gold';

const toCardProperty = (property) => ({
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
});

/**
 * Lists live deals that match the user's saved Buy Box criteria.
 */
const RecommendedDeals = ({ limit = 6, sx = {} }) => {
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['buybox-matches', 'recommended', limit],
    queryFn: () => ApiService.getBuyboxMatches(limit),
    retry: false,
    staleTime: 60 * 1000,
  });

  const payload = data?.data || {};
  const properties = payload.properties || [];
  const count = payload.count ?? properties.length;
  const newCount = payload.newCount ?? 0;

  if (!isLoading && payload.hasBuyBox === false) {
    return (
      <Box sx={{ ...goldCard, p: { xs: 2.5, md: 3 }, ...sx }}>
        <Typography sx={{ ...sectionEyebrowSx, color: GOLD, mb: 0.75 }}>Recommended Deals</Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: INK_HEADING, mb: 0.75 }}>
          Properties matched to your Buy Box
        </Typography>
        <Typography sx={{ fontSize: '0.9rem', color: INK_MUTED, mb: 2, maxWidth: 480 }}>
          Save your Buy Box criteria above to automatically see off-market deals that fit what you&apos;re buying.
        </Typography>
        <Button
          onClick={() => document.getElementById('buybox-criteria')?.scrollIntoView({ behavior: 'smooth' })}
          sx={{ ...goldOutlineButtonSx, borderRadius: 2 }}
        >
          Set up Buy Box
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ ...sx }}>
      <Box sx={{
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        flexWrap: 'wrap',
        mb: 2.25,
      }}>
        <Box>
          <Typography sx={{
            ...sectionEyebrowSx,
            color: GOLD,
            mb: 0.6,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.6,
          }}>
            <Sparkles size={13} /> Recommended Deals
          </Typography>
          <Typography sx={{
            fontWeight: 800,
            fontSize: { xs: '1.25rem', md: '1.4rem' },
            color: INK_HEADING,
            letterSpacing: '-0.02em',
          }}>
            Deals matching your Buy Box
          </Typography>
          <Typography sx={{ fontSize: '0.88rem', color: INK_MUTED, mt: 0.4 }}>
            {isLoading
              ? 'Finding properties that match your criteria…'
              : count === 0
                ? 'No matching active deals right now — check back soon.'
                : `${newCount} new · ${count} total match${count === 1 ? '' : 'es'} based on your preferences`}
          </Typography>
        </Box>
        {count > 0 && (
          <Button
            onClick={() => navigate('/user/matched-deals')}
            sx={{ ...goldOutlineButtonSx, borderRadius: 2, flexShrink: 0 }}
          >
            View all matches
          </Button>
        )}
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress sx={{ color: GOLD }} />
        </Box>
      ) : isError ? (
        <Box sx={{ ...goldCard, p: 3, textAlign: 'center' }}>
          <Typography sx={{ color: INK_MUTED }}>
            Couldn&apos;t load recommended deals. Please try again shortly.
          </Typography>
        </Box>
      ) : properties.length === 0 ? (
        <Box sx={{
          ...goldCard,
          p: { xs: 3, md: 4 },
          textAlign: 'center',
          bgcolor: PAGE_BG,
        }}>
          <Box sx={{
            width: 52, height: 52, borderRadius: '50%', mx: 'auto', mb: 1.5,
            display: 'grid', placeItems: 'center',
            bgcolor: 'rgba(182,138,55,0.12)', color: GOLD_DEEP,
          }}>
            <Sparkles size={22} />
          </Box>
          <Typography sx={{ fontWeight: 800, color: INK_HEADING, mb: 0.5 }}>
            No recommended deals yet
          </Typography>
          <Typography sx={{ fontSize: '0.88rem', color: INK_MUTED, mb: 2, maxWidth: 400, mx: 'auto' }}>
            We&apos;ll surface new off-market properties here as soon as they match your Buy Box.
          </Typography>
          <Button onClick={() => navigate('/search')} sx={{ ...goldButtonSx, borderRadius: 2 }}>
            Browse all deals
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2.5}>
          {properties.map((property) => (
            <Grid item xs={12} key={property._id}>
              <SearchPropertyCard property={toCardProperty(property)} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default RecommendedDeals;
