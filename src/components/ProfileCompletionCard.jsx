import React, { useMemo } from 'react';
import { Box, Typography, LinearProgress, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check, Circle } from 'lucide-react';
import ApiService from '../api/api_service';
import { useApp } from '../context/AppContext';
import {
  GOLD, GOLD_DEEP, PAGE_BG,
  goldCard, INK_HEADING, INK_MUTED, INK_BODY,
} from '../theme/gold';

const locationLabel = (loc) => {
  if (!loc) return '';
  if (typeof loc === 'string') return loc;
  const a = (loc.address && typeof loc.address === 'object') ? loc.address : loc;
  if (a.city && a.state) return `${a.city}, ${a.state}`;
  return a.city || a.state || a.country || loc.name || loc.label || loc.formatted_address || '';
};

const ProfileCompletionCard = ({ sx }) => {
  const navigate = useNavigate();
  const { user } = useApp();

  const { data: buyBoxData } = useQuery({
    queryKey: ['my-buybox'],
    queryFn: () => ApiService.getMyBoxBuy(),
    staleTime: 30_000,
    retry: false,
  });

  const { data: watchData } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    // Guests have no watchlist: skip the call instead of logging a 401.
    enabled: !!localStorage.getItem('token'),
    staleTime: 30_000,
    retry: false,
  });

  const buyBox = buyBoxData?.data && !buyBoxData.data.not_found ? buyBoxData.data : null;
  const watchlist = watchData?.data || [];

  const steps = useMemo(() => {
    const hasPhoto = !!(user?.imgUrl || user?.avatar);
    const hasEmail = !!(user?.email);
    const propertyTypes = buyBox
      ? (Array.isArray(buyBox.propertyType) ? buyBox.propertyType : buyBox.propertyType ? [buyBox.propertyType] : [])
      : [];
    const locations = (buyBox?.locations || []).map(locationLabel).filter(Boolean);
    const hasBuyBox = !!(buyBox && (buyBox.minPrice || buyBox.maxPrice || propertyTypes.length || locations.length));
    const savedEnough = watchlist.length >= 3;

    return [
      {
        key: 'photo',
        label: 'Upload Profile Photo',
        done: hasPhoto,
        to: '/user/profile',
      },
      {
        key: 'email',
        label: 'Verify Email',
        done: hasEmail,
        to: '/user/profile',
      },
      {
        key: 'buybox',
        label: 'Create Buy Box',
        done: hasBuyBox,
        to: '/user/buy-box',
      },
      {
        key: 'watchlist',
        label: 'Save 3 Properties',
        done: savedEnough,
        to: '/search',
        hint: savedEnough ? null : `${watchlist.length}/3 saved`,
      },
    ];
  }, [user, buyBox, watchlist]);

  const doneCount = steps.filter((s) => s.done).length;
  const pct = Math.round((doneCount / steps.length) * 100);
  const nextStep = steps.find((s) => !s.done);

  if (pct === 100) {
    return null;
  }

  return (
    <Box
      sx={{
        ...goldCard,
        p: { xs: 2.25, md: 2.75 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { md: 'stretch' },
        gap: { xs: 2.25, md: 3 },
        ...sx,
      }}
    >
      {/* Progress summary */}
      <Box sx={{
        width: { xs: '100%', md: 220 },
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 1.25,
      }}>
        <Typography sx={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: GOLD,
        }}>
          Profile setup
        </Typography>
        <Typography sx={{
          fontWeight: 800,
          fontSize: { xs: '1.15rem', md: '1.25rem' },
          color: INK_HEADING,
          letterSpacing: '-0.02em',
          lineHeight: 1.25,
        }}>
          Profile Completion
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
          <Typography sx={{
            fontWeight: 800,
            fontSize: '2rem',
            color: GOLD_DEEP,
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}>
            {pct}%
          </Typography>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: INK_MUTED }}>
            Complete
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            mt: 0.5,
            height: 8,
            borderRadius: 999,
            bgcolor: 'rgba(182,138,55,0.12)',
            '& .MuiLinearProgress-bar': {
              bgcolor: GOLD,
              borderRadius: 999,
            },
          }}
        />
        <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED }}>
          {doneCount} of {steps.length} steps done
        </Typography>
        {nextStep && (
          <Button
            size="small"
            onClick={() => navigate(nextStep.to)}
            sx={{
              mt: 0.5,
              alignSelf: 'flex-start',
              textTransform: 'none',
              fontWeight: 700,
              color: GOLD_DEEP,
              bgcolor: 'rgba(182,138,55,0.1)',
              borderRadius: 2,
              px: 1.5,
              '&:hover': { bgcolor: 'rgba(182,138,55,0.18)' },
            }}
          >
            Next: {nextStep.label}
          </Button>
        )}
      </Box>

      {/* Checklist */}
      <Box sx={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        gap: 1,
        alignContent: 'center',
      }}>
        {steps.map((step) => (
          <Box
            key={step.key}
            onClick={() => !step.done && navigate(step.to)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.15,
              p: 1.35,
              borderRadius: 2,
              bgcolor: step.done ? 'rgba(46,158,91,0.06)' : PAGE_BG,
              border: `1px solid ${step.done ? 'rgba(46,158,91,0.18)' : 'rgba(182,138,55,0.12)'}`,
              cursor: step.done ? 'default' : 'pointer',
              transition: 'border-color 0.15s ease, transform 0.15s ease',
              ...(!step.done ? {
                '&:hover': {
                  borderColor: 'rgba(182,138,55,0.4)',
                  transform: 'translateY(-1px)',
                },
              } : {}),
            }}
          >
            <Box sx={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              bgcolor: step.done ? '#2E9E5B' : 'transparent',
              border: step.done ? 'none' : '1.5px solid rgba(182,138,55,0.35)',
              color: step.done ? '#fff' : GOLD,
            }}>
              {step.done ? <Check size={14} strokeWidth={2.8} /> : <Circle size={12} strokeWidth={2} />}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{
                fontWeight: 700,
                fontSize: '0.88rem',
                color: step.done ? '#1F5A30' : INK_BODY,
                textDecoration: step.done ? 'none' : 'none',
              }}>
                {step.label}
              </Typography>
              {step.hint && !step.done && (
                <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, fontWeight: 600 }}>
                  {step.hint}
                </Typography>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ProfileCompletionCard;
