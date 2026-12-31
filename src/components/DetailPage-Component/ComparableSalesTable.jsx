import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Stack, Paper, CircularProgress } from '@mui/material';
import {
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import MapsHomeWorkOutlinedIcon from '@mui/icons-material/MapsHomeWorkOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import GppGoodOutlinedIcon from '@mui/icons-material/GppGoodOutlined';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import KingBedIcon from '@mui/icons-material/KingBed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import StraightenIcon from '@mui/icons-material/Straighten';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { maskStreet } from '../../utils/address';
import UploadSvg from '../../assets/SVG/upload.svg';
import Home2Svg from '../../assets/SVG/home2.svg';
import RegularRentTable from './RegularRentTable';
import WalkScoreWidget from './WalkScoreWidget';
import NearbyPlaces from './NearbyPlaces';
import CompCard from './CompCard';

const TABS = [
  { label: 'Property Overview', short: 'Overview', icon: MapsHomeWorkOutlinedIcon },
  { label: 'Comparable Sales', short: 'Comps', icon: TrendingUpIcon },
  { label: 'Regular Rent', short: 'Rent', icon: PaymentsOutlinedIcon },
  { label: 'Section 8 Rent', short: 'Sec 8', icon: GppGoodOutlinedIcon },
  { label: 'Walk Score', short: 'Walk', icon: DirectionsWalkIcon },
  { label: 'Nearby Places', short: 'Nearby', icon: StorefrontOutlinedIcon },
];

const ComparableSalesTable = ({ propertyId, property, overview }) => {
  const [tab, setTab] = useState(0);
  const tabsRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollHints = () => {
    const el = tabsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollHints();
    const el = tabsRef.current;
    if (!el) return;
    const onScroll = () => updateScrollHints();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScrollHints);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, []);

  const scrollByDir = (dir) => {
    const el = tabsRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  return (
    <Box
      sx={{
        minWidth: 0,
        bgcolor: '#fff',
        border: '1px solid #E4E2E3',
        borderRadius: '16px',
        p: { xs: 2, md: 3 },
      }}
    >
      {/* Custom pill-tab strip — replaces MUI Tabs to give a clearer
          clickable button feel per client feedback. Mobile-friendly with
          horizontal scroll + chevron hint buttons. */}
      <Box sx={{ position: 'relative', mb: 2.5, containerType: 'inline-size' }}>
        {/* Edge fades */}
        {canScrollLeft && (
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 32,
              pointerEvents: 'none',
              zIndex: 1,
              background:
                'linear-gradient(90deg, rgba(255, 255, 255, 0.95) 0%, transparent 100%)',
            }}
          />
        )}
        {canScrollRight && (
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: 32,
              pointerEvents: 'none',
              zIndex: 1,
              background:
                'linear-gradient(270deg, rgba(255, 255, 255, 0.95) 0%, transparent 100%)',
            }}
          />
        )}

        {/* Scroll buttons (visible only when overflow exists) */}
        {canScrollLeft && (
          <Box
            component="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Scroll tabs left"
            sx={{
              position: 'absolute',
              left: -6,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              width: 28,
              height: 28,
              borderRadius: '50%',
              bgcolor: '#fff',
              color: '#7B5A1F',
              border: '1px solid rgba(182, 138, 55, 0.35)',
              boxShadow: '0 4px 10px -2px rgba(123, 90, 31, 0.2)',
              cursor: 'pointer',
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              justifyContent: 'center',
              p: 0,
            }}
          >
            <ChevronLeft size={14} strokeWidth={2.4} />
          </Box>
        )}
        {canScrollRight && (
          <Box
            component="button"
            onClick={() => scrollByDir(1)}
            aria-label="Scroll tabs right"
            sx={{
              position: 'absolute',
              right: -6,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              width: 28,
              height: 28,
              borderRadius: '50%',
              bgcolor: '#fff',
              color: '#7B5A1F',
              border: '1px solid rgba(182, 138, 55, 0.35)',
              boxShadow: '0 4px 10px -2px rgba(123, 90, 31, 0.2)',
              cursor: 'pointer',
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              justifyContent: 'center',
              p: 0,
            }}
          >
            <ChevronRight size={14} strokeWidth={2.4} />
          </Box>
        )}

        <Box
          ref={tabsRef}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '4px',
            overflowX: 'auto',
            scrollSnapType: 'x proximity',
            pb: 1.5,
            borderBottom: '1px solid #E4E2E3',
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {TABS.map((t, idx) => {
            const active = tab === idx;
            const Icon = t.icon;
            return (
              <Box
                key={t.label}
                component="button"
                onClick={() => setTab(idx)}
                type="button"
                aria-pressed={active}
                sx={{
                  // One row: the pills scale with the panel so all six full names fit.
                  flex: '0 0 auto',
                  scrollSnapAlign: 'start',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  height: { xs: 32, sm: 30 },
                  px: 'clamp(6px, 1cqi, 12px)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 'clamp(10.5px, 1.5cqi, 11.5px)',
                  fontWeight: active ? 600 : 500,
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  borderRadius: '6px',
                  border: '1px solid',
                  transition: 'background-color 0.2s ease, border-color 0.2s ease',
                  '&:focus-visible': { outline: '2px solid #B88932', outlineOffset: '-2px' },
                  '@container (max-width: 679px)': { fontSize: '12px', px: '10px' },
                  ...(active
                    ? { background: 'linear-gradient(180deg, #FEFAEF 0%, #F9F0D8 100%)', color: '#2A2418', borderColor: '#EDE0BC', borderBottomColor: '#CDAD66' }
                    : { bgcolor: '#fff', color: '#4A4740', borderColor: '#EFEDED', '&:hover': { bgcolor: '#FEFBF3', borderColor: '#EDE0BC' } }),
                }}
              >
                <Icon sx={{ fontSize: 13 }} />
                {/* Full label on desktop, short label on mobile to fit */}
                <Box component="span" sx={{ display: 'inline', '@container (max-width: 679px)': { display: 'none' } }}>
                  {t.label}
                </Box>
                <Box component="span" sx={{ display: 'none', '@container (max-width: 679px)': { display: 'inline' } }}>
                  {t.short}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      {tab === 0 && overview}
      {tab === 1 && (
        <ComparableSalesPanel propertyId={propertyId} />
      )}
      {tab === 2 && (
        <RegularRentTable propertyId={propertyId} />
      )}
      {tab === 3 && (
        <Box
          sx={{
            width: '100%',
            height: { xs: 520, md: 450 },
            mt: 2,
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid rgba(182, 138, 55, 0.22)',
            boxShadow: '0 8px 20px -10px rgba(123, 90, 31, 0.18)',
          }}
        >
          <iframe
            src="https://apps.cmha.net/rentdetermination/"
            title="Payment Standards"
            width="100%"
            height="100%"
            style={{ border: 'none', display: 'block' }}
            allowFullScreen
          />
        </Box>
      )}
      {tab === 4 && (
        <Box sx={{ width: '100%', height: 500, mt: 2, borderRadius: 2, overflow: 'hidden', boxShadow: 1 }}>
          <WalkScoreWidget property={property} />
        </Box>
      )}
      {tab === 5 && (
        <Box sx={{ mt: 2 }}>
          <NearbyPlaces propertyId={propertyId} />
        </Box>
      )}
    </Box>
  );
};

// Sale dates are calendar days, so read them in UTC to keep the day.
const soldOn = (date) => (date
  ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  : '-');

function ComparableSalesPanel({ propertyId }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['comps', propertyId],
    queryFn: () => ApiService.getComparableSales(propertyId),
    enabled: !!propertyId,
    retry: false,
    // The backend saves RentCast answers and caps monthly requests, so cost
    // is already protected. These frontend windows additionally skip the
    // backend round-trip during a session — repeated tab switches / page
    // revisits inside ~30min reuse the in-memory data and fire zero calls.
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
  const { isAuthenticated } = useApp();
  // Comparables are other people's addresses: hide their house numbers from visitors.
  const comps = (data?.data || []).map((row) => (isAuthenticated ? row : { ...row, address: maskStreet(row.address) }));

  if (isLoading) {
    return <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>;
  }
  if (isError) {
    return <Box sx={{ color: 'red', textAlign: 'center', py: 3 }}>{error?.message || 'Failed to load comparable sales.'}</Box>;
  }

  return (
    <>
      <Typography fontSize={20} fontWeight={700} sx={{ mb: 0.5, color: '#161616' }}>
        Sold Properties (COMPS)
      </Typography>
      <Typography fontSize={14} color="#7C786E" sx={{ mb: 2 }}>
        Similar properties sold nearby in the last 12 months, from public records
      </Typography>

      {comps.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary" fontSize={14}>{data?.message === 'unavailable' ? 'Comparables are not available right now. Please check back later.' : 'No recorded sales found nearby. Some states do not publish sale prices.'}</Typography>
        </Box>
      ) : (
        <>
          {/* Desktop: full table */}
          <Box sx={{ width: '100%', overflowX: 'auto', display: { xs: 'none', md: 'block' } }}>
            <TableContainer sx={{ borderRadius: 2, boxShadow: 0 }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#f7f7f7' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopLeftRadius: 12 }}> <LocationOnIcon sx={{ fontSize: 18, verticalAlign: 'middle', mr: 0.5 ,mb:0.4}} /> Address</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>City</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Sold Price</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Sold Date</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bedrooms</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13 }}>Bathrooms</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#000000', fontSize: 13, borderTopRightRadius: 12 }}>Area</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {comps.map((row, idx) => (
                    <TableRow key={idx} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#faf9f6' }, '&:last-child td, &:last-child th': { borderBottom: 0 } }}>
                      <TableCell sx={{ fontWeight: 500, fontSize: 14 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: '#B68A37' }} />
                          <span>{row.address}</span>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 14 }}>{row.city}</TableCell>
                      <TableCell sx={{ color: '#da9500', fontWeight: 700, fontSize: 14 }}>
                        ${row.lastSalePrice?.toLocaleString() || '-'}
                      </TableCell>
                      <TableCell sx={{ fontSize: 14, whiteSpace: 'nowrap' }}>{soldOn(row.soldDate)}</TableCell>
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
            {comps.map((row, idx) => (
              <CompCard
                key={idx}
                address={row.address}
                city={row.city}
                priceLabel={`Sold ${soldOn(row.soldDate)}`}
                price={row.lastSalePrice}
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

export default ComparableSalesTable;
