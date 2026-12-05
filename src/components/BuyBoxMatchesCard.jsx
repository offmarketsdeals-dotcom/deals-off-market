import React from 'react';
import { Box, Typography, Button, CircularProgress } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import ApiService from '../api/api_service';
import {
  GOLD, GOLD_HIGHLIGHT, goldButtonSx, INK_HEADING, INK_MUTED,
} from '../theme/gold';

const LINE = 'rgba(182, 138, 55, 0.15)';
const GOLD_SOFT = 'rgba(239, 213, 138, 0.18)';
const BUY_BOX_PATH = '/user/buy-box';
const BUY_BOX_CRITERIA_HASH = '#buybox-criteria';

/**
 * Shows how many active deals currently match the user's Buy Box,
 * emphasizing newly listed matches, with a CTA to view them.
 */
const BuyBoxMatchesCard = ({ sx = {}, compact = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isOnBuyBoxPage = location.pathname === BUY_BOX_PATH
    || location.pathname.endsWith('/buy-box');

  const { data, isLoading } = useQuery({
    queryKey: ['buybox-matches'],
    queryFn: () => ApiService.getBuyboxMatches(6),
    retry: false,
    staleTime: 60 * 1000,
  });

  const payload = data?.data || {};
  const hasBuyBox = payload.hasBuyBox !== false && (
    payload.count > 0 || payload.newCount > 0 || payload.hasBuyBox === true
  );
  const newCount = payload.newCount ?? 0;
  const count = payload.count ?? 0;

  // On the Buy Box page itself the form is already the create UI — don't
  // render a dead "Create Buy Box" CTA that only navigates to this same route.
  if (!isLoading && payload.hasBuyBox === false) {
    if (isOnBuyBoxPage) return null;

    const handleCreateBuyBox = () => {
      navigate(`${BUY_BOX_PATH}${BUY_BOX_CRITERIA_HASH}`);
    };

    return (
      <Box
        sx={{
          bgcolor: '#fff',
          borderRadius: 2.5,
          border: `1px solid ${LINE}`,
          boxShadow: '0 4px 20px rgba(123,90,31,0.06)',
          p: compact ? 2 : 2.5,
          ...sx,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 44, height: 44, borderRadius: 2, bgcolor: GOLD_SOFT,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <ShoppingCartIcon sx={{ color: GOLD, fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 15, color: INK_HEADING, letterSpacing: '-0.01em' }}>
                New Properties Matching My Buy Box
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: INK_MUTED, mt: 0.25 }}>
                Set up your Buy Box to get matched with off-market deals automatically.
              </Typography>
            </Box>
          </Box>
          <Button
            onClick={handleCreateBuyBox}
            endIcon={<ArrowForwardIcon />}
            sx={{ ...goldButtonSx, fontSize: 13, px: 2.25, py: 0.85, flexShrink: 0 }}
          >
            Create Buy Box
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 2.5,
        border: `1px solid ${LINE}`,
        boxShadow: '0 4px 20px rgba(123,90,31,0.06)',
        p: compact ? 2 : 2.5,
        background: 'linear-gradient(135deg, #0F1011 0%, #1A1408 50%, #2A2110 100%)',
        ...sx,
      }}
    >
      <Box sx={{
        position: 'absolute', top: -40, right: -20, width: 160, height: 160, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,161,78,0.28) 0%, transparent 70%)',
      }} />
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Box sx={{
            width: 48, height: 48, borderRadius: 2, flexShrink: 0,
            background: 'linear-gradient(135deg, rgba(239,213,138,0.25), rgba(182,138,55,0.35))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(239,213,138,0.35)',
          }}>
            <AutoAwesomeIcon sx={{ color: GOLD_HIGHLIGHT, fontSize: 24 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
              color: GOLD_HIGHLIGHT, mb: 0.35,
            }}>
              Buy Box Matches
            </Typography>
            <Typography sx={{
              fontFamily: '"Sora", sans-serif',
              fontWeight: 800, fontSize: { xs: 16, sm: 18 }, color: '#F7F3E9',
              letterSpacing: '-0.02em', lineHeight: 1.25,
            }}>
              New Properties Matching My Buy Box
            </Typography>
            {isLoading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
                <CircularProgress size={14} sx={{ color: GOLD }} />
                <Typography sx={{ fontSize: 12.5, color: 'rgba(247,243,233,0.65)' }}>Checking matches…</Typography>
              </Box>
            ) : (
              <Typography sx={{ fontSize: 13, color: 'rgba(247,243,233,0.72)', mt: 0.6 }}>
                {count === 0 ? (
                  <>No active deals match your criteria right now — we&apos;ll notify you when new ones post.</>
                ) : (
                  <>
                    <Box component="span" sx={{ color: GOLD_HIGHLIGHT, fontWeight: 800 }}>
                      {newCount}
                    </Box>
                    {' '}new match{newCount === 1 ? '' : 'es'}
                    {count !== newCount && (
                      <> · <Box component="span" sx={{ fontWeight: 700, color: '#fff' }}>{count}</Box> total matching</>
                    )}
                    {' '}in the last 14 days
                  </>
                )}
              </Typography>
            )}
          </Box>
        </Box>

        <Button
          onClick={() => navigate('/user/matched-deals')}
          endIcon={<ArrowForwardIcon />}
          disabled={isLoading}
          sx={{
            ...goldButtonSx,
            fontSize: 13,
            px: 2.25,
            py: 0.9,
            flexShrink: 0,
            '&.Mui-disabled': { opacity: 0.55, color: '#fff' },
          }}
        >
          View Them
        </Button>
      </Box>
    </Box>
  );
};

export default BuyBoxMatchesCard;
