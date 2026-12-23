import React from 'react';
import { Box, Typography, TextField, InputAdornment } from '@mui/material';
import { Home as HomeIcon, KeyRound } from 'lucide-react';

// Property Status toggle for the pricing step. Vacant → flip path
// (ARV / Rehab → Estimated Profit). Occupied → rental path
// (Gross Income / Op Ex → Estimated Profit). Same metric name in both,
// different formula.
const StatusToggleButton = ({ icon: Icon, label, sublabel, active, onClick }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    sx={{
      flex: '1 1 0',
      minWidth: 0,
      cursor: 'pointer',
      textAlign: 'left',
      px: 2,
      py: 1.5,
      borderRadius: '10px',
      border: active ? '2px solid #B68A37' : '2px solid rgba(182, 138, 55, 0.2)',
      bgcolor: active ? 'rgba(182, 138, 55, 0.12)' : '#fff',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.25,
      fontFamily: 'inherit',
      '&:hover': {
        bgcolor: active ? 'rgba(182, 138, 55, 0.16)' : 'rgba(182, 138, 55, 0.06)',
        borderColor: active ? '#B68A37' : 'rgba(182, 138, 55, 0.4)',
      },
    }}
  >
    <Box
      sx={{
        width: 30,
        height: 30,
        borderRadius: '7px',
        background: active ? 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)' : 'rgba(182, 138, 55, 0.1)',
        color: active ? '#fff' : '#7B5A1F',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={15} strokeWidth={2.2} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: '0.88rem', fontWeight: 800, color: active ? '#7B5A1F' : '#161616', lineHeight: 1.15, mb: 0.4 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.72rem', color: '#7C786E', lineHeight: 1.4 }}>
        {sublabel}
      </Typography>
    </Box>
  </Box>
);

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const GREEN_DEEP = '#0A3E1C';
const GREEN_BG = '#1B5E20';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';

const fmt$ = (n) => (n !== 0 && isFinite(n) ? `$${Math.round(n).toLocaleString()}` : '—');
const fmtPct = (n) => (isFinite(n) && n !== 0 ? `${n.toFixed(1)}%` : '—');

// Single metric row inside the deal-metrics card. `dark` switches the
// palette for use on the green active state vs the inactive gold-tinted
// fallback. `dim` lightens the row when its inputs aren't fully filled
// (used for the always-rendered Estimated Profit row).
const MetricRow = ({ label, formula, value, dark, dim, negative }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: { xs: 'flex-start', sm: 'center' },
      justifyContent: 'space-between',
      gap: 2,
      flexWrap: 'wrap',
      opacity: dim ? 0.85 : 1,
    }}
  >
    <Box sx={{ minWidth: 0, flex: '1 1 220px' }}>
      <Typography
        sx={{
          fontSize: '0.62rem',
          fontWeight: 800,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          opacity: dark ? 0.9 : 0.7,
          color: dark ? GOLD_HIGHLIGHT : GOLD_DEEP,
          lineHeight: 1,
          mb: 0.6,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.72rem',
          opacity: dark ? 0.78 : 0.72,
          color: dark ? 'rgba(255, 255, 255, 0.85)' : INK_MUTED,
          lineHeight: 1.4,
        }}
      >
        {formula}
      </Typography>
    </Box>
    <Typography
      sx={{
        fontFamily: '"Sora", "Inter", sans-serif',
        fontWeight: 800,
        fontSize: { xs: '1.4rem', md: '1.65rem' },
        lineHeight: 1,
        letterSpacing: '-0.01em',
        color: dark
          ? negative
            ? '#FFB4A0'
            : '#fff'
          : INK_HEADING,
        whiteSpace: 'nowrap',
      }}
    >
      {value}
    </Typography>
  </Box>
);

const MetricDivider = ({ dark }) => (
  <Box
    sx={{
      height: '1px',
      my: 1.5,
      background: dark
        ? 'linear-gradient(90deg, transparent 0%, rgba(239, 213, 138, 0.35) 50%, transparent 100%)'
        : 'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.3) 50%, transparent 100%)',
    }}
  />
);

const PricingSection = ({ form, onChange }) => {
  const price = Number(form.listingPrice) || 0;
  const arv = Number(form.arv) || 0;
  const rehab = Number(form.rehab) || 0;
  const annualGrossIncome = Number(form.grossIncome) || 0;
  const annualOpex = Number(form.operatingExpenses) || 0;

  const isOccupied = form.status === 'Tenant Occupied';

  // Estimated Profit — the metric name is the SAME for both paths, only
  // the formula differs:
  //   Vacant   → ARV − Listing Price − Rehab  (flip / equity spread)
  //   Occupied → Gross Income − Operating Expenses  (annual NOI / cash flow)
  let estProfit = 0;
  let profitComputable = false;
  let profitFormulaText = '';
  if (isOccupied) {
    profitComputable = annualGrossIncome > 0;
    estProfit = profitComputable ? annualGrossIncome - annualOpex : 0;
    profitFormulaText = profitComputable
      ? `Gross Income ${fmt$(annualGrossIncome)} − Op Ex ${fmt$(annualOpex)}`
      : 'Annual Gross Income − Operating Expenses';
  } else {
    profitComputable = arv > 0 && price > 0;
    estProfit = profitComputable ? arv - price - rehab : 0;
    profitFormulaText = profitComputable
      ? `ARV ${fmt$(arv)} − Asking ${fmt$(price)} − Rehab ${fmt$(rehab)}`
      : 'ARV − Listing Price − Rehab Estimate';
  }
  const isLoss = profitComputable && estProfit < 0;
  const profitDisplay = profitComputable
    ? estProfit >= 0
      ? `$${Math.round(estProfit).toLocaleString()}`
      : `-$${Math.round(Math.abs(estProfit)).toLocaleString()}`
    : '—';

  // Cap Rate — only for Occupied + computable. Per client spec it shows
  // alongside Profit in the rental case.
  const capRateComputable = isOccupied && profitComputable && price > 0;
  const capRatePct = capRateComputable ? (estProfit / price) * 100 : 0;
  const isNegativeCapRate = capRateComputable && capRatePct < 0;

  const hasAnyMetric = profitComputable;

  const dollarStart = {
    startAdornment: <InputAdornment position="start">$</InputAdornment>,
  };

  return (
    <Box>
      {/* PROPERTY STATUS TOGGLE — decides which fields seller fills and
          which profit formula we use. */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: GOLD_DEEP,
            mb: 1,
          }}
        >
          Property Status *
        </Typography>
        <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, mb: 1.5, lineHeight: 1.5 }}>
          Pick the deal type — this changes which fields we ask for and how Estimated Profit is calculated.
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
          <StatusToggleButton
            icon={HomeIcon}
            label="Vacant / Rehab"
            sublabel="Flip play — profit from ARV, Listing & Rehab"
            active={!isOccupied}
            onClick={() => onChange('status', 'Vacant')}
          />
          <StatusToggleButton
            icon={KeyRound}
            label="Occupied (Rental)"
            sublabel="Cash-flow play — profit from income vs expenses"
            active={isOccupied}
            onClick={() => onChange('status', 'Tenant Occupied')}
          />
        </Box>
      </Box>

      {/* LISTING PRICE — primary input, full width */}
      <Box sx={{ mb: 3 }}>
        <TextField
          label="Listing Price *"
          variant="outlined"
          size="small"
          value={form.listingPrice}
          onChange={(e) => onChange('listingPrice', e.target.value)}
          placeholder="e.g. 75000"
          fullWidth
          InputLabelProps={{ sx: { fontSize: 13 } }}
          InputProps={dollarStart}
          inputProps={{ sx: { fontSize: 13 } }}
        />
      </Box>

      {/* VACANT INPUTS — ARV + Rehab (flip path) */}
      {!isOccupied && (
        <>
          <Typography
            sx={{
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: GOLD_DEEP,
              mb: 1.25,
            }}
          >
            Flip Inputs
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
              mb: 1.5,
            }}
          >
            <TextField
              label="After Repair Value (ARV)"
              variant="outlined"
              size="small"
              value={form.arv || ''}
              onChange={(e) => onChange('arv', e.target.value)}
              placeholder="e.g. 140000"
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
            <TextField
              label="Rehab Estimate"
              variant="outlined"
              size="small"
              value={form.rehab || ''}
              onChange={(e) => onChange('rehab', e.target.value)}
              placeholder="e.g. 25000"
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
          </Box>
          {/* Monthly Rent — optional projection for vacant deals. Not
              used in Profit formula here, but shown on the property
              detail page so buyers can gauge potential rental income. */}
          <Box sx={{ mb: 3 }}>
            <TextField
              label="Estimated Monthly Rent (Optional)"
              variant="outlined"
              size="small"
              value={form.rent || ''}
              onChange={(e) => onChange('rent', e.target.value)}
              placeholder="e.g. 1200  (projected rent if rented)"
              fullWidth
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
          </Box>
        </>
      )}

      {/* OCCUPIED INPUTS — Gross Income + Op Ex (cash-flow path) */}
      {isOccupied && (
        <>
          <Typography
            sx={{
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: GOLD_DEEP,
              mb: 1.25,
            }}
          >
            Rental Income Inputs
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
              mb: 1.5,
            }}
          >
            <TextField
              label="Gross Income (annual) *"
              variant="outlined"
              size="small"
              value={form.grossIncome || ''}
              onChange={(e) => onChange('grossIncome', e.target.value)}
              placeholder="e.g. 12000  (monthly rent × 12)"
              required
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(182, 138, 55, 0.45)',
                },
              }}
            />
            <TextField
              label="Operating Expenses (annual)"
              variant="outlined"
              size="small"
              value={form.operatingExpenses || ''}
              onChange={(e) => onChange('operatingExpenses', e.target.value)}
              placeholder="e.g. 1200  (taxes, insurance, repairs…)"
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
          </Box>
          {/* ARV + Monthly Rent — both optional for occupied deals.
              ARV doesn't drive the profit formula here (that's Gross
              Income − Op Ex), but the property detail page shows it
              regardless so buyers can also gauge equity / flip potential
              on the rented unit. Monthly Rent surfaces the current
              tenant rent on the property card / detail page. */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
              mb: 3,
            }}
          >
            <TextField
              label="After Repair Value (Optional)"
              variant="outlined"
              size="small"
              value={form.arv || ''}
              onChange={(e) => onChange('arv', e.target.value)}
              placeholder="e.g. 140000"
              InputLabelProps={{ sx: { fontSize: 13 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
            <TextField
              label="Monthly Rent (Optional — current tenant rent)"
              variant="outlined"
              size="small"
              value={form.rent || ''}
              onChange={(e) => onChange('rent', e.target.value)}
              placeholder="e.g. 1000  (actual monthly rent)"
              InputLabelProps={{ sx: { fontSize: 12 } }}
              InputProps={dollarStart}
              inputProps={{ sx: { fontSize: 13 } }}
            />
          </Box>
        </>
      )}

      {/* LIVE METRICS CARD — Estimated Profit row (same label both paths,
          different formula). For Occupied, also show Cap Rate as a bonus
          % so the seller can see ROI alongside dollar profit. */}
      <Box
        sx={{
          mb: 1,
          p: { xs: 2, md: 2.25 },
          borderRadius: '12px',
          background: hasAnyMetric
            ? `linear-gradient(135deg, ${GREEN_BG} 0%, ${GREEN_DEEP} 100%)`
            : 'linear-gradient(135deg, rgba(182, 138, 55, 0.06) 0%, rgba(182, 138, 55, 0.12) 100%)',
          border: hasAnyMetric
            ? '1px solid rgba(34, 197, 94, 0.4)'
            : `1px solid ${GOLD}`,
          color: hasAnyMetric ? '#fff' : INK_HEADING,
          boxShadow: hasAnyMetric
            ? '0 12px 26px -10px rgba(10, 62, 28, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)'
            : '0 6px 18px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
        }}
      >
        <MetricRow
          label={isLoss ? 'Estimated Loss' : 'Estimated Profit'}
          formula={profitFormulaText}
          value={profitDisplay}
          dark={hasAnyMetric}
          dim={!profitComputable}
          negative={isLoss}
        />

        {/* Cap Rate — Occupied only, ROI as a % of asking price */}
        {capRateComputable && (
          <>
            <MetricDivider dark={hasAnyMetric} />
            <MetricRow
              label="Cap Rate"
              formula={`Profit ${fmt$(estProfit)} ÷ Asking ${fmt$(price)} × 100`}
              value={fmtPct(capRatePct)}
              dark={hasAnyMetric}
              negative={isNegativeCapRate}
            />
          </>
        )}
      </Box>

      <Typography sx={{ fontSize: '0.72rem', color: INK_MUTED, mt: 1.5, lineHeight: 1.5 }}>
        {isOccupied
          ? 'Rental deal — Estimated Profit = Gross Income − Operating Expenses (annual NOI). Cap Rate shows that profit as a % of the listing price.'
          : 'Flip / rehab deal — Estimated Profit = ARV − Listing Price − Rehab Estimate. Switch to Occupied if a tenant is in place.'}
      </Typography>
    </Box>
  );
};

export default PricingSection;
