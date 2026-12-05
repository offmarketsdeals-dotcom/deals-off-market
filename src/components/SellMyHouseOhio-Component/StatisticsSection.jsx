import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const StatisticsSection = () => {
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'row', 
      gap: 3, 
      justifyContent: 'center',
      mt: 4
    }}>
      <Paper elevation={2} sx={{ 
        p: 4, 
        textAlign: 'center', 
        minWidth: '300px',
        bgcolor: 'background.paper',
        borderRadius: 2
      }}>
        <Typography variant="h2" fontWeight={700} color="primary.main" gutterBottom>
          100+
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Properties Purchased Since 2013
        </Typography>
      </Paper>
      
      <Paper elevation={2} sx={{ 
        p: 4, 
        textAlign: 'center', 
        minWidth: '300px',
        bgcolor: 'background.paper',
        borderRadius: 2
      }}>
        <Typography variant="h2" fontWeight={700} color="primary.main" gutterBottom>
          72hrs
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Average Closing Time
        </Typography>
      </Paper>
      
      <Paper elevation={2} sx={{ 
        p: 4, 
        textAlign: 'center', 
        minWidth: '300px',
        bgcolor: 'background.paper',
        borderRadius: 2
      }}>
        <Typography variant="h2" fontWeight={700} color="primary.main" gutterBottom>
          $50M+
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Investment Capital
        </Typography>
      </Paper>
    </Box>
  );
};

export default StatisticsSection; 