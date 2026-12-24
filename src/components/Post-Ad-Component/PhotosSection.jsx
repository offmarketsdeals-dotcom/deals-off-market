import React, { useRef, useState, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, IconButton, Chip, Alert } from '@mui/material';
import uploadIcon from '../../assets/upload.png';
import { uploadImage } from '../../utils/upload';
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';

const goldButtonShine = `linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)`;

const PhotosSection = ({ form, onPhotosChange, onMainPhotoChange }) => {
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState([]);
  const [mainPhotoIndex, setMainPhotoIndex] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef();

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    setUploadError('');

    const urls = [];
    let failedCount = 0;
    for (const file of files) {
      try {
        const url = await uploadImage(file);
        if (url) {
          urls.push(url);
        } else {
          failedCount++;
        }
      } catch (err) {
        failedCount++;
      }
    }

    const newImages = [...images, ...urls];
    setImages(newImages);
    onPhotosChange(newImages);

    if (images.length === 0 && newImages.length > 0) {
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    }

    if (failedCount > 0) {
      setUploadError(
        `${failedCount} of ${files.length} photo${files.length > 1 ? 's' : ''} failed to upload. Please retry — the photo might be too large or your connection dropped.`
      );
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleRemoveImage = (idx) => {
    const newImages = images.filter((_, i) => i !== idx);
    setImages(newImages);
    onPhotosChange(newImages);

    if (newImages.length === 0) {
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    } else if (idx === mainPhotoIndex) {
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    } else if (idx < mainPhotoIndex) {
      const newMainIndex = mainPhotoIndex - 1;
      setMainPhotoIndex(newMainIndex);
      onMainPhotoChange(newMainIndex);
    }
  };

  const handleMainPhotoSelect = (idx) => {
    setMainPhotoIndex(idx);
    onMainPhotoChange(idx);
  };

  useEffect(() => {
    if (Array.isArray(form.photos)) {
      setImages(form.photos);
      if (form.photos.length === 0 && fileInputRef.current) {
        fileInputRef.current.value = '';
        setMainPhotoIndex(0);
        onMainPhotoChange(0);
      }
    }
    // eslint-disable-next-line
  }, [form.photos]);

  useEffect(() => {
    if (
      form.mainPhotoIndex !== undefined &&
      form.mainPhotoIndex >= 0 &&
      form.mainPhotoIndex < images.length
    ) {
      setMainPhotoIndex(form.mainPhotoIndex);
    }
  }, [form.mainPhotoIndex, images.length]);

  return (
    <Box>
      <Typography
        sx={{
          fontFamily: '"Sora", "Inter", sans-serif',
          fontSize: '1.05rem',
          fontWeight: 700,
          color: INK_HEADING,
          mb: 0.5,
        }}
      >
        Property Photos
      </Typography>
      <Typography
        sx={{
          fontSize: '0.78rem',
          color: INK_MUTED,
          mb: 2.5,
        }}
      >
        Upload your photos, then click a thumbnail to mark it as the main photo
        (the one buyers see first).
      </Typography>

      {/* Dropzone */}
      <Box
        sx={{
          border: `2px dashed ${GOLD}`,
          borderRadius: '14px',
          p: { xs: 3, md: 4 },
          textAlign: 'center',
          mb: 3,
          background:
            'linear-gradient(180deg, rgba(182, 138, 55, 0.04) 0%, rgba(182, 138, 55, 0.08) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease',
          '&:hover': {
            borderColor: GOLD_DEEP,
            background:
              'linear-gradient(180deg, rgba(182, 138, 55, 0.06) 0%, rgba(182, 138, 55, 0.12) 100%)',
          },
        }}
      >
        <Box sx={{ mb: 1.5, opacity: 0.85 }}>
          <img src={uploadIcon} alt="upload icon" width="52" height="52" />
        </Box>
        <Typography
          sx={{
            fontSize: '0.95rem',
            fontWeight: 600,
            color: INK_HEADING,
            mb: 0.5,
          }}
        >
          Drag and drop photos or click to browse
        </Typography>
        <Typography
          sx={{
            fontSize: '0.78rem',
            color: INK_MUTED,
            mb: 2,
          }}
        >
          JPG or PNG, up to ~10 MB each. Add as many as you like.
        </Typography>
        <input
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <Button
          onClick={handleUploadClick}
          disabled={uploading}
          sx={{
            py: 1.1,
            px: 3.5,
            fontSize: '0.85rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '999px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 10px 22px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
            },
            '&.Mui-disabled': {
              color: '#1B1408',
              opacity: 0.6,
            },
          }}
        >
          {uploading ? (
            <CircularProgress size={18} sx={{ color: '#1B1408' }} />
          ) : (
            'Upload Photos'
          )}
        </Button>
      </Box>

      {/* Upload error feedback */}
      {uploadError && (
        <Alert
          severity="warning"
          onClose={() => setUploadError('')}
          sx={{
            mb: 2.5,
            borderRadius: '10px',
            fontSize: '0.82rem',
          }}
        >
          {uploadError}
        </Alert>
      )}

      {/* Photo grid — bigger tiles so each photo is clearly visible */}
      {images.length > 0 && (
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 1.5,
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: GOLD_DEEP,
              }}
            >
              {images.length} {images.length === 1 ? 'Photo' : 'Photos'} · Main:
              #{mainPhotoIndex + 1}
            </Typography>
            <Typography
              sx={{
                fontSize: '0.75rem',
                color: INK_MUTED,
                fontStyle: 'italic',
              }}
            >
              Click any photo to set it as the main photo
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(3, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 2,
              mb: 3,
            }}
          >
            {images.map((url, idx) => {
              const isMain = idx === mainPhotoIndex;
              return (
                <Box
                  key={idx}
                  onClick={() => handleMainPhotoSelect(idx)}
                  sx={{
                    position: 'relative',
                    aspectRatio: '1 / 1',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    bgcolor: '#0E0E0E',
                    border: isMain
                      ? `3px solid ${GOLD}`
                      : '2px solid rgba(0, 0, 0, 0.08)',
                    boxShadow: isMain
                      ? `0 10px 22px -8px rgba(182, 138, 55, 0.6), 0 0 0 4px rgba(239, 213, 138, 0.18)`
                      : '0 4px 12px -4px rgba(0, 0, 0, 0.15)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: `0 12px 26px -8px rgba(182, 138, 55, 0.5)`,
                      '& .photo-overlay': {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <img
                    src={url}
                    alt={`Property photo ${idx + 1}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />

                  {/* Photo number badge (bottom-left) */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      left: 8,
                      bgcolor: 'rgba(0, 0, 0, 0.7)',
                      color: '#fff',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      px: 1,
                      py: 0.25,
                      borderRadius: '6px',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    #{idx + 1}
                  </Box>

                  {/* Main photo chip (top-left) */}
                  {isMain && (
                    <Chip
                      icon={<StarIcon sx={{ fontSize: 14 }} />}
                      label="Main"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        height: 24,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        color: '#1B1408',
                        background: goldButtonShine,
                        border: '1px solid rgba(255, 235, 165, 0.55)',
                        boxShadow:
                          '0 6px 14px -4px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                        '& .MuiChip-icon': {
                          color: '#1B1408',
                          ml: 0.5,
                        },
                        '& .MuiChip-label': {
                          px: 0.75,
                        },
                      }}
                    />
                  )}

                  {/* Hover overlay - "Set as Main" hint for non-main photos */}
                  {!isMain && (
                    <Box
                      className="photo-overlay"
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.7) 100%)',
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        pb: 1.25,
                        pointerEvents: 'none',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          color: GOLD_HIGHLIGHT,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                        }}
                      >
                        <StarBorderIcon sx={{ fontSize: 14 }} />
                        Set as Main
                      </Box>
                    </Box>
                  )}

                  {/* Remove button (top-right) */}
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(idx);
                    }}
                    sx={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      bgcolor: 'rgba(0, 0, 0, 0.65)',
                      color: '#fff',
                      width: 26,
                      height: 26,
                      backdropFilter: 'blur(4px)',
                      '&:hover': {
                        bgcolor: 'rgba(180, 30, 30, 0.85)',
                      },
                    }}
                    aria-label="Remove photo"
                  >
                    <CloseIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              );
            })}
          </Box>
        </>
      )}
    </Box>
  );
};

export default PhotosSection;
