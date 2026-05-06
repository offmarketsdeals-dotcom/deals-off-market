import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Chip,
  FormControlLabel,
  Radio,
  RadioGroup,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  IconButton,
  CircularProgress
} from '@mui/material';
import { Close, Search, Add } from '@mui/icons-material';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { toast } from 'react-hot-toast';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const BuyBox = () => {
  const queryClient = useQueryClient();
  const [newLocation, setNewLocation] = useState('');
  const [autocomplete, setAutocomplete] = useState(null);
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    propertyType: [],
    beds: 'Any',
    baths: 'Any',
    minSquareFeet: '',
    maxSquareFeet: '',
    minYearBuilt: '',
    maxYearBuilt: '',
    status: ''
  });

  // Google Maps API loader
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  // Fetch existing buy box data
  const { data: buyBoxData, isLoading: isLoadingBuyBox } = useQuery({
    queryKey: ['my-buy-box'],
    queryFn: () => ApiService.getMyBoxBuy(),
    retry: false,
  });

  // Save buy box mutation
  const saveBuyBoxMutation = useMutation({
    mutationFn: (payload) => ApiService.saveMyBoxBuy(payload),
    onSuccess: () => {
      toast.success('Buy box saved successfully!');
      queryClient.invalidateQueries(['my-buy-box']);
    },
    onError: (error) => {
      toast.error(error?.message || 'Failed to save buy box');
    },
  });

  // Initialize filters and locations with existing data
  useEffect(() => {
    if (buyBoxData?.data) {
      const data = buyBoxData.data;
      setFilters({
        minPrice: data.minPrice || '',
        maxPrice: data.maxPrice || '',
        propertyType: Array.isArray(data.propertyType) ? data.propertyType : (data.propertyType ? [data.propertyType] : []),
        beds: data.beds ? `${data.beds}+` : 'Any',
        baths: data.bath ? `${data.bath}+` : 'Any',
        minSquareFeet: data.minSqFeet || '',
        maxSquareFeet: data.maxSqFeet || '',
        minYearBuilt: data.minYear || '',
        maxYearBuilt: data.maxYear || '',
        status: data.status || ''
      });
      setLocations(data.locations || []);
    }
  }, [buyBoxData]);

  const handleLocationRemove = (locationToRemove) => {
    setLocations(prev => prev.filter(loc => loc !== locationToRemove));
  };

  const handleAddLocation = () => {
    if (newLocation.trim()) {
      // Location will be added through Google Places API
      setNewLocation('');
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleClear = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      propertyType: [],
      beds: 'Any',
      baths: 'Any',
      minSquareFeet: '',
      maxSquareFeet: '',
      minYearBuilt: '',
      maxYearBuilt: '',
      status: ''
    });
    setLocations([]);
  };

  const handleSave = async () => {
    // Transform filters to match API structure
    const payload = {
      locations: locations,
      minPrice: filters.minPrice ? parseInt(filters.minPrice) : null,
      maxPrice: filters.maxPrice ? parseInt(filters.maxPrice) : null,
      propertyType: filters.propertyType && filters.propertyType.length ? filters.propertyType : [],
      beds: filters.beds !== 'Any' ? parseInt(filters.beds.replace('+', '')) : 0,
      bath: filters.baths !== 'Any' ? parseInt(filters.baths.replace('+', '')) : 0,
      minSqFeet: filters.minSquareFeet ? parseInt(filters.minSquareFeet) : null,
      maxSqFeet: filters.maxSquareFeet ? parseInt(filters.maxSquareFeet) : null,
      status: filters.status || null,
      minYear: filters.minYearBuilt ? parseInt(filters.minYearBuilt) : null,
      maxYear: filters.maxYearBuilt ? parseInt(filters.maxYearBuilt) : null
    };

    // Remove null values (backend will handle them as "not set")
    Object.keys(payload).forEach(key => {
      if (payload[key] === null) {
        delete payload[key];
      }
    });

    try {
      await saveBuyBoxMutation.mutateAsync(payload);
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  // Google Places Autocomplete handler
  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || '';
      const components = place.address_components || [];
      const city = components.find(c => c.types.includes('locality'))?.long_name || 
                   components.find(c => c.types.includes('administrative_area_level_2'))?.long_name || '';
      const country = components.find(c => c.types.includes('country'))?.long_name || '';
      const state = components.find(c => c.types.includes('administrative_area_level_1'))?.long_name || '';
      const location = place.geometry?.location;
      
      if (location) {
        const coordinates = [location.lng(), location.lat()];
        const locationObj = {
          type: "Point",
          coordinates: coordinates,
          address: {
            city: city,
            country: country,
            state: state
          }
        };
        
        // Add to locations array
        setLocations(prev => [...prev, locationObj]);
        toast.success('Location added successfully!');
      }
      
      // Clear the input after adding
      setNewLocation('');
    }
  };

  const buttonOptions = ['Any', '1+', '2+', '3+', '4+', '5+'];

  // Helper function to format location display
  const formatLocationDisplay = (location) => {
    const { city, state, country } = location.address;
    
    if (city && state) {
      return `${city}, ${state}`;
    } else if (state && country) {
      return `${state}, ${country}`;
    } else if (country) {
      return country;
    } else {
      return 'Unknown location';
    }
  };

  if (isLoadingBuyBox) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3, backgroundColor: "#fff", borderRadius: 2 }}>
      {/* Header */}
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
        My Buy Box
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Update your location preference to limit deal alerts to areas you love
      </Typography>

      {/* Info Alert */}
      <Alert 
        severity="info" 
        sx={{ 
          mb: 3, 
          backgroundColor: '#e3f2fd',
          color: '#1565c0',
          '& .MuiAlert-icon': { color: '#1565c0' }
        }}
      >
        Stay within your Buy Box. Update it to receive alerts only for the deals you love.
      </Alert>

      {/* Add Locations Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            flex: 1,
            border: '1px solid #e0e0e0',
            borderRadius: 1,
            px: 2,
            py: 1
          }}>
            {isLoaded ? (
              <Autocomplete
                onLoad={ac => setAutocomplete(ac)}
                onPlaceChanged={onPlaceChanged}
              >
                <TextField
                  placeholder="State, County and City"
                  variant="standard"
                  size="small"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddLocation();
                    }
                  }}
                  sx={{ 
                    flex: 1,
                    '& .MuiInput-underline:before': { borderBottom: 'none' },
                    '& .MuiInput-underline:after': { borderBottom: 'none' },
                    '& .MuiInput-underline:hover:not(.Mui-disabled):before': { borderBottom: 'none' }
                  }}
                  InputProps={{
                    disableUnderline: true,
                    sx: { fontSize: 14 }
                  }}
                />
              </Autocomplete>
            ) : (
              <TextField
                placeholder="State, County and City"
                variant="standard"
                size="small"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddLocation();
                  }
                }}
                sx={{ 
                  flex: 1,
                  '& .MuiInput-underline:before': { borderBottom: 'none' },
                  '& .MuiInput-underline:after': { borderBottom: 'none' },
                  '& .MuiInput-underline:hover:not(.Mui-disabled):before': { borderBottom: 'none' }
                }}
                InputProps={{
                  disableUnderline: true,
                  sx: { fontSize: 14 }
                }}
              />
            )}
            <IconButton size="small" onClick={handleAddLocation}>
              <Search sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Box>

        {/* Location Chips */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {/* Display existing locations from API */}
          {locations.map((location, index) => (
            <Chip
              key={index}
              label={formatLocationDisplay(location)}
              onDelete={() => handleLocationRemove(location)}
              deleteIcon={<Close />}
              variant="outlined"
              sx={{ 
                fontSize: 13,
                height: 32,
                '& .MuiChip-deleteIcon': { fontSize: 16 }
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Price Range */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Price range
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            placeholder="0"
            variant="outlined"
            size="small"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
          <Typography variant="body2" color="text.secondary">-</Typography>
          <TextField
            placeholder="Any"
            variant="outlined"
            size="small"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>
      </Box>

      {/* Property Type */}
      <Box sx={{ display: 'flex', gap: 4, mb: 3, flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 300px' }}>
          <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
            Property type
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel sx={{ fontSize: 13 }}>Select property type</InputLabel>
            <Select
              multiple
              value={filters.propertyType}
              onChange={(e) => handleFilterChange('propertyType', e.target.value)}
              label="Select property type"
              sx={{ fontSize: 13 }}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} size="small" />
                  ))}
                </Box>
              )}
            >
              <MenuItem value="Single Family">Single Family</MenuItem>
              <MenuItem value="Multi Family">Multi Family</MenuItem>
              <MenuItem value="Condos">Condos</MenuItem>
              <MenuItem value="Land">Land</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Beds */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Beds
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {buttonOptions.map((option) => (
            <Button
              key={option}
              variant={filters.beds === option ? "contained" : "outlined"}
              size="small"
              onClick={() => handleFilterChange('beds', option)}
              sx={{
                minWidth: 60,
                height: 36,
                fontSize: 13,
                textTransform: 'none',
                ...(filters.beds === option ? {
                  backgroundColor: 'primary.main',
                  color: 'white'
                } : {
                  borderColor: '#e0e0e0',
                  color: 'text.primary'
                })
              }}
            >
              {option}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Baths */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Baths
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {buttonOptions.map((option) => (
            <Button
              key={option}
              variant={filters.baths === option ? "contained" : "outlined"}
              size="small"
              onClick={() => handleFilterChange('baths', option)}
              sx={{
                minWidth: 60,
                height: 36,
                fontSize: 13,
                textTransform: 'none',
                ...(filters.baths === option ? {
                  backgroundColor: 'primary.main',
                  color: 'white'
                } : {
                  borderColor: '#e0e0e0',
                  color: 'text.primary'
                })
              }}
            >
              {option}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Square Feet */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Square Feet
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            placeholder="0"
            variant="outlined"
            size="small"
            value={filters.minSquareFeet}
            onChange={(e) => handleFilterChange('minSquareFeet', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
          <Typography variant="body2" color="text.secondary">-</Typography>
          <TextField
            placeholder="Any"
            variant="outlined"
            size="small"
            value={filters.maxSquareFeet}
            onChange={(e) => handleFilterChange('maxSquareFeet', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>
      </Box>

      {/* Year Built */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Year Built
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            placeholder="0"
            variant="outlined"
            size="small"
            value={filters.minYearBuilt}
            onChange={(e) => handleFilterChange('minYearBuilt', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
          <Typography variant="body2" color="text.secondary">-</Typography>
          <TextField
            placeholder="Any"
            variant="outlined"
            size="small"
            value={filters.maxYearBuilt}
            onChange={(e) => handleFilterChange('maxYearBuilt', e.target.value)}
            sx={{ width: 120 }}
            InputProps={{ sx: { fontSize: 13 } }}
          />
        </Box>
      </Box>

      {/* Status */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          Status
        </Typography>
        <RadioGroup
          row
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          sx={{ gap: 3 }}
        >
          <FormControlLabel
            value="Vacant"
            control={<Radio size="small" />}
            label="Vacant"
            sx={{ 
              '& .MuiFormControlLabel-label': { fontSize: 14 },
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              px: 2,
              py: 0.5,
              m: 0,
              minWidth: 100,
              justifyContent: 'center'
            }}
          />
          <FormControlLabel
            value="Occupied"
            control={<Radio size="small" />}
            label="Occupied"
            sx={{ 
              '& .MuiFormControlLabel-label': { fontSize: 14 },
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              px: 2,
              py: 0.5,
              m: 0,
              minWidth: 100,
              justifyContent: 'center'
            }}
          />
          <FormControlLabel
            value="Either"
            control={<Radio size="small" />}
            label="Either"
            sx={{ 
              '& .MuiFormControlLabel-label': { fontSize: 14 },
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              px: 2,
              py: 0.5,
              m: 0,
              minWidth: 100,
              justifyContent: 'center'
            }}
          />
        </RadioGroup>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 2 }}>
        <Button
          variant="outlined"
          onClick={handleClear}
          sx={{
            textTransform: 'none',
            fontSize: 14,
            px: 3,
            py: 1,
            borderColor: '#e0e0e0',
            color: 'text.primary',
            '&:hover': {
              borderColor: '#c0c0c0',
              backgroundColor: '#f5f5f5'
            }
          }}
        >
          Clear
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saveBuyBoxMutation.isPending}
          sx={{
            textTransform: 'none',
            fontSize: 14,
            px: 3,
            py: 1,
            backgroundColor: 'primary.main',
            '&:hover': {
              backgroundColor: 'primary.dark'
            }
          }}
        >
          {saveBuyBoxMutation.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            'Save Buy Box'
          )}
        </Button>
      </Box>
    </Box>
  );
};

export default BuyBox;