import React from 'react';
import { Box, Typography } from '@mui/material';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN_BG = '#7FA876';
const GREEN_DEEP = '#3D5C36';

const goldSurface = `linear-gradient(
  90deg,
  #8C6920 0%,
  #EFD58A 25%,
  #B68A37 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const formatMoney = (val) => {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!isFinite(num)) return null;
  return `$${num.toLocaleString()}`;
};

const Stat = ({ label, value, accent }) => (
  <Box
    sx={{
      flex: '1 1 0',
      minWidth: { xs: '50%', sm: 0 },
      px: { xs: 1.5, sm: 2.5 },
      py: { xs: 1.5, sm: 2 },
      position: 'relative',
      zIndex: 1,
      '&:not(:last-of-type)::after': {
        content: '""',
        position: 'absolute',
        right: 0,
        top: '20%',
        bottom: '20%',
        width: '1px',
        background: 'rgba(26, 20, 8, 0.18)',
        display: { xs: 'none', sm: 'block' },
      },
    }}
  >
    <Typography
      sx={{
        fontSize: { xs: '0.65rem', sm: '0.7rem' },
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: '#1A1408',
        opacity: 0.7,
        mb: 0.5,
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: { xs: '1.05rem', sm: '1.3rem', md: '1.5rem' },
        fontWeight: 800,
        lineHeight: 1.1,
        color: accent === 'profit' ? GREEN_DEEP : '#1A1408',
        textShadow: '0 1px 0 rgba(255, 255, 255, 0.25)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {value || '—'}
    </Typography>
    {accent === 'profit' && value && (
      <Typography
        sx={{
          fontSize: '0.65rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          color: GREEN_DEEP,
          textTransform: 'uppercase',
          mt: 0.25,
        }}
      >
        Estimated profit
      </Typography>
    )}
  </Box>
);

const DealSummary = ({ price, arv, rent, rehab }) => {
  const profitNum =
    arv !== undefined && price !== undefined && rehab !== undefined
      ? Number(arv) - Number(price) - Number(rehab)
      : null;
  const profitDisplay =
    profitNum !== null && isFinite(profitNum) ? `$${profitNum.toLocaleString()}` : null;

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '14px',
        background: goldSurface,
        boxShadow:
          '0 18px 40px -14px rgba(140, 100, 30, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(80, 55, 15, 0.3)',
        overflow: 'hidden',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 90% 0%, rgba(255, 255, 255, 0.45) 0%, transparent 50%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          alignItems: 'stretch',
        }}
      >
        <Stat label="Price" value={formatMoney(price)} />
        <Stat label="ARV" value={formatMoney(arv)} />
        <Stat label="Rent / mo" value={formatMoney(rent)} />
        <Stat label="Rehab" value={formatMoney(rehab)} />
        <Box
          sx={{
            flex: '1 1 0',
            minWidth: { xs: '100%', sm: 0 },
            px: { xs: 1.5, sm: 2.5 },
            py: { xs: 1.5, sm: 2 },
            position: 'relative',
            zIndex: 1,
            background: `linear-gradient(135deg, ${GREEN_BG} 0%, #6B9963 100%)`,
            borderTopRightRadius: { sm: '14px' },
            borderBottomRightRadius: { sm: '14px' },
            borderTopLeftRadius: { xs: '14px', sm: 0 },
            borderBottomLeftRadius: { xs: '14px', sm: 0 },
            mt: { xs: 1, sm: 0 },
            mx: { xs: 1.5, sm: 0 },
            mb: { xs: 1.5, sm: 0 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '0.65rem', sm: '0.7rem' },
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#fff',
              opacity: 0.9,
              mb: 0.5,
            }}
          >
            Profit
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '1.15rem', sm: '1.4rem', md: '1.6rem' },
              fontWeight: 800,
              lineHeight: 1.1,
              color: '#fff',
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.18)',
            }}
          >
            {profitDisplay || '—'}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: '#fff',
              opacity: 0.85,
              textTransform: 'uppercase',
              mt: 0.25,
            }}
          >
            ARV − Price − Rehab
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default DealSummary;
