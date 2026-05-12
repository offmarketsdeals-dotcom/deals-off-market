import React from 'react';
import { Box, Typography } from '@mui/material';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN_BG = '#1B5E20';
const GREEN_DEEP = '#0A3E1C';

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
      // Mobile = centered text so each stat mirrors the centered green
      // profit card below. Desktop = original left-aligned row layout.
      textAlign: { xs: 'center', sm: 'left' },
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

const DealSummary = ({ price, arv, rent, rehab, status, grossIncome, operatingExpenses }) => {
  // Estimated Profit formula depends on the deal type (matches the
  // logic in PricingSection on the post-property flow):
  //   Vacant   → ARV − Listing − Rehab            (flip / equity spread)
  //   Occupied → Gross Income − Operating Expenses (annual NOI / cash flow)
  // Same metric label, different formula. Cap Rate is also surfaced on
  // occupied deals so the buyer sees both $ profit and % return.
  const priceN = Number(price) || 0;
  const arvN = Number(arv) || 0;
  const rehabN = Number(rehab) || 0;
  const grossIncomeN = Number(grossIncome) || 0;
  const opexN = Number(operatingExpenses) || 0;
  const isOccupied = status === 'Tenant Occupied';

  let profitComputable = false;
  let profitNum = 0;
  if (isOccupied) {
    profitComputable = grossIncomeN > 0;
    profitNum = profitComputable ? grossIncomeN - opexN : 0;
  } else {
    profitComputable = arvN > 0 && priceN > 0;
    profitNum = profitComputable ? arvN - priceN - rehabN : 0;
  }
  const isLoss = profitComputable && profitNum < 0;
  const profitDisplay = profitComputable
    ? profitNum >= 0
      ? `$${Math.round(profitNum).toLocaleString()}`
      : `-$${Math.round(Math.abs(profitNum)).toLocaleString()}`
    : null;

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
            // Mobile = smaller centered card embedded inside the gold
            // container (gold visible on all sides). Desktop = original
            // full-height column flush to the right edge of the gold card.
            flex: { xs: '0 0 auto', sm: '1 1 0' },
            // Stretch closer to full row width on mobile but keep a
            // consistent gold gutter on left/right so the card still
            // reads as "inside" the gold container, not flush to edges.
            width: { xs: 'calc(100% - 24px)', sm: 'auto' },
            minWidth: { sm: 0 },
            mx: { xs: 'auto', sm: 0 },
            mt: { xs: 1.25, sm: 0 },
            mb: { xs: 1.5, sm: 0 },
            px: { xs: 2.25, sm: 2.5 },
            py: { xs: 0.9, sm: 2 },
            position: 'relative',
            zIndex: 1,
            // Switch to a muted dark-red gradient when the deal shows a
            // loss so the green "profit" framing doesn't visually lie
            // about a negative outcome. Green stays for profit / unset.
            background: isLoss
              ? 'linear-gradient(135deg, #5E1B1B 0%, #3F1212 100%)'
              : `linear-gradient(135deg, ${GREEN_BG} 0%, #155F1F 100%)`,
            borderTopRightRadius: { sm: '14px' },
            borderBottomRightRadius: { sm: '14px' },
            borderRadius: { xs: '12px', sm: 0 },
            // Gold-tinted hairline + ambient gold glow ring on mobile so
            // the green card reads as intentionally inset within the
            // surrounding gold surface.
            border: { xs: '1px solid rgba(239, 213, 138, 0.5)', sm: 'none' },
            display: 'flex',
            flexDirection: { xs: 'row', sm: 'column' },
            alignItems: 'center',
            justifyContent: 'center',
            gap: { xs: 1, sm: 0 },
            boxShadow: {
              xs:
                '0 6px 16px -6px rgba(10, 62, 28, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 0 4px rgba(255, 247, 215, 0.18)',
              sm: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 12px -4px rgba(10, 62, 28, 0.45)',
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                display: { xs: 'inline-flex', sm: 'none' },
                width: 18,
                height: 18,
                borderRadius: '50%',
                bgcolor: 'rgba(255, 255, 255, 0.18)',
                color: '#fff',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.7rem',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              ✦
            </Box>
            <Typography
              sx={{
                fontSize: { xs: '0.6rem', sm: '0.7rem' },
                fontWeight: 800,
                letterSpacing: { xs: '0.14em', sm: '0.16em' },
                textTransform: 'uppercase',
                color: '#fff',
                opacity: 0.92,
                mb: { xs: 0, sm: 0.5 },
                whiteSpace: 'nowrap',
              }}
            >
              {isLoss ? 'Est. Loss' : 'Est. Profit'}
            </Typography>
          </Box>
          <Typography
            sx={{
              fontSize: { xs: '1.05rem', sm: '1.4rem', md: '1.6rem' },
              fontWeight: 800,
              lineHeight: 1.05,
              color: '#fff',
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.18)',
              textAlign: { xs: 'right', sm: 'left' },
              whiteSpace: 'nowrap',
            }}
          >
            {profitDisplay || '—'}
          </Typography>
          {/* Formula sub-line — desktop only. Mobile is compact so the
              metric name implies it. Formula text adapts to deal type. */}
          <Typography
            sx={{
              display: { xs: 'none', sm: 'block' },
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: '#fff',
              opacity: 0.85,
              textTransform: 'uppercase',
              mt: 0.25,
            }}
          >
            {isOccupied ? 'Gross Income − Op Ex' : 'ARV − Price − Rehab'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default DealSummary;
