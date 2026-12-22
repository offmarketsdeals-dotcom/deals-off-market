import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { MessageCircle, Sparkles, CalendarClock } from 'lucide-react';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';
const FORM_DARK_3 = '#0B0C0D';

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;

const goldButtonShine = `linear-gradient(
  90deg,
  #8C6920 0%,
  #F5DC9A 25%,
  #B68A37 50%,
  #F5DC9A 75%,
  #8C6920 100%
)`;

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const formatMoney = (val) => {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!isFinite(num)) return null;
  return `$${num.toLocaleString()}`;
};

const Row = ({ label, value, highlight = false, negative = false }) => {
  // negative = loss row. Overrides `highlight` styling with coral red so
  // a money-losing deal can't visually masquerade as profit.
  const labelColor = negative
    ? '#FCA5A5'
    : highlight
    ? '#86EFAC'
    : 'rgba(240, 233, 214, 0.6)';
  const valueColor = negative ? '#F87171' : highlight ? '#4ADE80' : GOLD_HIGHLIGHT;
  const valueGlow = negative
    ? '0 1px 0 rgba(0,0,0,0.5), 0 0 16px rgba(248, 113, 113, 0.25)'
    : highlight
    ? '0 1px 0 rgba(0,0,0,0.5), 0 0 16px rgba(74, 222, 128, 0.25)'
    : '0 1px 0 rgba(0,0,0,0.4)';
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        py: 1.1,
        borderBottom: '1px solid rgba(201, 161, 78, 0.12)',
        '&:last-of-type': { borderBottom: 'none' },
      }}
    >
      <Typography
        sx={{
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: labelColor,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: highlight || negative ? '1.15rem' : '1.02rem',
          fontWeight: highlight || negative ? 800 : 700,
          color: valueColor,
          textShadow: valueGlow,
        }}
      >
        {value || '—'}
      </Typography>
    </Box>
  );
};

const PropertySummaryCard = ({
  property,
  onMakeOffer,
  onSendMessage,
  onRequestShowing,
  requestingShowing = false,
  viewCount = 0,
}) => {
  const price = property?.price;
  const arv = property?.arv;
  const rent = property?.rent;
  const rehab = property?.rehab;
  // Est. Profit formula depends on deal type — mirrors PricingSection
  // and DealSummary so the three "Profit" displays on this page agree.
  //   Vacant   → ARV − Listing − Rehab            (flip)
  //   Occupied → Gross Income − Operating Expenses (annual NOI)
  const priceN = Number(price) || 0;
  const arvN = Number(arv) || 0;
  const rehabN = Number(rehab) || 0;
  const grossIncomeN = Number(property?.grossIncome) || 0;
  const opexN = Number(property?.operatingExpenses) || 0;
  const isOccupied = property?.status === 'Tenant Occupied';

  let profitComputable = false;
  let estProfit = 0;
  if (isOccupied) {
    profitComputable = grossIncomeN > 0;
    estProfit = profitComputable ? grossIncomeN - opexN : 0;
  } else {
    profitComputable = arvN > 0 && priceN > 0;
    estProfit = profitComputable ? arvN - priceN - rehabN : 0;
  }
  const isLoss = profitComputable && estProfit < 0;
  const profitDisplay = profitComputable
    ? estProfit >= 0
      ? `$${estProfit.toLocaleString()}`
      : `-$${Math.abs(estProfit).toLocaleString()}`
    : null;

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '14px',
        p: { xs: 3, sm: 3.5 },
        background: formGradient,
        boxShadow:
          '0 30px 60px -20px rgba(20, 18, 10, 0.45), 0 12px 30px -10px rgba(20, 18, 10, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: '1px',
          background:
            'linear-gradient(160deg, rgba(239, 213, 138, 0.55) 0%, rgba(201, 161, 78, 0.18) 25%, transparent 55%, rgba(201, 161, 78, 0.1) 80%, rgba(239, 213, 138, 0.4) 100%)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
        },
      }}
    >
      {/* Views badge — top right */}
      {viewCount > 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.25,
            py: 0.5,
            borderRadius: '999px',
            bgcolor: 'rgba(239, 213, 138, 0.1)',
            border: '1px solid rgba(239, 213, 138, 0.25)',
          }}
        >
          <Box component="span" sx={{ fontSize: '0.85rem', lineHeight: 1 }}>
            👀
          </Box>
          <Typography
            sx={{
              fontSize: '0.7rem',
              fontWeight: 600,
              color: GOLD_HIGHLIGHT,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            {viewCount} {viewCount === 1 ? 'buyer viewed' : 'buyers viewed'}
          </Typography>
        </Box>
      )}

      {/* Price hero */}
      <Box sx={{ mb: 2.5, position: 'relative', zIndex: 1 }}>
        <Typography
          sx={{
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(240, 233, 214, 0.55)',
            mb: 0.5,
          }}
        >
          Asking Price
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: { xs: '2.2rem', sm: '2.6rem' },
            lineHeight: 1,
            background: goldText,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.015em',
          }}
        >
          {formatMoney(price) || '—'}
        </Typography>
      </Box>

      {/* Stats stack */}
      <Stack sx={{ mb: 2.75, position: 'relative', zIndex: 1 }}>
        <Row label="ARV" value={formatMoney(arv)} />
        <Row label="Est. Rent / mo" value={formatMoney(rent)} />
        <Row label="Rehab" value={formatMoney(rehab)} />
        <Row
          label={isLoss ? 'Est. Loss' : 'Est. Profit'}
          value={profitDisplay}
          highlight={!isLoss}
          negative={isLoss}
        />
      </Stack>

      {/* Primary CTA — Submit Offer Now */}
      {onMakeOffer && (
        <Button
          fullWidth
          onClick={onMakeOffer}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            py: 1.7,
            fontSize: '0.98rem',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '8px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 12px 24px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            transition: 'all 0.25s ease',
            mb: 1.5,
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: '-50%',
              width: '40%',
              height: '100%',
              background:
                'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
              transform: 'skewX(-20deg)',
              transition: 'left 0.7s ease',
            },
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
              boxShadow:
                '0 16px 30px -8px rgba(143, 100, 30, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
              '&::after': { left: '120%' },
            },
          }}
        >
          Submit Offer Now
        </Button>
      )}

      {/* Secondary CTA — Send a message */}
      {onSendMessage && (
        <Button
          fullWidth
          onClick={onSendMessage}
          startIcon={<MessageCircle size={18} strokeWidth={1.8} />}
          sx={{
            py: 1.3,
            fontSize: '0.86rem',
            fontWeight: 600,
            textTransform: 'none',
            color: GOLD_HIGHLIGHT,
            bgcolor: 'transparent',
            border: '1px solid rgba(239, 213, 138, 0.3)',
            borderRadius: '8px',
            transition: 'all 0.25s ease',
            '&:hover': {
              bgcolor: 'rgba(239, 213, 138, 0.06)',
              borderColor: 'rgba(239, 213, 138, 0.55)',
              color: '#fff',
            },
          }}
        >
          Questions? Send a message
        </Button>
      )}

      {/* Secondary CTA — Request a Showing */}
      {onRequestShowing && (
        <Button
          fullWidth
          onClick={onRequestShowing}
          disabled={requestingShowing}
          startIcon={<CalendarClock size={18} strokeWidth={1.8} />}
          sx={{
            mt: 1,
            py: 1.3,
            fontSize: '0.86rem',
            fontWeight: 600,
            textTransform: 'none',
            color: GOLD_HIGHLIGHT,
            bgcolor: 'transparent',
            border: '1px solid rgba(239, 213, 138, 0.3)',
            borderRadius: '8px',
            transition: 'all 0.25s ease',
            '&:hover': {
              bgcolor: 'rgba(239, 213, 138, 0.06)',
              borderColor: 'rgba(239, 213, 138, 0.55)',
              color: '#fff',
            },
          }}
        >
          {requestingShowing ? 'Sending…' : 'Request a Showing'}
        </Button>
      )}

      {/* Trust line */}
      <Box
        sx={{
          mt: 2.25,
          pt: 2,
          borderTop: '1px solid rgba(201, 161, 78, 0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box sx={{ color: GOLD, display: 'flex' }}>
          <Sparkles size={14} strokeWidth={1.8} />
        </Box>
        <Typography
          sx={{
            fontSize: '0.7rem',
            color: 'rgba(240, 233, 214, 0.55)',
            letterSpacing: '0.02em',
          }}
        >
          Off-market deals are typically claimed within 24–48 hours.
        </Typography>
      </Box>
    </Box>
  );
};

export default PropertySummaryCard;
