import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { MessageCircle, CalendarClock } from 'lucide-react';

const GOLD_HIGHLIGHT = '#EFD58A';

const goldButtonShine = `linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)`;

// The two buttons under Submit Offer: navy with white text, as in the client's design.
const navyBtnSx = {
  py: 1.2, fontSize: '0.86rem', fontWeight: 600, textTransform: 'none', color: '#fff', bgcolor: '#19212F',
  border: '1px solid rgba(239, 213, 138, 0.22)', borderRadius: '8px',
  '&:hover': { bgcolor: '#222C3E', borderColor: 'rgba(239, 213, 138, 0.5)' },
};

const formatMoney = (val) => {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!isFinite(num)) return null;
  return `$${num.toLocaleString()}`;
};

const Row = ({ label, value, highlight = false, negative = false }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      py: 1.25,
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      '&:last-of-type': { borderBottom: 'none' },
    }}
  >
    <Typography sx={{ fontSize: '0.82rem', fontWeight: 500, color: 'rgba(255, 255, 255, 0.65)' }}>{label}</Typography>
    <Typography
      sx={{
        fontSize: highlight || negative ? '1.1rem' : '0.9rem',
        fontWeight: 700,
        color: negative ? '#F87171' : highlight ? '#86EFAC' : '#fff',
      }}
    >
      {value || '—'}
    </Typography>
  </Box>
);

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
    <Box sx={{ position: 'relative', borderRadius: '14px', p: { xs: 3, sm: 3.5 }, bgcolor: '#1A1408', border: '1px solid rgba(201, 161, 78, 0.25)', boxShadow: '0 4px 12px -6px rgba(20, 18, 10, 0.18)' }}>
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
            color: GOLD_HIGHLIGHT,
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
            color: '#fff',
            letterSpacing: '-0.015em',
          }}
        >
          {formatMoney(price) || '—'}
        </Typography>
      </Box>

      {/* Stats stack */}
      <Stack sx={{ mb: 2.75, position: 'relative', zIndex: 1 }}>
        <Row label="ARV" value={formatMoney(arv)} />
        <Row label="Est. Rent / Mo" value={formatMoney(rent)} />
        <Row label="Rehab Estimate" value={formatMoney(rehab)} />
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
          sx={navyBtnSx}
        >
          Questions? Send a Message
        </Button>
      )}

      {/* Secondary CTA — Request a Showing */}
      {onRequestShowing && (
        <Button
          fullWidth
          onClick={onRequestShowing}
          disabled={requestingShowing}
          startIcon={<CalendarClock size={18} strokeWidth={1.8} />}
          sx={{ ...navyBtnSx, mt: 1 }}
        >
          {requestingShowing ? 'Sending…' : 'Request a Showing'}
        </Button>
      )}

      {/* Trust line */}
      <Typography sx={{ mt: 2.25, textAlign: 'center', fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.55)' }}>
        Off-market deals are typically claimed within 24–48 hours.
      </Typography>
    </Box>
  );
};

export default PropertySummaryCard;
