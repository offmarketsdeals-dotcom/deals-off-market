import React, { useState, useEffect } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Stack, Paper, CircularProgress, Tabs, Tab } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import KingBedIcon from '@mui/icons-material/KingBed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import StraightenIcon from '@mui/icons-material/Straighten';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import UploadSvg from '../../assets/SVG/upload.svg';
import Home2Svg from '../../assets/SVG/home2.svg';
import RegularRentTable from './RegularRentTable';
import WalkScoreWidget from './WalkScoreWidget';
import NearbyPlaces from './NearbyPlaces';

const ComparableSalesTable = ({ propertyId, property }) => {
  const [tab, setTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
  };

  return (
    <Box
      sx={{
        mt: 4,
        bgcolor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.2)',
        borderRadius: '14px',
        p: { xs: 2, md: 3 },
        boxShadow:
          '0 12px 28px -10px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        minHeight: 350,
      }}
    >
      <Box
        sx={{
          mb: 2.5,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          // Horizontal scroll on mobile so all tabs are reachable without
          // clipping — gold scrollbar hidden but momentum preserved.
          overflowX: 'auto',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons={false}
          sx={{
            minHeight: 0,
            '& .MuiTabs-flexContainer': { gap: 0.5 },
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: '3px 3px 0 0',
              background:
                'linear-gradient(90deg, #B68A37 0%, #EFD58A 50%, #B68A37 100%)',
            },
            '& .MuiTab-root': {
              minHeight: 0,
              py: 1.4,
              px: 2,
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#7C786E',
              borderRadius: '8px 8px 0 0',
              transition: 'all 0.2s ease',
              '&:hover': {
                color: '#7B5A1F',
                bgcolor: 'rgba(182, 138, 55, 0.06)',
              },
              '&.Mui-selected': {
                color: '#7B5A1F',
                fontWeight: 800,
              },
              '&.Mui-focusVisible': {
                bgcolor: 'rgba(182, 138, 55, 0.1)',
              },
            },
          }}
        >
          <Tab label="Comparable Sales" />
          <Tab label="Regular Rent" />
          <Tab label="Section 8 Rent" />
          <Tab label="Walk Score" />
          <Tab label="Nearby Places" />
        </Tabs>
      </Box>
      {tab === 0 && (
        <ComparableSalesPanel propertyId={propertyId} />
      )}
      {tab === 1 && (
        <RegularRentTable propertyId={propertyId} />
      )}
      {tab === 2 && (
        <Box sx={{ width: '100%', height: 450, mt: 2, borderRadius: 2, overflow: 'hidden', boxShadow: 1 }}>
          <iframe
            src="https://apps.cmha.net/rentdetermination/"
            title="Payment Standards"
            width="100%"
            height="100%"
            style={{ border: 'none', borderRadius: 8 }}
            allowFullScreen
          />
        </Box>
      )}
      {tab === 3 && (
        <Box sx={{ width: '100%', height: 500, mt: 2, borderRadius: 2, overflow: 'hidden', boxShadow: 1 }}>
          <WalkScoreWidget property={property} />
        </Box>
      )}
      {tab === 4 && (
        <Box sx={{ mt: 2 }}>
          <NearbyPlaces propertyId={propertyId} />
        </Box>
      )}
    </Box>
  );
};

function ComparableSalesPanel({ propertyId }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['comps', propertyId],
    queryFn: () => ApiService.getComparableSales(propertyId),
    enabled: !!propertyId,
    retry: false,
  });
  const comps = data?.data || [];

  if (isLoading) {
    return <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>;
  }
  if (isError) {
    return <Box sx={{ color: 'red', textAlign: 'center', py: 3 }}>{error?.message || 'Failed to load comparable sales.'}</Box>;
  }

  return (
    <>
      <Typography fontSize={20} fontWeight={700} sx={{ mb: 0.5, color: '#6C6C6C' }}>
        Comparable Sales (COMPS)
      </Typography>
      <Typography fontSize={14} color="#979797" sx={{ mb: 2 }}>
        Recent sales of similar properties to estimate value
      </Typography>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <TableContainer sx={{ minWidth: 700, borderRadius: 2, boxShadow: 0 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: '#f7f7f7' }}>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopLeftRadius: 12 }}> <LocationOnIcon sx={{ fontSize: 18, verticalAlign: 'middle', mr: 0.5 ,mb:0.4}} /> Address</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>City</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Last Sale Price</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bedrooms</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bathrooms</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopRightRadius: 12 }}>Area</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {comps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" fontSize={14} sx={{ py: 3 }}>No comparable sales found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                comps.map((row, idx) => (
                  <TableRow key={idx} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#faf9f6' }, '&:last-child td, &:last-child th': { borderBottom: 0 } }}>
                    <TableCell sx={{ fontWeight: 500, fontSize: 14 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: '#b87a00' }} />
                        <span>{row.address}</span>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontSize: 14 }}>{row.city}</TableCell>
                    <TableCell sx={{ color: '#da9500', fontWeight: 700, fontSize: 14 }}>
                      ${row.lastSalePrice?.toLocaleString() || '-'}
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



export default ComparableSalesTable; 