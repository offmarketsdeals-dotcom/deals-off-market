import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const Loader = ({ message = 'Loading...' }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 150, width: '100%' }}>
    <CircularProgress color="primary" />
    <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: 15 }}>{message}</Typography>
  </Box>
);

export default Loader; 