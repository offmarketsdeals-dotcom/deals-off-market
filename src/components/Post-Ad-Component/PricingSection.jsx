import React from 'react';
import { Box, Typography, TextField, InputAdornment } from '@mui/material';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const GREEN_DEEP = '#0A3E1C';
const GREEN_BG = '#1B5E20';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';

const fmt$ = (n) => (n > 0 ? `$${Math.round(n).toLocaleString()}` : '—');

const PricingSection = ({ form, onChange }) => {
  // Client spec: EST. PROFIT = ARV - (ASKING PRICE + REHAB)
  // Auto-recomputes on every ARV / price / rehab change.
  const price = Number(form.listingPrice) || 0;
  const arv = Number(form.arv) || 0;
  const rehab = Number(form.rehab) || 0;
  const totalInvestment = price + rehab;
  const estProfit = arv > 0 && price > 0 ? arv - totalInvestment : 0;
  const hasProfit = estProfit > 0;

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

      {/* LIVE PROFIT CALCULATOR — per client spec:
            Total Investment = Asking Price + Rehab
            Est. Profit      = ARV − Total Investment
          Auto-updates as user types ARV / Rehab / Listing Price. */}
      <Box
        sx={{
          mb: 3,
          p: { xs: 2, md: 2.25 },
          borderRadius: '12px',
          background: hasProfit
            ? `linear-gradient(135deg, ${GREEN_BG} 0%, ${GREEN_DEEP} 100%)`
            : 'linear-gradient(135deg, rgba(182, 138, 55, 0.06) 0%, rgba(182, 138, 55, 0.12) 100%)',
          border: hasProfit
            ? '1px solid rgba(34, 197, 94, 0.4)'
            : `1px solid ${GOLD}`,
          color: hasProfit ? '#fff' : INK_HEADING,
          boxShadow: hasProfit
            ? '0 12px 26px -10px rgba(10, 62, 28, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)'
            : '0 6px 18px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ minWidth: 0, flex: '1 1 220px' }}>
            <Typography
              sx={{
                fontSize: '0.62rem',
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                opacity: hasProfit ? 0.9 : 0.7,
                color: hasProfit ? GOLD_HIGHLIGHT : GOLD_DEEP,
                lineHeight: 1,
                mb: 0.6,
              }}
            >
              Estimated Profit
            </Typography>
            <Typography
              sx={{
                fontSize: '0.72rem',
                opacity: hasProfit ? 0.78 : 0.72,
                color: hasProfit ? 'rgba(255, 255, 255, 0.85)' : INK_MUTED,
                lineHeight: 1.4,
              }}
            >
              ARV − (Asking Price + Rehab)
              {arv > 0 && (price > 0 || rehab > 0) && (
                <>
                  {' '}
                  <Box
                    component="span"
                    sx={{ opacity: 0.85, whiteSpace: 'nowrap' }}
                  >
                    = {fmt$(arv)} − {fmt$(totalInvestment)}
                  </Box>
                </>
              )}
            </Typography>
          </Box>
          <Typography
            sx={{
              fontFamily: '"Sora", "Inter", sans-serif',
              fontWeight: 800,
              fontSize: { xs: '1.5rem', md: '1.75rem' },
              lineHeight: 1,
              letterSpacing: '-0.01em',
              color: hasProfit ? '#fff' : INK_HEADING,
              whiteSpace: 'nowrap',
            }}
          >
            {fmt$(estProfit)}
          </Typography>
        </Box>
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
