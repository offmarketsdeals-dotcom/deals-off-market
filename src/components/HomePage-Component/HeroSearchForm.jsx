import { Box, Button } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../api/api_service';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const HeroSearchForm = () => {
  const navigate = useNavigate();
  // State for filter fields
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [coordinates, setCoordinates] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);

  // Google Maps API loader
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  // Fetch property types on mount
  useEffect(() => {
    ApiService.getAllHomeTypes().then(res => {
      setPropertyTypes(res.data || []);
    });
  }, []);

  // Google Places Autocomplete handler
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

  // Define common styles for input elements
  const inputStyles = {
    padding: '6px 10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.8rem',
    flexGrow: 1,
    flexBasis: '70px',
    minWidth: '50px',
    maxWidth:"170px"
  };

  const selectStyles = {
    padding: '6px 10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.8rem',
    flexGrow: 1,
    flexBasis: '70px',
    minWidth: '50px',
    backgroundColor: '#fff',
    cursor: 'pointer',
  };

  // Handle Search button click
  const handleSearch = () => {
    // Build query params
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

  return (
    <Box sx={{
      position: 'absolute',
      bottom: 0,
      left: '50%',
      transform: 'translate(-50%, 50%)',
      width: '90%',
      maxWidth: '50%',
      bgcolor: 'white',
      borderRadius: 2,
      boxShadow: 1,
      p: 2,
      display: 'flex',
      flexDirection: 'column',
      gap: 1.5,
      zIndex: 999
    }}>
      {/* First Row: Input Fields */}
      <Box sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1.5,
        width: '100%',
        alignItems: 'center',
      }}>
        {/* Location Autocomplete */}
        {isLoaded ? (
          <Autocomplete
            onLoad={ac => setAutocomplete(ac)}
            onPlaceChanged={onPlaceChanged}
          >
            <input
              type="text"
              placeholder="Any Location"
              value={location}
              onChange={e => { setLocation(e.target.value); setCoordinates(null); }}
              style={inputStyles}
            />
          </Autocomplete>
        ) : (
          <input
            type="text"
            placeholder="Any Location"
            value={location}
            onChange={e => { setLocation(e.target.value); setCoordinates(null); }}
            style={inputStyles}
          />
        )}
        {/* Property Type Dropdown */}
        <select
          value={propertyType}
          onChange={e => setPropertyType(e.target.value)}
          style={selectStyles}
        >
          <option value="">Type</option>
          {propertyTypes.map(type => (
            <option key={type._id} value={type._id}>{type.name}</option>
          ))}
        </select>
        {/* Max Price */}
        <input
          type="number"
          placeholder="Max Price"
          value={minPrice}
          onChange={e => setMinPrice(e.target.value)}
          style={inputStyles}
        />
        {/* Bedrooms */}
        <select
          value={bedrooms}
          onChange={e => setBedrooms(e.target.value)}
          style={selectStyles}
        >
          <option value="">Beds</option>
          <option value={1}>1+</option>
          <option value={2}>2+</option>
          <option value={3}>3+</option>
          <option value={4}>4+</option>
          <option value={5}>5+</option>
          <option value={6}>6+</option>
        </select>
        {/* Bathrooms */}
        <select
          value={bathrooms}
          onChange={e => setBathrooms(e.target.value)}
          style={selectStyles}
        >
          <option value="">Baths</option>
          <option value={1}>1+</option>
          <option value={2}>2+</option>
          <option value={3}>3+</option>
          <option value={4}>4+</option>
          <option value={5}>5+</option>
          <option value={6}>6+</option>
        </select>
      </Box>
      {/* Second Row: Search Button */}
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={handleSearch} variant="contained" size="small" endIcon={<SearchIcon />} sx={{ color: '#fff', fontSize: '0.8rem', px: 1.5, py: 0.5 }}>
          Search
        </Button>
      </Box>
    </Box>
  );
};

export default HeroSearchForm; 