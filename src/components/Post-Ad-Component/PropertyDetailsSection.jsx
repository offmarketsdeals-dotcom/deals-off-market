import React from 'react';
import { Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';

const PropertyDetailsSection = ({ form, onChange }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['all-home-types'],
    queryFn: () => ApiService.getAllHomeTypes(),
  });

  const homeTypes = data?.data || [];

  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Property Details
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, flexWrap: 'wrap' }}>
          <FormControl sx={{ flex: '1 1 48%' }} size="small">
            <InputLabel sx={{ fontSize: 13 }}>Home Type</InputLabel>
            <Select
              label="Home Type"
              value={form.homeType}
              onChange={e => onChange('homeType', e.target.value)}
              sx={{ '.MuiSelect-select': { fontSize: 13 } }}
              disabled={isLoading}
            >
              {isLoading ? (
                <MenuItem value="" disabled><CircularProgress size={18} /></MenuItem>
              ) : (
                homeTypes.map(type => (
                  <MenuItem key={type._id} value={type._id} sx={{ fontSize: 13 }}>{type.name}</MenuItem>
                ))
              )}
            </Select>
          </FormControl>
          <TextField
            label="Bedrooms"
            variant="outlined"
            size="small"
            value={form.bedrooms}
            onChange={e => onChange('bedrooms', e.target.value)}
            sx={{ flex: '1 1 48%' }}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, flexWrap: 'wrap' }}>
          <TextField
            label="Bathrooms"
            variant="outlined"
            size="small"
            value={form.bathrooms}
            onChange={e => onChange('bathrooms', e.target.value)}
            sx={{ flex: '1 1 48%' }}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
          />
          <TextField
            label="Square Feet"
            variant="outlined"
            size="small"
            value={form.squareFeet}
            onChange={e => onChange('squareFeet', e.target.value)}
            sx={{ flex: '1 1 48%' }}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, flexWrap: 'wrap' }}>
          <TextField
            label="Year Built"
            variant="outlined"
            size="small"
            value={form.yearBuilt}
            onChange={e => onChange('yearBuilt', e.target.value)}
            sx={{ flex: '1 1 48%' }}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default PropertyDetailsSection; 