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

// Full-width hero (whole photo visible, fixed height) followed by every other photo
// in justified rows: no gaps, no cropping beyond a hairline, no repeated tiles.
const ROW_HEIGHT = { xs: 150, sm: 190, md: 230 };

const JustifiedPhoto = ({ src, alt, onClick, fallback }) => {
  const [ratio, setRatio] = useState(1.5);
  return (
    <Box
      onClick={onClick}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        height: ROW_HEIGHT,
        flex: `${ratio * 100} 1 0px`,
        minWidth: { xs: 110, md: 140 },
        '&:hover img': { transform: 'scale(1.04)' },
      }}
    >
      <Box
        component="img"
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={(e) => {
          const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
          if (w && h) setRatio(Math.min(3, Math.max(0.6, w / h)));
        }}
        onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = '1'; e.currentTarget.src = fallback; }}
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.5s ease' }}
      />
    </Box>
  );
};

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
    // Buyer opened the photo gallery: tracked for the Exposure Report.
    if (property?._id) track(property._id, 'photo_click');
    setGalleryImageIndex(idx);
    setGalleryModalOpen(true);
  };

  const heroSrc = imgs[0] || fallback;
  const rest = imgs.slice(1);

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid rgba(182, 138, 55, 0.18)',
          boxShadow: '0 12px 28px -10px rgba(123, 90, 31, 0.18), 0 4px 10px -4px rgba(20, 18, 10, 0.08)',
          bgcolor: '#1A1408',
        }}
      >
        {/* HERO: fixed height, full width, whole photo shown over a blurred copy of itself */}
        <Box
          onClick={() => openModalAt(0)}
          sx={{
            position: 'relative',
            width: '100%',
            height: { xs: 260, sm: 380, md: 520 },
            cursor: 'pointer',
            overflow: 'hidden',
            bgcolor: '#1A1408',
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: -30,
              backgroundImage: `url(${heroSrc})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(28px) brightness(0.8)',
            }}
          />
          <Box
            component="img"
            src={heroSrc}
            alt="Property primary"
            onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = '1'; e.currentTarget.src = fallback; }}
            sx={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
          <Box
            sx={{
              position: 'absolute', right: 12, bottom: 12, px: 1.4, py: 0.6,
              borderRadius: '999px', bgcolor: 'rgba(15, 16, 17, 0.72)', color: '#fff',
              display: 'flex', alignItems: 'center', gap: 0.7,
            }}
          >
            <GridViewIcon sx={{ fontSize: '1rem' }} />
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
              {totalCount} {totalCount === 1 ? 'photo' : 'photos'}
            </Typography>
          </Box>
        </Box>

        {/* REST: justified rows, no gaps (2px hairline), last row keeps natural size */}
        {rest.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '2px',
              mt: '2px',
              '&::after': { content: '""', flexGrow: 1000000 },
            }}
          >
            {rest.map((src, i) => (
              <JustifiedPhoto
                key={i}
                src={src}
                alt={`Property image ${i + 2}`}
                fallback={fallback}
                onClick={() => openModalAt(i + 1)}
              />
            ))}
          </Box>
        )}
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
