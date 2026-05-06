import React, { useRef, useState, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, IconButton, Chip } from '@mui/material';
import uploadIcon from '../../assets/upload.png'; // Import the upload PNG
import { uploadImage } from '../../utils/upload';
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/Star';

const PhotosSection = ({ form, onPhotosChange, onMainPhotoChange }) => {
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState([]);
  const [mainPhotoIndex, setMainPhotoIndex] = useState(0);
  const fileInputRef = useRef();

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    const urls = [];
    for (const file of files) {
      const url = await uploadImage(file);
      if (url) urls.push(url);
    }
    const newImages = [...images, ...urls];
    setImages(newImages);
    onPhotosChange(newImages);
    
    // If this is the first image, set it as main photo
    if (images.length === 0 && newImages.length > 0) {
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    }
    
    setUploading(false);
    // Reset the input value so the same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  // Remove image handler
  const handleRemoveImage = (idx) => {
    const newImages = images.filter((_, i) => i !== idx);
    setImages(newImages);
    onPhotosChange(newImages);
    
    // Adjust main photo index if needed
    if (newImages.length === 0) {
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    } else if (idx === mainPhotoIndex) {
      // If we removed the main photo, set the first image as main
      setMainPhotoIndex(0);
      onMainPhotoChange(0);
    } else if (idx < mainPhotoIndex) {
      // If we removed an image before the main photo, adjust the index
      const newMainIndex = mainPhotoIndex - 1;
      setMainPhotoIndex(newMainIndex);
      onMainPhotoChange(newMainIndex);
    }
  };

  // Handle main photo selection
  const handleMainPhotoSelect = (idx) => {
    setMainPhotoIndex(idx);
    onMainPhotoChange(idx);
  };

  // Clear images preview if parent form resets photos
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

  // Set main photo index when editing existing property
  useEffect(() => {
    if (form.mainPhotoIndex !== undefined && form.mainPhotoIndex >= 0 && form.mainPhotoIndex < images.length) {
      setMainPhotoIndex(form.mainPhotoIndex);
    }
  }, [form.mainPhotoIndex, images.length]);

  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Photos
      </Typography>

      <Box sx={{
        border: '2px dashed #ccc',
        borderRadius: 2,
        p: 4,
        textAlign: 'center',
        mb: 4,
        bgcolor: '#f9f9f9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Box sx={{ fontSize: 60, color: '#aaa', mb: 2 }}>
          <img src={uploadIcon} alt="upload icon" width="60" height="60" />
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Drag and drop photos here to upload or click below.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: '0.875rem' }}>
          Click on any photo to set it as the main photo (first photo shown in listings)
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
          variant="contained"
          sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: '#b87a00' } }}
          onClick={handleUploadClick}
          disabled={uploading}
        >
          {uploading ? <CircularProgress size={20} color="inherit" /> : 'Upload Photos'}
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        {images.map((url, idx) => (
          <Box 
            key={idx} 
            sx={{
              width: 150,
              height: 150,
              borderRadius: 2,
              overflow: 'hidden',
              position: 'relative',
              bgcolor: 'grey.300',
              cursor: 'pointer',
              border: idx === mainPhotoIndex ? '3px solid #1976d2' : '1px solid #e0e0e0',
              '&:hover': {
                border: '3px solid #1976d2',
                transform: 'scale(1.02)',
                transition: 'all 0.2s ease-in-out'
              }
            }}
            onClick={() => handleMainPhotoSelect(idx)}
          >
            <img
              src={url} 
              alt={`Property Thumbnail ${idx + 1}`} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
            
            {/* Main photo indicator */}
            {idx === mainPhotoIndex && (
              <Chip
                icon={<StarIcon />}
                label="Main Photo"
                size="small"
                sx={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  bgcolor: '#1976d2',
                  color: 'white',
                  fontWeight: 'bold',
                  '& .MuiChip-icon': {
                    color: 'white'
                  }
                }}
              />
            )}
            
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering main photo selection
                handleRemoveImage(idx);
              }}
              sx={{
                position: 'absolute',
                top: 4,
                right: 4,
                bgcolor: 'rgba(0,0,0,0.5)',
                color: 'white',
                zIndex: 2,
                p: '2px',
                width: 22,
                height: 22,
                minWidth: 22,
                minHeight: 22,
                '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              }}
              aria-label="Remove image"
            >
              <CloseIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        ))}
      </Box>
      
      {images.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Main Photo: {mainPhotoIndex + 1} of {images.length} images
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default PhotosSection; 