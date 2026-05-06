import React from 'react';
import { Box, Typography, FormControlLabel, Checkbox, Radio } from '@mui/material';

const FeaturesConditionSection = ({ form, onArrayChange }) => {
  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Features & Condition
      </Typography>

      {/* House Condition and Status (side-by-side) */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        {/* House Condition */}
        <Box sx={{ flex: '1 1 48%', border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>House Condition</Typography>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            {['Turnkey', 'Needs Rehabilitation'].map((label) => (
              <FormControlLabel
                key={label}
                control={
                  <Checkbox
                    checked={form.houseCondition.includes(label)}
                    onChange={() => onArrayChange('houseCondition', label)}
                    sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                  />
                }
                label={label}
              />
            ))}
          </Box>
        </Box>
        {/* Property Status */}
        <Box sx={{ flex: '1 1 48%', border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Status</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {['Vacant', 'Tenant Occupied', 'Owner Occupied', 'Under Renovation'].map((label) => (
              <Box key={label} sx={{ flex: '1 1 48%', minWidth: '180px' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.status === label}
                      onChange={() => onArrayChange('status', label)}
                      sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    />
                  }
                  label={label}
                />
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Roof Type and View (side-by-side) */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        {/* Roof Type */}
        <Box sx={{ flex: '1 1 48%', border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Roof Type (Optional)</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
              {['Asphalt', 'Shingle', 'Built-up', 'Slate'].map((label) => (
                <FormControlLabel
                  key={label}
                  control={
                    <Checkbox
                      checked={form.roofType.includes(label)}
                      onChange={() => onArrayChange('roofType', label)}
                      sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
            <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
              {['Composition', 'Tile', 'Metal', 'Other'].map((label) => (
                <FormControlLabel
                  key={label}
                  control={
                    <Checkbox
                      checked={form.roofType.includes(label)}
                      onChange={() => onArrayChange('roofType', label)}
                      sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
          </Box>
        </Box>

        {/* View */}
        <Box sx={{ flex: '1 1 48%', border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>View (Optional)</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
              {['City', 'Mountain', 'Territorial', 'Water'].map((label) => (
                <FormControlLabel
                  key={label}
                  control={
                    <Checkbox
                      checked={form.view.includes(label)}
                      onChange={() => onArrayChange('view', label)}
                      sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
            <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
              {['Park', 'Lake', 'Sea', 'None'].map((label) => (
                <FormControlLabel
                  key={label}
                  control={
                    <Checkbox
                      checked={form.view.includes(label)}
                      onChange={() => onArrayChange('view', label)}
                      sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Parking Type */}
      <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 2, p: 2, mb: 4 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Parking Type (Optional)</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
            {['Carport', 'Off-street', 'On-street'].map((label) => (
              <FormControlLabel
                key={label}
                control={
                  <Checkbox
                    checked={form.parkingType.includes(label)}
                    onChange={() => onArrayChange('parkingType', label)}
                    sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                  />
                }
                label={label}
              />
            ))}
          </Box>
          <Box sx={{ flex: '1 1 48%', display: 'flex', flexDirection: 'column' }}>
            {['Garage-Attached', 'Garage-Detached', 'None'].map((label) => (
              <FormControlLabel
                key={label}
                control={
                  <Checkbox
                    checked={form.parkingType.includes(label)}
                    onChange={() => onArrayChange('parkingType', label)}
                    sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }}
                  />
                }
                label={label}
              />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default FeaturesConditionSection; 