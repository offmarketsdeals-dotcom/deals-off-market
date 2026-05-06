import React from 'react';
import { Card, CardContent, CardActions, Box, Skeleton, Stack, Button } from '@mui/material';

const PropertyCardSkeleton = () => (
  <Card sx={{ maxWidth: 270, borderRadius: 4, boxShadow: 3, minWidth: 270 }}>
    <Skeleton variant="rectangular" width="100%" height={180} sx={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }} />
    <CardContent sx={{ backgroundColor: 'secondary.main' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Skeleton variant="circular" width={24} height={24} sx={{ mr: 1 }} />
        <Skeleton variant="text" width={120} height={24} />
      </Box>
      <Skeleton variant="text" width={160} height={20} sx={{ mb: 1 }} />
      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Skeleton variant="rectangular" width={40} height={18} />
        <Skeleton variant="rectangular" width={40} height={18} />
        <Skeleton variant="rectangular" width={40} height={18} />
      </Stack>
      <Skeleton variant="text" width={100} height={18} />
    </CardContent>
    <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2, gap: 1, backgroundColor: 'secondary.main' }}>
      <Skeleton variant="text" width={60} height={24} />
      <Skeleton variant="rectangular" width={90} height={32} sx={{ borderRadius: 2 }} />
    </CardActions>
  </Card>
);

export default PropertyCardSkeleton; 