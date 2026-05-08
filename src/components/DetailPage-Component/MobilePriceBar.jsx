import React from 'react';
import { Box, Typography, Button } from '@mui/material';

const GOLD_HIGHLIGHT = '#EFD58A';
const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';

const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const formatMoney = (val) => {
  if (val === undefined || val === null || val === '') return '—';
  const num = Number(val);
  if (!isFinite(num)) return '—';
  return `$${num.toLocaleString()}`;
};

const MobilePriceBar = ({ price, onMakeOffer }) => (
  <Box
    sx={{
      display: { xs: 'flex', md: 'none' },
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 1200,
      px: 2,
      py: 1.5,
      background: `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 100%)`,
      borderTop: '1px solid rgba(239, 213, 138, 0.25)',
      boxShadow: '0 -10px 30px -10px rgba(0, 0, 0, 0.5)',
      alignItems: 'center',
      gap: 1.5,
    }}
  >
    <Box sx={{ minWidth: 0, flexShrink: 1 }}>
      <Typography
        sx={{
          fontSize: '0.6rem',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'rgba(240, 233, 214, 0.55)',
          lineHeight: 1,
          mb: 0.25,
        }}
      >
        Price
      </Typography>
      <Typography
        sx={{
          fontSize: '1.25rem',
          fontWeight: 800,
          lineHeight: 1.1,
          color: GOLD_HIGHLIGHT,
          whiteSpace: 'nowrap',
        }}
      >
        {formatMoney(price)}
      </Typography>
    </Box>

    <Button
      onClick={onMakeOffer}
      sx={{
        flexShrink: 0,
        ml: 'auto',
        py: 1.2,
        px: 2.5,
        fontSize: '0.85rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'none',
        color: '#1B1408',
        background: goldButtonShine,
        borderRadius: '8px',
        border: '1px solid rgba(255, 235, 165, 0.55)',
        boxShadow:
          '0 8px 20px -6px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
        whiteSpace: 'nowrap',
        '&:hover': {
          background: goldButtonShine,
          boxShadow:
            '0 12px 24px -6px rgba(143, 100, 30, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        },
      }}
    >
      Submit Offer
    </Button>
  </Box>
);

export default MobilePriceBar;
