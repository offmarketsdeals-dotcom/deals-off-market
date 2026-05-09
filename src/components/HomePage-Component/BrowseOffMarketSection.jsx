import React from 'react';
import { Box, Container } from '@mui/material';
import OffMarketCard from './OffMarketCard';
import SectionHeader from './SectionHeader';
import home1Icon from '../../assets/SVG/home1.svg';
import home2Icon from '../../assets/SVG/home2.svg';

const PAGE_BG = '#F7F3E9';

const BrowseOffMarketSection = () => {
  return (
    <Box
      sx={{
        py: { xs: 6, md: 9 },
        background:
          'linear-gradient(180deg, #FBF7EC 0%, #F7F3E9 100%)',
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
          eyebrow="Pick Your Side"
          title="Browse Off-Market Properties"
          subtitle="Buying or selling — pick the path that's right for you."
          align="left"
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 3, md: 3.5 },
          }}
        >
          <OffMarketCard
            iconSrc={home1Icon}
            title="Buy a property"
            description="Find your perfect investment with curated off-market deals."
            buttonText="Find a home"
          />
          <OffMarketCard
            iconSrc={home2Icon}
            title="Sell a property"
            description="Get your deal in front of motivated investors today."
            buttonText="Place an Ad"
          />
        </Box>
      </Container>
    </Box>
  );
};

export default BrowseOffMarketSection;
