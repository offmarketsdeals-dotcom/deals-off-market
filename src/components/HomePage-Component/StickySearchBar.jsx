import React, { useEffect, useState } from 'react';
import { Box, Container, Slide } from '@mui/material';
import HeroSearchForm from './HeroSearchForm';

const StickySearchBar = ({ revealAfter = 600 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > revealAfter);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [revealAfter]);

  return (
    <Slide direction="down" in={visible} mountOnEnter unmountOnExit>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          py: 1.25,
          px: 2,
          background:
            'linear-gradient(180deg, rgba(11, 12, 13, 0.92) 0%, rgba(20, 18, 10, 0.85) 100%)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(239, 213, 138, 0.2)',
          boxShadow: '0 12px 32px -10px rgba(0, 0, 0, 0.4)',
        }}
      >
        <Container maxWidth="lg">
          <HeroSearchForm variant="compact" />
        </Container>
      </Box>
    </Slide>
  );
};

export default StickySearchBar;
