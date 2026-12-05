import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import GridViewIcon from '@mui/icons-material/GridView';
import cardimg from '../../assets/cardimg.png';

import slider1 from '../../assets/slider1.png';
import slider2 from '../../assets/slider2.png';
import slider3 from '../../assets/slider3.png';
import slider4 from '../../assets/slider4.png';
import slider5 from '../../assets/slider5.png';
import slider6 from '../../assets/slider6.png';
import slider7 from '../../assets/slider7.png';
import slider8 from '../../assets/slider8.png';
import slider9 from '../../assets/slider9.png';
import slider10 from '../../assets/slider10.png';
import ImageGalleryModal from './ImageGalleryModal';
import { track } from '../../utils/track';

const staticImages = [
  slider1, slider2, slider3, slider4, slider5,
  slider6, slider7, slider8, slider9, slider10,
];

// Zillow / Redfin-style hero gallery — 1 large left + 2×2 grid right.
// Single connected layout (one outer radius, hairline inner gaps) so the
// 5 tiles read as one premium gallery panel rather than 5 separate cards.
const ImageSlider = ({
  images,
  property,
  onSave,
  isSaved,
  saveLoading,
  onContactSeller,
  contactLoading,
}) => {
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);

  const imgs = images && images.length > 0 ? images : staticImages;
  const fallback = cardimg;
  const totalCount = imgs.length;

  const openModalAt = (idx) => {
    // Buyer opened the photo gallery — tracked for the Exposure Report.
    if (property?._id) track(property._id, 'photo_click');
    setGalleryImageIndex(idx);
    setGalleryModalOpen(true);
  };

  // Right-grid slots (index 1–4). Empty slots fall back to first image so
  // the grid never collapses on properties with fewer than 5 photos.
  const rightSlots = [1, 2, 3, 4].map((i) => imgs[i] ?? imgs[0] ?? fallback);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Outer gallery shell — rounded corners + inner overflow:hidden so
          the 5 tiles share one rounded outline like the competitor. */}
      <Box
        sx={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.45fr 1fr' },
          gap: { xs: '4px', md: '6px' },
          height: { xs: 280, sm: 380, md: 460, lg: 520 },
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid rgba(182, 138, 55, 0.18)',
          boxShadow:
            '0 12px 28px -10px rgba(123, 90, 31, 0.18), 0 4px 10px -4px rgba(20, 18, 10, 0.08)',
          bgcolor: '#1A1408',
        }}
      >
        {/* HERO — single large image left */}
        <Box
          onClick={() => openModalAt(0)}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            cursor: 'pointer',
            display: { xs: 'block', md: 'block' },
            '&:hover img': { transform: 'scale(1.04)' },
          }}
        >
          <Box
            component="img"
            src={imgs[0] || fallback}
            onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = "1"; e.currentTarget.src = fallback }}
            alt="Property primary"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              transition: 'transform 0.5s ease',
            }}
          />
        </Box>

        {/* RIGHT — 2×2 grid of 4 smaller tiles, hidden on mobile to keep
            the hero readable on small screens. */}
        <Box
          sx={{
            display: { xs: 'none', md: 'grid' },
            gridTemplateColumns: 'repeat(2, 1fr)',
            gridTemplateRows: 'repeat(2, 1fr)',
            gap: '6px',
          }}
        >
          {rightSlots.map((src, gridIdx) => {
            const photoIdx = gridIdx + 1;
            const isLastTile = gridIdx === 3;
            const showOverlay = isLastTile && totalCount > 5;
            return (
              <Box
                key={gridIdx}
                onClick={() => openModalAt(showOverlay ? 0 : photoIdx)}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  '&:hover img': { transform: 'scale(1.06)' },
                }}
              >
                <Box
                  component="img"
                  src={src}
                  onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = "1"; e.currentTarget.src = fallback }}
                  alt={`Property image ${photoIdx + 1}`}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.5s ease',
                  }}
                />
                {showOverlay && (
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(135deg, rgba(15, 16, 17, 0.55) 0%, rgba(15, 16, 17, 0.78) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.6,
                      color: '#fff',
                      transition: 'background 0.25s ease',
                      '&:hover': {
                        background:
                          'linear-gradient(135deg, rgba(15, 16, 17, 0.7) 0%, rgba(15, 16, 17, 0.9) 100%)',
                      },
                    }}
                  >
                    <GridViewIcon sx={{ fontSize: '1.6rem' }} />
                    <Typography
                      sx={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                      }}
                    >
                      View all {totalCount} photos
                    </Typography>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>

      </Box>

      <ImageGalleryModal
        open={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
        images={imgs}
        currentImageIndex={galleryImageIndex}
        setCurrentImageIndex={setGalleryImageIndex}
        property={property}
        onSave={onSave}
        isSaved={isSaved}
        saveLoading={saveLoading}
        onContactSeller={onContactSeller}
        contactLoading={contactLoading}
      />
    </Box>
  );
};

export default ImageSlider;
