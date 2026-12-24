import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Modal, Box, IconButton, Typography, Avatar, Button, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  Calendar,
  BadgeCheck,
  MessageCircle,
  Heart,
} from 'lucide-react';
import { formatAddress } from '../../utils/address';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine =
  'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';

const formatPrice = (price) => {
  if (price === undefined || price === null || price === '') return '—';
  const cleaned = String(price).replace(/[^0-9.]/g, '');
  const num = Number(cleaned);
  return !isNaN(num) && isFinite(num) ? `$${num.toLocaleString()}` : '—';
};

// Full property quick-view modal — competitor (Zillow / Redfin) pattern.
// Left: scrollable 2-column photo grid (the gallery). Right: sticky
// property summary with price, address, key specs, description snippet,
// and the Listed-By card. The whole property is reachable inside the
// modal so users don't have to dismiss it to see what they're looking at.
const ImageGalleryModal = ({
  open,
  onClose,
  images,
  currentImageIndex,
  setCurrentImageIndex,
  property,
  onSave,
  isSaved,
  saveLoading,
  onContactSeller,
  contactLoading,
}) => {
  const [lightboxIdx, setLightboxIdx] = useState(null); // null | number
  const scrollRef = useRef(null);

  // Lightbox keyboard nav (Esc closes lightbox first, then modal)
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const goPrev = useCallback(() => {
    setLightboxIdx((i) => (i > 0 ? i - 1 : images.length - 1));
  }, [images.length]);
  const goNext = useCallback(() => {
    setLightboxIdx((i) => (i < images.length - 1 ? i + 1 : 0));
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (lightboxIdx !== null) {
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') goPrev();
        else if (e.key === 'ArrowRight') goNext();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, lightboxIdx, closeLightbox, goPrev, goNext, onClose]);

  // Reset scroll + lightbox when modal opens
  useEffect(() => {
    if (open) {
      setLightboxIdx(null);
      requestAnimationFrame(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
      });
    }
  }, [open]);

  if (!images || images.length === 0) return null;

  const address = property?.location?.address;
  const owner = property?.user;
  const ownerName = owner?.name || 'Owner';
  const ownerInitial = ownerName.charAt(0).toUpperCase();
  const isVerified = !!owner?.isAdmin || !!owner?.createdAt;

  return (
    <Modal
      open={open}
      onClose={onClose}
      sx={{
        bgcolor: 'rgba(8, 9, 10, 0.55)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '100vw', md: '96vw' },
          height: { xs: '100vh', md: '94vh' },
          maxWidth: 1700,
          bgcolor: '#F7F3E9',
          borderRadius: { xs: 0, md: '16px' },
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 40px 80px -20px rgba(0, 0, 0, 0.55)',
          outline: 'none',
        }}
      >
        {/* TOP BAR — counter + close */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 2, md: 3 },
            py: 1.25,
            borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
            bgcolor: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: GOLD_DEEP,
            }}
          >
            Photo Gallery · {images.length} photos
          </Typography>
          <IconButton
            onClick={onClose}
            sx={{
              color: INK_HEADING,
              bgcolor: 'rgba(182, 138, 55, 0.08)',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.15)' },
            }}
            aria-label="Close gallery"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* BODY — left photo grid, right sticky sidebar */}
        <Box
          sx={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr', lg: '1.5fr 1fr' },
            minHeight: 0,
          }}
        >
          {/* LEFT — scrollable 2-column photo grid */}
          <Box
            ref={scrollRef}
            sx={{
              overflowY: 'auto',
              p: { xs: 1.5, md: 2 },
              bgcolor: '#F7F3E9',
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'rgba(182, 138, 55, 0.3)',
                borderRadius: 3,
              },
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                gap: { xs: 1.25, md: 1.5 },
              }}
            >
              {images.map((src, idx) => (
                <Box
                  key={idx}
                  onClick={() => {
                    setCurrentImageIndex(idx);
                    setLightboxIdx(idx);
                  }}
                  sx={{
                    position: 'relative',
                    aspectRatio: '4 / 3',
                    overflow: 'hidden',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    border: '1px solid rgba(182, 138, 55, 0.16)',
                    boxShadow: '0 4px 12px -6px rgba(123, 90, 31, 0.18)',
                    transition: 'all 0.25s ease',
                    '&:hover img': { transform: 'scale(1.04)' },
                    '&:hover': {
                      boxShadow: '0 10px 22px -6px rgba(123, 90, 31, 0.32)',
                      borderColor: 'rgba(182, 138, 55, 0.35)',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src={src}
                    alt={`Photo ${idx + 1}`}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transition: 'transform 0.5s ease',
                    }}
                  />
                  {/* Index pill bottom-left */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      left: 8,
                      px: 1,
                      py: 0.25,
                      borderRadius: '999px',
                      bgcolor: 'rgba(15, 16, 17, 0.7)',
                      color: '#fff',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {idx + 1} / {images.length}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          {/* RIGHT — sticky property sidebar */}
          <Box
            sx={{
              borderLeft: { md: '1px solid rgba(182, 138, 55, 0.18)' },
              borderTop: { xs: '1px solid rgba(182, 138, 55, 0.18)', md: 'none' },
              bgcolor: 'rgba(255, 255, 255, 0.92)',
              overflowY: 'auto',
              p: { xs: 2.5, md: 3 },
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'rgba(182, 138, 55, 0.3)',
                borderRadius: 3,
              },
            }}
          >
            {/* Status pill */}
            {property?.propertyStatus && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.6,
                  px: 1,
                  py: 0.4,
                  mb: 1.5,
                  borderRadius: '999px',
                  bgcolor:
                    property.propertyStatus === 'active'
                      ? 'rgba(34, 197, 94, 0.12)'
                      : 'rgba(220, 38, 38, 0.12)',
                  border: `1px solid ${
                    property.propertyStatus === 'active'
                      ? 'rgba(34, 197, 94, 0.4)'
                      : 'rgba(220, 38, 38, 0.4)'
                  }`,
                  color:
                    property.propertyStatus === 'active' ? '#15803D' : '#B91C1C',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor:
                      property.propertyStatus === 'active' ? '#22C55E' : '#DC2626',
                  }}
                />
                {property.propertyStatus === 'under_contract'
                  ? 'Under Contract'
                  : property.propertyStatus === 'sold'
                  ? 'Sold'
                  : 'Active'}
              </Box>
            )}

            {/* Title */}
            {property?.title && (
              <Typography
                sx={{
                  fontFamily:
                    '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                  fontWeight: 700,
                  fontSize: { xs: '1.35rem', md: '1.5rem' },
                  lineHeight: 1.15,
                  background: goldText,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  mb: 1,
                }}
              >
                {property.title}
              </Typography>
            )}

            {/* Address */}
            {address && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 0.75,
                  mb: 2,
                }}
              >
                <Box sx={{ color: GOLD, mt: 0.4, flexShrink: 0 }}>
                  <MapPin size={15} strokeWidth={2.2} />
                </Box>
                <Typography
                  sx={{
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: INK_HEADING,
                    lineHeight: 1.45,
                  }}
                >
                  {formatAddress(address)}
                </Typography>
              </Box>
            )}

            {/* Price block */}
            <Box
              sx={{
                py: 1.5,
                px: 2,
                mb: 2,
                borderRadius: '10px',
                bgcolor: 'rgba(247, 243, 233, 0.8)',
                border: '1px solid rgba(182, 138, 55, 0.22)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: INK_MUTED,
                  mb: 0.25,
                }}
              >
                Asking Price
              </Typography>
              <Typography
                sx={{
                  fontFamily:
                    '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                  fontWeight: 800,
                  fontSize: '1.6rem',
                  color: GOLD_DEEP,
                  lineHeight: 1.1,
                }}
              >
                {formatPrice(property?.price)}
              </Typography>
            </Box>

            {/* Specs grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 1,
                mb: 2.5,
              }}
            >
              {[
                { icon: BedDouble, label: 'Beds', value: property?.bedrooms },
                { icon: Bath, label: 'Baths', value: property?.bathrooms },
                {
                  icon: Ruler,
                  label: 'Area',
                  value: property?.area ? `${property.area} m²` : null,
                },
                { icon: Calendar, label: 'Year', value: property?.year },
              ]
                .filter((s) => s.value !== undefined && s.value !== null)
                .map((s) => {
                  const Ico = s.icon;
                  return (
                    <Box
                      key={s.label}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.85,
                        py: 1,
                        px: 1.25,
                        borderRadius: '8px',
                        bgcolor: 'rgba(247, 243, 233, 0.5)',
                        border: '1px solid rgba(182, 138, 55, 0.15)',
                      }}
                    >
                      <Box sx={{ color: GOLD_DEEP, flexShrink: 0 }}>
                        <Ico size={15} strokeWidth={2} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: '0.6rem',
                            fontWeight: 700,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            color: INK_MUTED,
                            lineHeight: 1,
                          }}
                        >
                          {s.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            color: INK_HEADING,
                            lineHeight: 1.2,
                            mt: 0.2,
                          }}
                        >
                          {s.value}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
            </Box>

            {/* Overview — paragraph-aware with subtle paragraph spacing
                so the modal sidebar reads like real magazine/listing copy
                rather than one pasted block. */}
            {property?.description && (() => {
              const text = String(property.description || '').trim();
              const blocks = text
                .split(/\n{2,}/)
                .flatMap((b) => b.split(/\n+/).map((l) => l.trim()).filter(Boolean));
              if (blocks.length === 0) return null;
              return (
                <Box sx={{ mb: 2.5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      mb: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '6px',
                        bgcolor: 'rgba(182, 138, 55, 0.12)',
                        border: '1px solid rgba(182, 138, 55, 0.25)',
                        color: GOLD_DEEP,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <BedDouble size={11} strokeWidth={2.4} />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: GOLD_DEEP,
                      }}
                    >
                      Overview
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      maxHeight: 220,
                      overflowY: 'auto',
                      pr: 1,
                      '&::-webkit-scrollbar': { width: 4 },
                      '&::-webkit-scrollbar-thumb': {
                        bgcolor: 'rgba(182, 138, 55, 0.3)',
                        borderRadius: 2,
                      },
                    }}
                  >
                    {blocks.map((para, i) => (
                      <Typography
                        key={i}
                        sx={{
                          fontSize: '0.9rem',
                          color: INK_BODY,
                          lineHeight: 1.7,
                          mb: i === blocks.length - 1 ? 0 : 1.25,
                        }}
                      >
                        {para}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              );
            })()}

            {/* Listed By card */}
            {owner && (
              <Box
                sx={{
                  borderTop: '1px solid rgba(182, 138, 55, 0.2)',
                  pt: 2,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: GOLD_DEEP,
                    mb: 1,
                  }}
                >
                  Listed By
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    mb: 1.5,
                  }}
                >
                  <Box sx={{ position: 'relative', flexShrink: 0 }}>
                    <Avatar
                      src={owner.imgUrl}
                      alt={ownerName}
                      sx={{
                        width: 52,
                        height: 52,
                        background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        border: '2px solid #fff',
                        boxShadow:
                          '0 0 0 2px rgba(182, 138, 55, 0.4), 0 4px 10px -3px rgba(123, 90, 31, 0.35)',
                      }}
                    >
                      {ownerInitial}
                    </Avatar>
                    {isVerified && (
                      <Box
                        sx={{
                          position: 'absolute',
                          right: -2,
                          bottom: -2,
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: goldButtonShine,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#1B1408',
                          border: '1.5px solid #fff',
                        }}
                        title="Verified"
                      >
                        <BadgeCheck size={10} strokeWidth={2.6} />
                      </Box>
                    )}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.4,
                        mb: 0.2,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '0.95rem',
                          fontWeight: 700,
                          color: INK_HEADING,
                          lineHeight: 1.2,
                        }}
                      >
                        {ownerName}
                      </Typography>
                      {isVerified && (
                        <Box sx={{ color: GOLD, display: 'flex' }}>
                          <BadgeCheck size={13} strokeWidth={2.4} />
                        </Box>
                      )}
                    </Box>
                    <Typography
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: GOLD_DEEP,
                      }}
                    >
                      Active Investor
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}

            {/* CTAs — close the modal first, then run the parent handler.
                Modal must close before the parent route changes (Contact
                Seller navigates to /user/inbox); leaving Save open is fine
                but we close it too so the toast lands on the page below. */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {onContactSeller && (
                <Button
                  fullWidth
                  disabled={contactLoading}
                  onClick={() => {
                    onClose();
                    onContactSeller?.();
                  }}
                  startIcon={
                    contactLoading
                      ? <CircularProgress size={14} sx={{ color: '#1B1408' }} />
                      : <MessageCircle size={16} strokeWidth={2.2} />
                  }
                  sx={{
                    py: 1.2,
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'none',
                    color: '#1B1408',
                    background: goldButtonShine,
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 235, 165, 0.55)',
                    boxShadow:
                      '0 8px 18px -6px rgba(143, 100, 30, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-disabled': { opacity: 0.7, color: '#1B1408' },
                  }}
                >
                  Contact Seller
                </Button>
              )}
              {onSave && (
                <Button
                  fullWidth
                  disabled={saveLoading}
                  onClick={() => onSave?.()}
                  startIcon={
                    saveLoading
                      ? <CircularProgress size={13} sx={{ color: GOLD_DEEP }} />
                      : <Heart
                          size={15}
                          strokeWidth={2.2}
                          fill={isSaved ? GOLD_DEEP : 'none'}
                        />
                  }
                  sx={{
                    py: 1.05,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'none',
                    color: GOLD_DEEP,
                    bgcolor: isSaved ? 'rgba(182, 138, 55, 0.1)' : 'transparent',
                    border: '1.5px solid rgba(182, 138, 55, 0.4)',
                    borderRadius: '10px',
                    '&:hover': {
                      bgcolor: 'rgba(182, 138, 55, 0.12)',
                      borderColor: GOLD,
                      color: GOLD,
                    },
                    '&.Mui-disabled': { opacity: 0.7 },
                  }}
                >
                  {isSaved ? 'Saved' : 'Save Property'}
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        {/* Lightbox overlay (single-photo zoom view, opens when a tile is
            clicked). Sits ON TOP of the modal, doesn't replace it. */}
        {lightboxIdx !== null && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(8, 9, 10, 0.96)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 16,
                left: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 3,
              }}
            >
              <Typography
                sx={{
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                }}
              >
                {lightboxIdx + 1} / {images.length}
              </Typography>
              <IconButton
                onClick={closeLightbox}
                sx={{
                  color: '#fff',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.18)' },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <IconButton
              onClick={goPrev}
              sx={{
                position: 'absolute',
                left: 24,
                width: 52,
                height: 52,
                color: '#1A1A1A',
                bgcolor: 'rgba(255, 255, 255, 0.92)',
                boxShadow: '0 4px 14px -4px rgba(0, 0, 0, 0.5)',
                '&:hover': {
                  bgcolor: '#fff',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <ChevronLeftIcon />
            </IconButton>

            <Box
              component="img"
              src={images[lightboxIdx]}
              alt={`Photo ${lightboxIdx + 1}`}
              sx={{
                maxWidth: '90%',
                maxHeight: '85%',
                objectFit: 'contain',
                borderRadius: '6px',
                userSelect: 'none',
              }}
            />

            <IconButton
              onClick={goNext}
              sx={{
                position: 'absolute',
                right: 24,
                width: 52,
                height: 52,
                color: '#1A1A1A',
                bgcolor: 'rgba(255, 255, 255, 0.92)',
                boxShadow: '0 4px 14px -4px rgba(0, 0, 0, 0.5)',
                '&:hover': {
                  bgcolor: '#fff',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <ChevronRightIcon />
            </IconButton>
          </Box>
        )}
      </Box>
    </Modal>
  );
};

export default ImageGalleryModal;
