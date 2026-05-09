import React from 'react';
import { Box, Container, Typography, Button } from '@mui/material';
import { MapPin, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SectionHeader from './SectionHeader';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldButtonShine = `linear-gradient(
  90deg,
  #B68A37 0%,
  #F5DC9A 50%,
  #B68A37 100%
)`;

// Cleveland-area Google Maps embed — zoom level 11 covers Cleveland metro
const MAP_SRC =
  'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d101107.99012842544!2d-81.8186899!3d41.4823209!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus';

const ServiceAreaMap = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        py: { xs: 6, md: 9 },
        background:
          'linear-gradient(180deg, #F4EEDC 0%, #F7F3E9 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.35) 50%, transparent 100%)',
        },
      }}
    >
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="Where We Operate"
          title="Active in Cleveland & Beyond"
          subtitle="Off-market deals sourced and matched within the markets where our investor network is most active."
          align="center"
        />

        <Box
          sx={{
            position: 'relative',
            borderRadius: '18px',
            overflow: 'hidden',
            border: '1px solid rgba(182, 138, 55, 0.25)',
            boxShadow:
              '0 24px 50px -16px rgba(123, 90, 31, 0.25), 0 10px 20px -6px rgba(20, 18, 10, 0.15)',
            bgcolor: '#0F1011',
          }}
        >
          {/* Map iframe */}
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: { xs: 360, md: 480 },
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'linear-gradient(180deg, transparent 0%, transparent 60%, rgba(11, 16, 17, 0.55) 100%)',
              },
            }}
          >
            <Box
              component="iframe"
              src={MAP_SRC}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen=""
              title="OffMarket Service Area"
              sx={{
                width: '100%',
                height: '100%',
                border: 0,
                display: 'block',
                filter: 'saturate(0.9) contrast(1.05)',
              }}
            />
          </Box>

          {/* Bottom glass info bar */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              p: { xs: 2.5, md: 3 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              bgcolor: 'rgba(11, 16, 17, 0.78)',
              backdropFilter: 'blur(12px)',
              borderTop: '1px solid rgba(239, 213, 138, 0.25)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                color: '#fff',
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: 'rgba(239, 213, 138, 0.12)',
                  border: '1px solid rgba(239, 213, 138, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: GOLD_HIGHLIGHT,
                  flexShrink: 0,
                }}
              >
                <MapPin size={18} strokeWidth={2} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: GOLD_HIGHLIGHT,
                    opacity: 0.85,
                    mb: 0.25,
                  }}
                >
                  Primary Market
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: '1rem', md: '1.15rem' },
                    fontWeight: 700,
                    color: '#fff',
                    lineHeight: 1.2,
                  }}
                >
                  Cleveland, Ohio &amp; surrounding metro
                </Typography>
              </Box>
            </Box>

            <Button
              onClick={() => navigate('/search')}
              endIcon={<ArrowRight size={16} strokeWidth={2.2} />}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0,
                py: 1.2,
                px: 3,
                fontSize: '0.88rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: '#1B1408',
                background: goldButtonShine,
                borderRadius: '999px',
                border: '1px solid rgba(255, 235, 165, 0.55)',
                boxShadow:
                  '0 10px 22px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  background: goldButtonShine,
                  transform: 'translateY(-1px)',
                },
              }}
            >
              Browse Deals in This Area
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default ServiceAreaMap;
