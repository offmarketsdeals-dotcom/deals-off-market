import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';

function RegularRentTable({ propertyId }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['rent-comps', propertyId],
    queryFn: () => ApiService.getRegularReport(propertyId),
    enabled: !!propertyId,
    retry: false,
  });
  const rentComps = data?.data || [];

  if (isLoading) {
    return <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>;
  }
  if (isError) {
    return <Box sx={{ color: 'red', textAlign: 'center', py: 3 }}>{error?.message || 'Failed to load rent data.'}</Box>;
  }

  return (
    <>
      <Typography fontSize={20} fontWeight={700} sx={{ mb: 0.5, color: '#6C6C6C' }}>
        Regular Rent
      </Typography>
      <Typography fontSize={14} color="#979797" sx={{ mb: 2 }}>
        Recent rental prices of similar properties
      </Typography>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <TableContainer sx={{ minWidth: 700, borderRadius: 2, boxShadow: 0 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: '#f7f7f7' }}>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopLeftRadius: 12 }}> 
                  <LocationOnIcon sx={{ fontSize: 18, verticalAlign: 'middle', mr: 0.5 ,mb:0.4}} /> Address
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>City</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Rent Price</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bedrooms</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bathrooms</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopRightRadius: 12 }}>Area</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rentComps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" fontSize={14} sx={{ py: 3 }}>No rent data found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rentComps.map((row, idx) => (
                  <TableRow key={idx} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#faf9f6' }, '&:last-child td, &:last-child th': { borderBottom: 0 } }}>
                    <TableCell sx={{ fontWeight: 500, fontSize: 14 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: '#b87a00' }} />
                        <span>{row.address}</span>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontSize: 14 }}>{row.city}</TableCell>
                    <TableCell sx={{ color: '#da9500', fontWeight: 700, fontSize: 14 }}>
                      ${row.rent?.toLocaleString() || '-'}
                    </TableCell>
                    <TableCell sx={{ fontSize: 14 }}>{row.bedrooms || '-'}</TableCell>
                    <TableCell sx={{ fontSize: 14 }}>{row.bathrooms || '-'}</TableCell>
                    <TableCell sx={{ fontSize: 14 }}>{row.area || '-'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}

export default RegularRentTable; 