import React from 'react';
import { Box, Typography, TextField } from '@mui/material';

const PricingSection = ({ form, onChange }) => {
  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Pricing
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        <TextField
          label="Listing Price"
          variant="outlined"
          size="small"
          value={form.listingPrice}
          onChange={e => onChange('listingPrice', e.target.value)}
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        <TextField
          label="Gross Income (Optional)"
          variant="outlined"
          size="small"
          value={form.grossIncome || ''}
          onChange={e => onChange('grossIncome', e.target.value)}
          placeholder="Annual gross income"
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />
        <TextField
          label="Operating Expenses (Optional)"
          variant="outlined"
          size="small"
          value={form.operatingExpenses || ''}
          onChange={e => onChange('operatingExpenses', e.target.value)}
          placeholder="Annual operating expenses"
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />
      </Box>
    </Box>
  );
};

export default PricingSection; 