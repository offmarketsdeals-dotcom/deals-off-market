import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, Skeleton } from '@mui/material';
import { Home } from 'lucide-react';
import ApiService from '../../api/api_service';

// Premium black + gold + cream (matches /contact, the approved reference).
const GOLD = '#3A7D44';
const INK = '#161616';
const MUTED = '#7C786E';
const GREEN = '#3A7D44';
const goldText = 'linear-gradient(135deg, #3A7D44 0%, #2C5E34 100%)';

const formatSaleDate = (d) => {
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '—';
  return `${dt.toLocaleString('en-US', { month: 'long' })} ${dt.getFullYear()}`;
};

const formatPrice = (price) => {
  const num = Number(price);
  return !isNaN(num) && isFinite(num) ? `$${num.toLocaleString()}` : '—';
};

const headCellSx = {
  color: MUTED,
  fontSize: '0.78rem',
  fontWeight: 700,
  letterSpacing: '0.04em',
  py: 1.75,
  px: 2,
  whiteSpace: 'nowrap',
};

const bodyCellSx = {
  py: 2,
  px: 2,
  fontSize: '0.9rem',
  color: '#3A3A3A',
  whiteSpace: 'nowrap',
  borderTop: '1px solid rgba(58,125,68,0.14)',
};

const SoldPropertiesTableSection = () => {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await ApiService.getRecentlySold(12);
        const live = (res?.data?.items || []).map((it) => ({
          address: it.address,
          location: [it.city, it.state].filter(Boolean).join(', ') + (it.zipCode ? ` ${it.zipCode}` : ''),
          city: it.city || '',
          saleDate: formatSaleDate(it.soldAt),
          type: it.propertyType,
          price: formatPrice(it.price),
          image: it.image,
        }));
        if (alive) {
          setRows(live);
          setCount(res?.data?.count || 0);
        }
      } catch (e) {
        console.error('Recently sold (table) fetch failed:', e);
        if (alive) {
          setRows([]);
          setCount(0);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Real data only — no dummy rows. Empty state renders when nothing is sold yet.
  const hasRows = rows.length > 0;

  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: 'linear-gradient(180deg, #FBF7EF 0%, #FFFFFF 100%)',
      }}
    >
      <Container maxWidth="lg">
        {/* Heading row — title on the left, the headline stat on the right */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            gap: 3,
            mb: 5,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: '0.85rem',
                fontWeight: 800,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                mb: 1.5,
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Our Track Record
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontFamily: '"Sora", sans-serif',
                fontWeight: 800,
                color: INK,
                fontSize: { xs: '1.9rem', md: '2.6rem' },
                lineHeight: 1.12,
                mb: 1.5,
              }}
            >
              Recently Sold Properties
            </Typography>
            <Typography sx={{ color: MUTED, fontSize: '1rem', lineHeight: 1.6, maxWidth: 560 }}>
              Examples of off-market properties sold through our network of cash investors in Ohio.
            </Typography>
          </Box>

          {count > 0 && (
            <Box sx={{ textAlign: { xs: 'left', md: 'right' }, flexShrink: 0 }}>
              <Typography
                sx={{
                  fontFamily: '"Sora", sans-serif',
                  fontWeight: 800,
                  fontSize: { xs: '2rem', md: '2.6rem' },
                  lineHeight: 1,
                  background: goldText,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {count} {count === 1 ? "Property" : "Properties"} Sold
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: '0.95rem', mt: 0.5 }}>
                in the last 12 months
              </Typography>
            </Box>
          )}
        </Box>

        {/* Empty state — no real sold property yet. No dummy rows. */}
        {!loading && !hasRows ? (
          <Box
            sx={{
              borderRadius: '20px',
              backgroundColor: '#fff',
              border: `1px dashed ${GOLD}55`,
              boxShadow: '0 18px 44px -26px rgba(20,18,10,0.35)',
              px: { xs: 3, md: 5 },
              py: { xs: 7, md: 9 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2.5,
                background: 'rgba(58,125,68,0.10)',
                border: `1px solid ${GOLD}44`,
              }}
            >
              <Home size={30} color="#2C5E34" />
            </Box>
            <Typography
              sx={{
                fontFamily: '"Sora", sans-serif',
                fontWeight: 800,
                color: INK,
                fontSize: { xs: '1.3rem', md: '1.6rem' },
                mb: 1,
              }}
            >
              No sold properties yet
            </Typography>
            <Typography sx={{ color: MUTED, fontSize: '0.98rem', lineHeight: 1.6, maxWidth: 480 }}>
              As we close off-market deals through our network of cash investors, they’ll be
              listed right here. Check back soon.
            </Typography>
          </Box>
        ) : (
        <Box
          sx={{
            borderRadius: '20px',
            backgroundColor: '#fff',
            border: '1px solid rgba(58,125,68,0.18)',
            boxShadow: '0 18px 44px -26px rgba(20,18,10,0.35)',
            overflowX: 'auto',
          }}
        >
          <Box component="table" sx={{ width: '100%', minWidth: 720, borderCollapse: 'collapse' }}>
            <Box component="thead" sx={{ backgroundColor: 'rgba(58,125,68,0.06)' }}>
              <Box component="tr">
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left', pl: 3 }}>Property</Box>
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left' }}>City</Box>
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left' }}>Sale Date</Box>
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left' }}>Property Type</Box>
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left' }}>Sold Price</Box>
                <Box component="th" sx={{ ...headCellSx, textAlign: 'left' }}>Status</Box>
              </Box>
            </Box>
            <Box component="tbody">
              {loading
                ? [0, 1, 2, 3].map((i) => (
                    <Box component="tr" key={i}>
                      {[0, 1, 2, 3, 4, 5].map((c) => (
                        <Box component="td" key={c} sx={{ ...bodyCellSx, pl: c === 0 ? 3 : 2 }}>
                          <Skeleton width={c === 0 ? 180 : 80} height={20} />
                        </Box>
                      ))}
                    </Box>
                  ))
                : rows.map((r, i) => (
                    <Box
                      component="tr"
                      key={i}
                      sx={{ transition: 'background 0.2s ease', '&:hover': { backgroundColor: 'rgba(58,125,68,0.05)' } }}
                    >
                      {/* Property — thumbnail + address */}
                      <Box component="td" sx={{ ...bodyCellSx, pl: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
                          <Box
                            component="img"
                            src={r.image}
                            alt={r.address}
                            loading="lazy"
                            sx={{
                              width: 52,
                              height: 52,
                              borderRadius: '10px',
                              objectFit: 'cover',
                              flexShrink: 0,
                              border: '1px solid rgba(58,125,68,0.2)',
                            }}
                          />
                          <Box>
                            <Typography sx={{ fontWeight: 700, color: INK, fontSize: '0.92rem' }}>
                              {r.address}
                            </Typography>
                            <Typography sx={{ color: MUTED, fontSize: '0.78rem' }}>{r.location}</Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Box component="td" sx={bodyCellSx}>{r.city}</Box>
                      <Box component="td" sx={bodyCellSx}>{r.saleDate}</Box>
                      <Box component="td" sx={bodyCellSx}>{r.type}</Box>
                      <Box component="td" sx={{ ...bodyCellSx, fontWeight: 800, color: INK }}>{r.price}</Box>
                      <Box component="td" sx={bodyCellSx}>
                        <Box
                          component="span"
                          sx={{
                            display: 'inline-block',
                            px: 1.4,
                            py: 0.4,
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            letterSpacing: '0.04em',
                            color: GREEN,
                            backgroundColor: 'rgba(58,125,68,0.12)',
                            border: '1px solid rgba(58,125,68,0.3)',
                          }}
                        >
                          SOLD
                        </Box>
                      </Box>
                    </Box>
                  ))}
            </Box>
          </Box>
        </Box>
        )}
      </Container>
    </Box>
  );
};

export default SoldPropertiesTableSection;
