import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import GridViewIcon from '@mui/icons-material/GridView';
import cardimg from '../../assets/no-photo.svg';
import ImageGalleryModal from './ImageGalleryModal';
import { track } from '../../utils/track';

// Large photo with up to three thumbnails beside it (below it on small screens).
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

  // Photos whose file no longer exists are left out. Never show stand-in houses:
  // a buyer would take them for the real property.
  const [broken, setBroken] = useState(() => new Set());
  const markBroken = (src) => setBroken((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  const working = (images || []).filter((src) => src && !broken.has(src));
  const imgs = working.length > 0 ? working : [cardimg];
  const totalCount = working.length;

  const openModalAt = (idx) => {
    // Buyer opened the photo gallery: tracked for the Exposure Report.
    if (property?._id) track(property._id, 'photo_click');
    setGalleryImageIndex(idx);
    setGalleryModalOpen(true);
  };

  const [active, setActive] = useState(0);
  const current = active < imgs.length ? active : 0;
  const heroSrc = imgs[current];
  const thumbs = imgs.length > 1 ? imgs.slice(0, 3) : [];
  const hidden = imgs.length - thumbs.length;
  const height = { xs: 240, sm: 380, md: 420 };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'grid', gap: { xs: 1, md: 2 }, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: thumbs.length ? 'minmax(0,9fr) minmax(0,3fr)' : 'minmax(0,1fr)' } }}>
        {/* Whole photo shown over a blurred copy of itself */}
        <Box onClick={() => openModalAt(current)} sx={{ position: 'relative', height, borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', bgcolor: '#1A1408' }}>
          <Box aria-hidden="true" sx={{ position: 'absolute', inset: -30, backgroundImage: `url("${heroSrc}")`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(28px) brightness(0.8)' }} />
          <Box
            component="img"
            src={heroSrc}
            alt="Property primary"
            onError={() => { if (heroSrc !== cardimg) markBroken(heroSrc); }}
            sx={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
          {totalCount > 0 && (
            <Box sx={{ position: 'absolute', right: 12, bottom: 12, px: 1.4, py: 0.6, borderRadius: '999px', bgcolor: '#1A1408', border: '1px solid #B68A37', color: '#EFD58A', display: 'flex', alignItems: 'center', gap: 0.7 }}>
              <GridViewIcon sx={{ fontSize: '1rem' }} />
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
                {totalCount} {totalCount === 1 ? 'photo' : 'photos'}
              </Typography>
            </Box>
          )}
        </Box>

        {thumbs.length > 0 && (
          <Box sx={{ display: 'grid', gap: { xs: 1, md: 2 }, height: { xs: 76, sm: 110, md: 420 }, gridTemplateColumns: { xs: 'repeat(3, minmax(0,1fr))', md: 'minmax(0,1fr)' }, gridTemplateRows: { xs: 'minmax(0,1fr)', md: 'repeat(3, minmax(0,1fr))' } }}>
            {thumbs.map((src, i) => {
              const more = i === 2 && hidden > 0;
              return (
                <Box
                  key={`${src}-${i}`}
                  component="button"
                  type="button"
                  aria-label={more ? 'View all photos' : `Show photo ${i + 1}`}
                  onClick={() => (more ? openModalAt(2) : setActive(i))}
                  sx={{ position: 'relative', p: 0, minWidth: 0, minHeight: 0, overflow: 'hidden', cursor: 'pointer', borderRadius: '8px', bgcolor: '#F0EDEE', border: i === current && !more ? '2px solid #B68A37' : '1px solid #E4E2E3' }}
                >
                  <Box component="img" src={src} alt="" onError={() => markBroken(src)} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  {more && (
                    <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(15,16,17,0.6)', color: '#fff', fontWeight: 700 }}>
                      +{hidden}
                    </Box>
                  )}
                </Box>
              );
            })}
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
