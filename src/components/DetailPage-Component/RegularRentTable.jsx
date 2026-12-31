import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { maskStreet } from '../../utils/address';
import CompCard from './CompCard';

function RegularRentTable({ propertyId }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['rent-comps', propertyId],
    queryFn: () => ApiService.getRegularReport(propertyId),
    enabled: !!propertyId,
    retry: false,
    // Mirrors the comps panel: the backend saves RentCast answers;
    // these windows additionally avoid backend pings on repeat visits
    // within the same session.
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
  const { isAuthenticated } = useApp();
  // Comparables are other people's addresses: hide their house numbers from visitors.
  const rentComps = (data?.data || []).map((row) => (isAuthenticated ? row : { ...row, address: maskStreet(row.address) }));

  if (isLoading) {
    return <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>;
  }
  if (isError) {
    return <Box sx={{ color: 'red', textAlign: 'center', py: 3 }}>{error?.message || 'Failed to load rent data.'}</Box>;
  }

  return (
    <>
      <Typography fontSize={20} fontWeight={700} sx={{ mb: 0.5, color: '#161616' }}>
        Regular Rent
      </Typography>
      <Typography fontSize={14} color="#7C786E" sx={{ mb: 2 }}>
        Listed rents of similar properties
      </Typography>

      {rentComps.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary" fontSize={14}>{data?.message === 'unavailable' ? 'Rent comparables are not available right now. Please check back later.' : 'No rent data found.'}</Typography>
        </Box>
      ) : (
        <>
          {/* Desktop: full table */}
          <Box sx={{ width: '100%', overflowX: 'auto', display: { xs: 'none', md: 'block' } }}>
            <TableContainer sx={{ borderRadius: 2, boxShadow: 0 }}>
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
                  {rentComps.map((row, idx) => (
                    <TableRow key={idx} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#faf9f6' }, '&:last-child td, &:last-child th': { borderBottom: 0 } }}>
                      <TableCell sx={{ fontWeight: 500, fontSize: 14 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: '#B68A37' }} />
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* Mobile: stacked cards */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5 }}>
            {rentComps.map((row, idx) => (
              <CompCard
                key={idx}
                address={row.address}
                city={row.city}
                priceLabel="Rent / mo"
                price={row.rent}
                bedrooms={row.bedrooms}
                bathrooms={row.bathrooms}
                area={row.area}
              />
            ))}
          </Box>
        </>
      )}
    </>
  );
}

export default RegularRentTable;
