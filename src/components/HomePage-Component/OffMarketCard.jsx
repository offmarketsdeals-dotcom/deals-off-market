import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const OffMarketCard = ({ iconSrc, title, description, buttonText }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (buttonText === 'Find a home') {
      navigate('/search');
    } else if (buttonText === 'Place an Ad') {
      navigate('/user/post-property');
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        flex: 1,
        p: { xs: 3, md: 3.5 },
        borderRadius: '16px',
        bgcolor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.2)',
        boxShadow:
          '0 6px 18px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 2, md: 3 },
        transition: 'all 0.3s ease',
        flexDirection: { xs: 'column', sm: 'row' },
        textAlign: { xs: 'center', sm: 'left' },
        '&:hover': {
          transform: 'translateY(-3px)',
          bgcolor: '#fff',
          borderColor: 'rgba(182, 138, 55, 0.4)',
          boxShadow:
            '0 16px 30px -10px rgba(123, 90, 31, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        },
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          flexShrink: 0,
          borderRadius: '14px',
          bgcolor: 'rgba(182, 138, 55, 0.1)',
          border: '1px solid rgba(182, 138, 55, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box component="img" src={iconSrc} alt={title} sx={{ width: 36, height: 36 }} />
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: { xs: '1.2rem', md: '1.35rem' },
            color: INK_HEADING,
            lineHeight: 1.15,
            mb: 0.5,
          }}
        >
          {title}
        </Typography>
        <Typography sx={{ color: INK_MUTED, fontSize: '0.9rem', lineHeight: 1.55 }}>
          {description}
        </Typography>
      </Box>

      <Button
        onClick={handleClick}
        endIcon={<ArrowRight size={16} strokeWidth={2.2} />}
        sx={{
          flexShrink: 0,
          py: 1.2,
          px: 2.5,
          fontSize: '0.85rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'none',
          color: '#1B1408',
          background: goldButtonShine,
          borderRadius: '999px',
          border: '1px solid rgba(255, 235, 165, 0.55)',
          boxShadow:
            '0 8px 18px -6px rgba(143, 100, 30, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
          transition: 'all 0.25s ease',
          '&:hover': {
            background: goldButtonShine,
            transform: 'translateY(-1px)',
          },
        }}
      >
        {buttonText}
      </Button>
    </Box>
  );
};

export default OffMarketCard;
