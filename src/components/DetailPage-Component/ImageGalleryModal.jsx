import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  IconButton,
  Box,
  Paper,
  Modal,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

const ImageGalleryModal = ({
  open,
  onClose,
  images,
  currentImageIndex,
  setCurrentImageIndex,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);

  const handleImageClick = (index) => {
    setSelectedImageIndex(index);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleCloseFullView = () => {
    setSelectedImageIndex(null);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handlePreviousImage = () => {
    setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.5, 1));
  };

  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((prev) => Math.max(1, Math.min(4, prev + delta)));
  };

  const handleMouseDown = (e) => {
    if (scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        fullWidth 
        maxWidth={false}
        PaperProps={{
          sx: {
            width: '95%',
            maxWidth: {
              xs: '1200px',
              lg: '1400px',
              xl: '1800px'
            },
            height: {
              xs: '90%',
              lg: '95%',
              xl: '95%'
            },
            maxHeight: 'none',
            m: 2,
            borderRadius: 2,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden'
        }}>
          {/* Modal Header */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: "row",
              justifyContent: "flex-end",
              alignItems: "center",
              maxHeight: { lg: "50px", xl: "100px" },
              p: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              gap: 1
            }}
          >
            <IconButton onClick={onClose} size="large">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Main Image Grid */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 2,
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                  lg: 'repeat(4, 1fr)',
                  xl: 'repeat(5, 1fr)'
                },
                gap: 2,
                maxWidth: {
                  xs: '1000px',
                  lg: '1300px',
                  xl: '1700px'
                },
                mx: 'auto'
              }}
            >
              {images.map((image, index) => (
                <Paper
                  key={index}
                  elevation={3}
                  sx={{
                    position: 'relative',
                    aspectRatio: '4/3',
                    overflow: 'hidden',
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.02)'
                    }
                  }}
                  onClick={() => handleImageClick(index)}
                >
                  <Box
                    component="img"
                    src={image}
                    alt={`Image ${index + 1}`}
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
        </DialogContent>
      </Dialog>

      {/* Full Screen Image View */}
      <Modal
        open={selectedImageIndex !== null}
        onClose={handleCloseFullView}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(0, 0, 0, 0.9)'
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: scale > 1 ? 'grab' : 'default',
            '&:active': {
              cursor: scale > 1 ? 'grabbing' : 'default'
            }
          }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Close Button */}
          <IconButton
            onClick={handleCloseFullView}
            sx={{
              position: 'absolute',
              top: 20,
              right: 20,
              color: 'white',
              bgcolor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.7)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>

          {/* Previous Button */}
          <IconButton
            onClick={handlePreviousImage}
            sx={{
              position: 'absolute',
              left: 20,
              color: 'white',
              bgcolor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.7)'
              }
            }}
          >
            <ArrowBackIosNewIcon />
          </IconButton>

          {/* Next Button */}
          <IconButton
            onClick={handleNextImage}
            sx={{
              position: 'absolute',
              right: 20,
              color: 'white',
              bgcolor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.7)'
              }
            }}
          >
            <ArrowForwardIosIcon />
          </IconButton>

          {/* Zoom Controls */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 1,
              bgcolor: 'rgba(0, 0, 0, 0.5)',
              borderRadius: 2,
              p: 1
            }}
          >
            <IconButton
              onClick={handleZoomOut}
              sx={{ color: 'white' }}
              disabled={scale <= 1}
            >
              <ZoomOutIcon />
            </IconButton>
            <IconButton
              onClick={handleResetZoom}
              sx={{ color: 'white' }}
              disabled={scale === 1}
            >
              <RestartAltIcon />
            </IconButton>
            <IconButton
              onClick={handleZoomIn}
              sx={{ color: 'white' }}
              disabled={scale >= 4}
            >
              <ZoomInIcon />
            </IconButton>
          </Box>

          {/* Full Size Image */}
          <Box
            ref={imageRef}
            component="img"
            src={selectedImageIndex !== null ? images[selectedImageIndex] : ''}
            alt="Full size image"
            sx={{
              maxWidth: '90%',
              maxHeight: '90%',
              objectFit: 'contain',
              transform: `scale(${scale}) translate(${position.x}px, ${position.y}px)`,
              transition: isDragging ? 'none' : 'transform 0.1s ease',
              cursor: scale > 1 ? 'grab' : 'default',
              '&:active': {
                cursor: scale > 1 ? 'grabbing' : 'default'
              }
            }}
          />
        </Box>
      </Modal>
    </>
  );
};

export default ImageGalleryModal;