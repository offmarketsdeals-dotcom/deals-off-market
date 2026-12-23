import React, { useState, useEffect } from 'react';
import { Box, Button, Select, MenuItem } from '@mui/material';
import { Search, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import ApiService from '../../api/api_service';
import { placeToQuery } from '../../utils/placeQuery';
import { C, goldButtonSx } from './homeUi';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const fieldSx = {
  width: '100%',
  border: 0,
  outline: 'none',
  p: 0,
  bgcolor: 'transparent',
  fontFamily: 'inherit',
  fontSize: '13px',
  color: C.ink,
};

// One column of the search bar; a divider sits above it on phones, beside it on wider screens.
const Cell = ({ children }) => (
  <Box
    sx={{
      gridColumn: { xs: 'span 6', md: 'auto' },
      px: { xs: 1.5, md: 2 },
      py: 1.25,
      minWidth: 0,
      borderTop: { xs: `1px solid ${C.line}`, md: 'none' },
      borderLeft: { md: `1px solid ${C.line}` },
      '&:focus-within': { bgcolor: C.goldSubtle },
    }}
  >
    {children}
  </Box>
);

const HeroSearchForm = () => {
  const navigate = useNavigate();

  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [picked, setPicked] = useState(null);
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
    const place = autocomplete?.getPlace();
    if (!place) return;
    setLocation(place.formatted_address || place.name || '');
    setPicked(placeToQuery(place));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(picked || (location ? { search: location } : {}));
    if (propertyType) params.append('propertyType', propertyType);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (bedrooms) params.append('bedrooms', bedrooms);
    if (bathrooms) params.append('bathrooms', bathrooms);
    navigate(`/search?${params.toString()}`);
  };

  const locationInput = (
    <Box
      component="input"
      type="text"
      aria-label="Location, city, or zip"
      placeholder="Any location, city, or zip"
      value={location}
      onChange={(e) => {
        setLocation(e.target.value);
        setPicked(null);
      }}
      sx={{ ...fieldSx, fontSize: '15px' }}
    />
  );

  // Same MUI Select the dashboard search row uses, without its own border inside the bar.
  const select = (label, value, onChange, options) => (
    <Select
      variant="standard"
      disableUnderline
      displayEmpty
      fullWidth
      value={value}
      onChange={(e) => onChange(e.target.value)}
      SelectDisplayProps={{ 'aria-label': label }}
      sx={{ fontSize: '0.88rem', color: C.ink, '& .MuiSelect-select:focus': { bgcolor: 'transparent' } }}
    >
      {options.map(([v, text]) => (
        <MenuItem key={v} value={v}>{text}</MenuItem>
      ))}
    </Select>
  );

  return (
    <Box
      component="form"
      onSubmit={handleSearch}
      sx={{
        bgcolor: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: { xs: '24px', md: '9999px' },
        p: 1,
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(12, 1fr)', md: 'minmax(0,3.6fr) minmax(0,2fr) minmax(0,1.8fr) minmax(0,1.3fr) minmax(0,1.3fr) minmax(0,2fr)' },
        alignItems: 'center',
        textAlign: 'left',
      }}
    >
      <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, display: 'flex', alignItems: 'center', gap: 1, px: { xs: 1.5, md: 2 }, py: 1.25, minWidth: 0 }}>
        <Box sx={{ display: 'flex', color: C.goldText }}>
          <MapPin size={20} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {isLoaded ? (
            <Autocomplete onLoad={setAutocomplete} onPlaceChanged={onPlaceChanged}>
              {locationInput}
            </Autocomplete>
          ) : (
            locationInput
          )}
        </Box>
      </Box>

      <Cell>
        {select('Property type', propertyType, setPropertyType, [['', 'Any type'], ...propertyTypes.map((t) => [t._id, t.name])])}
      </Cell>
      <Cell>
        {select('Maximum price', maxPrice, setMaxPrice, [['', 'Max $'], ['150000', '$150,000'], ['250000', '$250,000'], ['500000', '$500,000'], ['1000000', '$1,000,000']])}
      </Cell>
      <Cell>
        {select('Bedrooms', bedrooms, setBedrooms, [['', 'Beds'], ...[1, 2, 3, 4, 5].map((n) => [String(n), `${n}+`])])}
      </Cell>
      <Cell>
        {select('Bathrooms', bathrooms, setBathrooms, [['', 'Baths'], ...[1, 2, 3, 4].map((n) => [String(n), `${n}+`])])}
      </Cell>

      <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, pt: { xs: 1, md: 0 } }}>
        <Button type="submit" startIcon={<Search size={18} />} sx={{ ...goldButtonSx, width: '100%' }}>
          Search
        </Button>
      </Box>
    </Box>
  );
};

export default HeroSearchForm;
