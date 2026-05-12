import React from 'react';
import { Box, Typography, TextField, InputAdornment } from '@mui/material';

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
  // Flip metric — EST. PROFIT = ARV − (ASKING PRICE + REHAB)
  const price = Number(form.listingPrice) || 0;
  const arv = Number(form.arv) || 0;
  const rehab = Number(form.rehab) || 0;
  const totalInvestment = price + rehab;
  const estProfit = arv > 0 && price > 0 ? arv - totalInvestment : 0;
  const hasProfit = estProfit > 0;

  // Rental metrics — Annual Rent = Monthly Rent × 12,
  //                  Gross Yield % = Annual Rent ÷ Asking Price × 100,
  //                  Annual Cashflow = Annual Gross Income − Operating Expenses
  //                  (falls back to Annual Rent − Op Ex when gross income blank)
  const monthlyRent = Number(form.rent) || 0;
  const annualRent = monthlyRent * 12;
  const grossYieldPct = price > 0 && annualRent > 0 ? (annualRent / price) * 100 : 0;
  const hasYield = grossYieldPct > 0;

  const annualGrossIncome = Number(form.grossIncome) || 0;
  const annualOpex = Number(form.operatingExpenses) || 0;
  const effectiveAnnualIncome = annualGrossIncome > 0 ? annualGrossIncome : annualRent;
  const annualCashflow =
    effectiveAnnualIncome > 0 && annualOpex > 0
      ? effectiveAnnualIncome - annualOpex
      : 0;
  const hasCashflow = annualCashflow !== 0;

  const hasAnyMetric = hasProfit || hasYield || hasCashflow;

  const isOccupied = form.status === 'Tenant Occupied';
  const rentLabel = isOccupied
    ? 'Monthly Rent (Required — tenant in place)'
    : 'Monthly Rent (Optional — auto-estimated from area average if blank)';

  const dollarStart = {
    startAdornment: <InputAdornment position="start">$</InputAdornment>,
  };

  return (
    <Box>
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

      {/* INVESTOR METRICS — ARV / Rehab / Rent row */}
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
        Investor Metrics
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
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
        <TextField
          label={rentLabel}
          variant="outlined"
          size="small"
          value={form.rent || ''}
          onChange={(e) => onChange('rent', e.target.value)}
          placeholder={isOccupied ? 'Actual rent — required' : 'Leave blank to auto-estimate'}
          required={isOccupied}
          InputLabelProps={{ sx: { fontSize: 12 } }}
          InputProps={dollarStart}
          inputProps={{ sx: { fontSize: 13 } }}
          sx={{
            ...(isOccupied && {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(182, 138, 55, 0.45)',
              },
            }),
          }}
        />
      </Box>

      {/* LIVE DEAL METRICS — auto-computed dashboard:
            • Estimated Profit (flip)  = ARV − (Asking + Rehab)
            • Gross Yield % (rental)   = (Monthly Rent × 12) ÷ Asking × 100
            • Annual Cashflow          = Annual Income − Operating Expenses
          Each row only renders when its inputs are present, so flip-only
          deals show profit, rental deals show yield/cashflow, hybrid
          deals show everything. */}
      <Box
        sx={{
          mb: 3,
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
        {/* Profit row — flip deal */}
        <MetricRow
          label="Estimated Profit"
          formula={
            arv > 0 && (price > 0 || rehab > 0)
              ? `ARV ${fmt$(arv)} − (Asking ${fmt$(price)} + Rehab ${fmt$(rehab)})`
              : 'ARV − (Asking Price + Rehab)'
          }
          value={fmt$(estProfit)}
          dark={hasAnyMetric}
          dim={!hasProfit}
        />

        {/* Gross Yield row — rental deal */}
        {hasYield && (
          <>
            <MetricDivider dark={hasAnyMetric} />
            <MetricRow
              label="Gross Yield"
              formula={`Annual Rent ${fmt$(annualRent)} ÷ Asking ${fmt$(price)}`}
              value={fmtPct(grossYieldPct)}
              dark={hasAnyMetric}
            />
          </>
        )}

        {/* Annual Cashflow row — rental income vs expenses */}
        {hasCashflow && (
          <>
            <MetricDivider dark={hasAnyMetric} />
            <MetricRow
              label="Annual Cashflow"
              formula={
                annualGrossIncome > 0
                  ? `Gross Income ${fmt$(annualGrossIncome)} − Op Ex ${fmt$(annualOpex)}`
                  : `Annual Rent ${fmt$(annualRent)} − Op Ex ${fmt$(annualOpex)}`
              }
              value={fmt$(annualCashflow)}
              dark={hasAnyMetric}
              negative={annualCashflow < 0}
            />
          </>
        )}
      </Box>

      {/* OPTIONAL — Gross income / Operating expenses (for cap-rate calc) */}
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
        Optional Income Details
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 2,
        }}
      >
        <TextField
          label="Gross Income (Optional)"
          variant="outlined"
          size="small"
          value={form.grossIncome || ''}
          onChange={(e) => onChange('grossIncome', e.target.value)}
          placeholder="Annual gross income"
          InputLabelProps={{ sx: { fontSize: 13 } }}
          InputProps={dollarStart}
          inputProps={{ sx: { fontSize: 13 } }}
        />
        <TextField
          label="Operating Expenses (Optional)"
          variant="outlined"
          size="small"
          value={form.operatingExpenses || ''}
          onChange={(e) => onChange('operatingExpenses', e.target.value)}
          placeholder="Annual operating expenses"
          InputLabelProps={{ sx: { fontSize: 13 } }}
          InputProps={dollarStart}
          inputProps={{ sx: { fontSize: 13 } }}
        />
      </Box>
    </Box>
  );
};

export default PricingSection;
