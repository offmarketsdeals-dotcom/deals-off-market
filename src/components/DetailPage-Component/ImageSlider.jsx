import React, { useState } from 'react';
import { Box, Paper, Typography, Dialog, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import GridViewIcon from '@mui/icons-material/GridView';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import cardimg from '../../assets/cardimg.png';

// Import images with correct paths and names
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
import ImageGalleryModal from './ImageGalleryModal'; // Adjust path as needed


// Images array
const staticImages = [slider1, slider2, slider3, slider4, slider5, slider6, slider7, slider8, slider9, slider10];

const ImageSlider = ({ images }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [openZoomDialog, setOpenZoomDialog] = useState(false);
  const [zoomImageIndex, setZoomImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);

  const imgs = images && images.length > 0 ? images : staticImages;
  const fallback = cardimg;

  const handleThumbnailClick = (index) => {
    setZoomImageIndex(index);
    setOpenZoomDialog(true);
    setZoomLevel(1);
    setZoomed(false);
  };

  const handleCloseZoomDialog = () => {
    setOpenZoomDialog(false);
    setZoomLevel(1);
    setZoomed(false);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setZoomImageIndex((prev) => (prev === 0 ? imgs.length - 1 : prev - 1));
    setZoomLevel(1);
    setZoomed(false);
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setZoomImageIndex((prev) => (prev === imgs.length - 1 ? 0 : prev + 1));
    setZoomLevel(1);
    setZoomed(false);
  };

  const handleZoomIn = (e) => {
    e.stopPropagation();
    setZoomLevel((z) => Math.min(z + 0.25, 3));
    setZoomed(true);
  };

  const handleZoomOut = (e) => {
    e.stopPropagation();
    setZoomLevel((z) => Math.max(z - 0.25, 1));
    if (zoomLevel - 0.25 <= 1) setZoomed(false);
  };

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: {
          xs: '900px',
          xl: '1400px'
        },
      }}
    >
      {/* Main Image Layout - 2 small left + 1 big right */}
      <Box sx={{
        display: 'flex',
        gap: 1,
        mb: 2,
        height: {
          xs: '400px',
          xl: '600px'
        }
      }}>
        {/* Big Right Image */}
        <Paper
          elevation={3}
          sx={{
            position: 'relative',
            flex: 1,
            overflow: 'hidden',
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'scale(1.01)'
            }
          }}
          onClick={() => {
            setGalleryImageIndex(9); // or imgs.length - 1
            setGalleryModalOpen(true);
          }}        >
          <Box
            component="img"
            src={imgs[2] || fallback}
            alt="Property image 3"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        </Paper>
        {/* Left Column - Two stacked images */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
          {[0, 1].map((idx) => (
            <Paper
              key={idx}
              elevation={3}
              sx={{
                position: 'relative',
                height: {
                  xs: '196px',
                  xl: '296px'
                },
                overflow: 'hidden',
                borderRadius: 2,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'scale(1.02)'
                }
              }}
              onClick={() => {
                setGalleryImageIndex(9); // or imgs.length - 1
                setGalleryModalOpen(true);
              }}            >
              <Box
                component="img"
                src={imgs[idx] || fallback}
                alt={`Property image ${idx + 1}`}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </Paper>
          ))}
        </Box>
      </Box>
      {/* Thumbnail Grid */} 
      <Box 
        sx={{ 
          display: 'grid', 
          gridTemplateColumns: {
            xs: 'repeat(6, 1fr)',
            xl: 'repeat(6, 1fr)'
          }, 
          gap: 1 
        }}
      >
        {imgs.slice(3, 8).map((image, idx) => (
          <Paper
            key={idx + 3}
            elevation={2}
            sx={{
              position: 'relative',
              height: {lg:"80px",xl:"120px"},
              overflow: 'hidden',
              borderRadius: 1,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'scale(1.05)'
              }
            }}
            onClick={() => {
              setGalleryImageIndex(9); // or imgs.length - 1
              setGalleryModalOpen(true);
            }}          >
            <Box
              component="img"
              src={image || fallback}
              alt={`Thumbnail ${idx + 4}`}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </Paper>
        ))}
        {/* More Images Box: only if more than 10 images */}
        {imgs.length > 10 && (
        <Paper
          elevation={2}
          sx={{
            position: 'relative',
            height: {lg:"80px",xl:"120px"},
            overflow: 'hidden',
            borderRadius: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }}
          onClick={() => {
            setGalleryImageIndex(9); // or imgs.length - 1
            setGalleryModalOpen(true);
          }}
          
        >
          {/* Use the last image as the background for the More Images box */}
          <Box
            component="img"
              src={imgs[imgs.length - 1] || fallback}
            alt="More images"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
            }}
          />
          {/* Overlay for the count and icon */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              zIndex: 1,
            }}
          />
          <Box sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <GridViewIcon sx={{ fontSize: '1.2rem', mb: 0.5 }} />
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 'bold' }}>
                +{imgs.length - 10}
            </Typography>
          </Box>
        </Paper>
        )}
      </Box>
      {/* Zoom Dialog for single image */}
      <Dialog open={openZoomDialog} onClose={handleCloseZoomDialog} maxWidth="md" fullWidth>
        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
          <IconButton onClick={handleCloseZoomDialog}>
            <CloseIcon />
          </IconButton>
        </Box>
        {/* Navigation arrows */}
        <Box sx={{ position: 'absolute', top: '50%', left: 8, zIndex: 10, transform: 'translateY(-50%)' }}>
          <IconButton onClick={handlePrevImage}>
            <ArrowBackIosNewIcon />
          </IconButton>
        </Box>
        <Box sx={{ position: 'absolute', top: '50%', right: 48, zIndex: 10, transform: 'translateY(-50%)' }}>
          <IconButton onClick={handleNextImage}>
            <ArrowForwardIosIcon />
          </IconButton>
        </Box>
        {/* Zoom in/out buttons */}
        <Box sx={{ position: 'absolute', bottom: 24, left: '50%', zIndex: 10, transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
          <IconButton onClick={handleZoomOut} disabled={zoomLevel <= 1}>
            <ZoomOutIcon />
          </IconButton>
          <IconButton onClick={handleZoomIn} disabled={zoomLevel >= 3}>
            <ZoomInIcon />
          </IconButton>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400, p: 2 }}>
          <Zoom
            zoomMargin={40}
            overlayBgColorEnd="rgba(0,0,0,0.85)"
            isZoomed={zoomed}
            onZoom={() => setZoomed(true)}
            onUnzoom={() => { setZoomed(false); setZoomLevel(1); }}
          >
            <img
              src={imgs[zoomImageIndex] || fallback}
              alt={`Zoomed property image`}
              style={{
                width: '600px',
                height: '400px',
                objectFit: 'cover',
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.2s',
                cursor: zoomed ? 'grab' : 'zoom-in',
                borderRadius: '8px',
              }}
            />
          </Zoom>
        </Box>
      </Dialog>

      <ImageGalleryModal 
  open={galleryModalOpen}
  onClose={() => setGalleryModalOpen(false)}
  images={imgs}
  currentImageIndex={galleryImageIndex}
  setCurrentImageIndex={setGalleryImageIndex}
/>
    </Box>
  );
};

export default ImageSlider;
