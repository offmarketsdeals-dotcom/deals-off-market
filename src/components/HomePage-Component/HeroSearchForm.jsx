import React, { useState, useEffect } from 'react';
import { Box, Button, MenuItem, TextField, Divider } from '@mui/material';
import { Search, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import ApiService from '../../api/api_service';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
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

// Cell-style field (no individual border, dividers separate them)
const cellFieldSx = {
  flex: 1,
  minWidth: 0,
  '& .MuiOutlinedInput-root': {
    bgcolor: 'transparent',
    fontSize: '0.9rem',
    height: 52,
    transition: 'all 0.2s ease',
    '& fieldset': { border: 'none' },
    '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.04)' },
    '&.Mui-focused': { bgcolor: 'rgba(182, 138, 55, 0.06)' },
  },
  '& .MuiInputBase-input': {
    py: 0,
    px: 1.5,
    color: '#161616',
    fontWeight: 500,
    textAlign: 'center',
  },
  '& .MuiInputBase-input::placeholder': {
    color: 'rgba(60, 50, 30, 0.55)',
    opacity: 1,
    fontWeight: 500,
    textAlign: 'center',
  },
  '& .MuiSelect-select': { textAlign: 'center !important' },
};

const FieldDivider = () => (
  <Divider
    orientation="vertical"
    flexItem
    sx={{
      borderColor: 'rgba(182, 138, 55, 0.18)',
      my: 1.25,
      display: { xs: 'none', md: 'block' },
    }}
  />
);

const HeroSearchForm = () => {
  const navigate = useNavigate();

  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [coordinates, setCoordinates] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  useEffect(() => {
    ApiService.getAllHomeTypes().then((res) => {
      setPropertyTypes(res.data || []);
    });
  }, []);

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || '';
      const locationObj = place.geometry?.location;
      let coords = null;
      if (locationObj) {
        coords = [locationObj.lng(), locationObj.lat()];
      }
      setLocation(address);
      setCoordinates(coords);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location) params.append('search', location);
    if (propertyType) params.append('propertyType', propertyType);
    if (minPrice) params.append('minPrice', minPrice);
    if (bedrooms) params.append('bedrooms', bedrooms);
    if (bathrooms) params.append('bathrooms', bathrooms);
    if (coordinates) {
      params.append('longitude', coordinates[0]);
      params.append('latitude', coordinates[1]);
    }
    params.append('page', 1);
    params.append('limit', 10);
    navigate(`/search?${params.toString()}`);
  };

  // Centered location field with icon
  const LocationField = (
    <Box
      sx={{
        flex: { xs: '1 1 100%', md: 2 },
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        height: 52,
      }}
    >
      <Box sx={{ color: GOLD_DEEP, flexShrink: 0, display: 'flex' }}>
        <MapPin size={17} strokeWidth={2.2} />
      </Box>
      {isLoaded ? (
        <Autocomplete
          onLoad={(ac) => setAutocomplete(ac)}
          onPlaceChanged={onPlaceChanged}
        >
          <TextField
            placeholder="Any location, city, or zip"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setCoordinates(null);
            }}
            fullWidth
            sx={{
              ...cellFieldSx,
              flex: 1,
              '& .MuiInputBase-input': {
                py: 0,
                px: 0,
                color: '#161616',
                fontWeight: 500,
              },
              '& .MuiInputBase-input::placeholder': {
                color: 'rgba(60, 50, 30, 0.55)',
                opacity: 1,
                fontWeight: 500,
              },
            }}
          />
        </Autocomplete>
      ) : (
        <TextField
          placeholder="Any location, city, or zip"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            setCoordinates(null);
          }}
          fullWidth
          sx={{
            ...cellFieldSx,
            flex: 1,
            '& .MuiInputBase-input': {
              py: 0,
              px: 0,
              color: '#161616',
              fontWeight: 500,
            },
            '& .MuiInputBase-input::placeholder': {
              color: 'rgba(60, 50, 30, 0.55)',
              opacity: 1,
              fontWeight: 500,
            },
          }}
        />
      )}
    </Box>
  );

  return (
    <Box
      sx={{
        maxWidth: 980,
        mx: 'auto',
        bgcolor: '#fff',
        borderRadius: '18px',
        p: { xs: 1.25, md: 0.85 },
        boxShadow:
          '0 25px 60px -20px rgba(20, 18, 10, 0.4), 0 10px 25px -8px rgba(20, 18, 10, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        border: '1px solid rgba(239, 213, 138, 0.45)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: -2,
          borderRadius: 'inherit',
          background:
            'linear-gradient(135deg, rgba(239, 213, 138, 0.4) 0%, transparent 50%, rgba(201, 161, 78, 0.25) 100%)',
          zIndex: -1,
          filter: 'blur(10px)',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: { xs: 'wrap', md: 'nowrap' },
          alignItems: 'stretch',
          justifyContent: 'center',
          gap: { xs: 1, md: 0 },
        }}
      >
        {LocationField}
        <FieldDivider />

        <TextField
          select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          SelectProps={{ displayEmpty: true }}
          sx={{
            ...cellFieldSx,
            flex: { xs: '1 1 47%', md: 1 },
            maxWidth: { md: 130 },
          }}
        >
          <MenuItem value="">Any type</MenuItem>
          {propertyTypes.map((type) => (
            <MenuItem key={type._id} value={type._id}>
              {type.name}
            </MenuItem>
          ))}
        </TextField>
        <FieldDivider />

        <TextField
          type="number"
          placeholder="Max $"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          sx={{
            ...cellFieldSx,
            flex: { xs: '1 1 47%', md: 1 },
            maxWidth: { md: 110 },
          }}
        />
        <FieldDivider />

        <TextField
          select
          value={bedrooms}
          onChange={(e) => setBedrooms(e.target.value)}
          SelectProps={{ displayEmpty: true }}
          sx={{
            ...cellFieldSx,
            flex: { xs: '1 1 47%', md: 1 },
            maxWidth: { md: 95 },
          }}
        >
          <MenuItem value="">Beds</MenuItem>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <MenuItem key={n} value={n}>{`${n}+`}</MenuItem>
          ))}
        </TextField>
        <FieldDivider />

        <TextField
          select
          value={bathrooms}
          onChange={(e) => setBathrooms(e.target.value)}
          SelectProps={{ displayEmpty: true }}
          sx={{
            ...cellFieldSx,
            flex: { xs: '1 1 47%', md: 1 },
            maxWidth: { md: 95 },
          }}
        >
          <MenuItem value="">Baths</MenuItem>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <MenuItem key={n} value={n}>{`${n}+`}</MenuItem>
          ))}
        </TextField>

        <Button
          onClick={handleSearch}
          startIcon={<Search size={18} strokeWidth={2.2} />}
          sx={{
            height: 52,
            minWidth: { xs: '100%', md: 140 },
            ml: { md: 1 },
            mt: { xs: 0.5, md: 0 },
            py: 0,
            px: { xs: 2.5, md: 3 },
            fontSize: '0.95rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '14px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 10px 22px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            transition: 'all 0.25s ease',
            flexShrink: 0,
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
              boxShadow:
                '0 14px 28px -8px rgba(143, 100, 30, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
            },
          }}
        >
          Search
        </Button>
      </Box>
    </Box>
  );
};

export default HeroSearchForm;
