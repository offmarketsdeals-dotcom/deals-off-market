import React from 'react';
import { Box, Typography, TextField } from '@mui/material';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

function extractAddressComponent(components, type) {
  const comp = components.find(c => c.types.includes(type));
  return comp ? comp.long_name : '';
}

const BasicInfoSection = ({ form, onChange, onAddressFromGoogle }) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  const [autocomplete, setAutocomplete] = React.useState(null);

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || '';
      const components = place.address_components || [];
      const city = extractAddressComponent(components, 'locality') || extractAddressComponent(components, 'administrative_area_level_2') || '';
      const country = extractAddressComponent(components, 'country') || '';
      const state = extractAddressComponent(components, 'administrative_area_level_1') || '';
      const zipCode = extractAddressComponent(components, 'postal_code') || '';
      const location = place.geometry?.location;
      let coordinates = [74.2603082, 31.4729202]; // fallback default
      if (location) {
        coordinates = [location.lng(), location.lat()];
      }
      if (onAddressFromGoogle) {
        onAddressFromGoogle({ streetAddress: address, city, country, state, zipCode, coordinates });
      } else {
        onChange('streetAddress', address);
        onChange('city', city);
        onChange('country', country);
        onChange('state', state);
        onChange('zipCode', zipCode);
        onChange('coordinates', coordinates);
      }
    }
  };

  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Basic Info
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* PROPERTY ADDRESS — first so Google Places autocomplete can
            populate city / state / country / zip / coordinates in one
            keystroke. Makes the form feel fast for the seller and
            guarantees we get valid geo data before any other input. */}
        <Box>
          {isLoaded ? (
            <Autocomplete
              onLoad={ac => setAutocomplete(ac)}
              onPlaceChanged={onPlaceChanged}
            >
              <TextField
                label="Property Address *"
                variant="outlined"
                size="small"
                value={form.streetAddress}
                onChange={e => onChange('streetAddress', e.target.value)}
                fullWidth
                placeholder="Start typing — we'll auto-fill city, state and zip"
                InputLabelProps={{ sx: { fontSize: 13 } }}
                inputProps={{ sx: { fontSize: 13 } }}
                helperText="Select a suggestion to auto-fill the rest"
              />
            </Autocomplete>
          ) : (
            <TextField
              label="Property Address *"
              variant="outlined"
              size="small"
              value={form.streetAddress}
              onChange={e => onChange('streetAddress', e.target.value)}
              fullWidth
              placeholder="Start typing — we'll auto-fill city, state and zip"
              InputLabelProps={{ sx: { fontSize: 13 } }}
              inputProps={{ sx: { fontSize: 13 } }}
              helperText="Select a suggestion to auto-fill the rest"
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, flexWrap: 'wrap' }}>
          <TextField
            label="City"
            variant="outlined"
            size="small"
            value={form.city}
            onChange={e => onChange('city', e.target.value)}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
            sx={{ flex: '1 1 30%' }}
          />
          <TextField
            label="State"
            variant="outlined"
            size="small"
            value={form.state || ''}
            onChange={e => onChange('state', e.target.value)}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
            sx={{ flex: '1 1 30%' }}
          />
          <TextField
            label="Country"
            variant="outlined"
            size="small"
            value={form.country}
            onChange={e => onChange('country', e.target.value)}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
            sx={{ flex: '1 1 30%' }}
          />
        </Box>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, flexWrap: 'wrap' }}>
          <TextField
            label="Unit (Optional)"
            variant="outlined"
            size="small"
            value={form.unit || ''}
            onChange={e => onChange('unit', e.target.value)}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
            sx={{ flex: '1 1 0%', minWidth: 0 }}
          />
          <TextField
            label="Zip Code"
            variant="outlined"
            size="small"
            value={form.zipCode || ''}
            onChange={e => onChange('zipCode', e.target.value)}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ sx: { fontSize: 13 } }}
            sx={{ flex: '1 1 0%', minWidth: 0 }}
          />
        </Box>

        {/* TITLE + DESCRIPTION come after the address so the seller sees
            quick wins (auto-filled fields) before tackling the longer
            free-text inputs. */}
        <TextField
          label="Title *"
          variant="outlined"
          size="small"
          value={form.title}
          onChange={e => onChange('title', e.target.value)}
          fullWidth
          placeholder="e.g. 3-Bed Turnkey Rental in Houston Heights"
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />

        <TextField
          label="Description"
          variant="outlined"
          size="small"
          value={form.description || ''}
          onChange={e => onChange('description', e.target.value)}
          fullWidth
          multiline
          rows={4}
          required
          placeholder="Describe your property in detail. Include key features, condition, unique selling points, and any other relevant information that would help buyers understand the property better."
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
          helperText="Detailed description helps attract serious buyers"
        />
      </Box>
    </Box>
  );
};

export default BasicInfoSection; 