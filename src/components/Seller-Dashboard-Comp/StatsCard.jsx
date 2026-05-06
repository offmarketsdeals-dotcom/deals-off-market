import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const StatsCard = ({ title, value, percentage, percentageColor, bgColor, textColor, period = 'month' }) => {
  const getPeriodText = () => {
    switch (period) {
      case 'day':
        return 'From last day';
      case 'month':
        return 'From last month';
      default:
        return 'From last month';
    }
  };

  return (
    <Paper sx={{ p: 2, bgcolor: bgColor, color: textColor, borderRadius: 2, minWidth: { xs: 0, sm: 180, md: 220 }, height: 120 }}>
      <Typography variant="subtitle1" mb={1}>{title}</Typography>
      <Typography variant="h5" fontWeight={600} mb={0.5}>{value}</Typography>
      {percentage && (
        <Typography fontSize={12} sx={{ color: percentageColor }}>{percentage} {getPeriodText()}</Typography>
      )}
    </Paper>
  );
};

export default StatsCard; 