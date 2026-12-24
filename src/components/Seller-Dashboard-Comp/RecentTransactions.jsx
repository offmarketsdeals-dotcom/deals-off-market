import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Chip, ButtonGroup, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import cardImg from '../../assets/no-photo.svg';
import Home2Svg from '../../assets/SVG/home2.svg';

const RecentTransactions = ({ properties = [] }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Helper for formatting numbers with commas
  const formatNumber = (val) => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) ? num.toLocaleString() : val;
  };

  return (
    <Paper sx={{ p: { xs: 1, sm: 2 }, mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" fontSize={isMobile ? 15 : 20}>Most Viewed Properties</Typography>
      </Box>
      {properties.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 4, minHeight: 200 }}>
          <img src={Home2Svg} alt="No properties" style={{ width: 60, height: 60, marginBottom: 12, opacity: 0.7 }} />
          <Typography color="text.secondary" fontSize={16} sx={{ mb: 1, fontWeight: 500 }}>
            No viewed properties yet
          </Typography>
          <Typography color="text.secondary" fontSize={14} textAlign="center">
            Your property views will appear here once users start viewing your listings.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: '100%', overflowX: isMobile ? 'auto' : 'visible' }}>
          <TableContainer>
            <Table size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>No.</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Property</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>City</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Price</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Bedrooms</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Bathrooms</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Area</TableCell>
                  <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>Views</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {properties.slice(0, 5).map((property, idx) => (
                  <TableRow key={property._id || idx}>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{idx + 1}</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box component="img" src={property.images[property.mainPhotoIndex || 0] || cardImg} sx={{ width: isMobile ? 28 : 40, height: isMobile ? 28 : 40, mr: 1, borderRadius: 1 }} />
                        {property.title}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{property.location?.address?.city || 'N/A'}</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{`$${formatNumber(property.price)}`}</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{property.bedrooms}</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{property.bathrooms}</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{property.area} m²</TableCell>
                    <TableCell sx={{ fontSize: isMobile ? 11 : 14 }}>{property.totalViews || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Paper>
  );
};

RecentTransactions.propTypes = {
  properties: PropTypes.array,
};

export default RecentTransactions; 