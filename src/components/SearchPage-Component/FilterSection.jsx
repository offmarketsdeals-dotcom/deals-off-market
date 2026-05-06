import { Box, Typography, Button, Stack, FormControlLabel, Checkbox, TextField, Select, MenuItem, Collapse, IconButton, Radio } from '@mui/material';
import { useState, useEffect } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useTheme, useMediaQuery } from '@mui/material';

const FilterSection = ({
  propertyType, onPropertyTypeChange,
  minPrice, maxPrice, onMinPriceChange, onMaxPriceChange,
  minSize, maxSize, onMinSizeChange, onMaxSizeChange,
  condition, onConditionChange,
  status, onStatusChange,
  bedrooms, onBedroomsChange,
  bathrooms, onBathroomsChange,
  propertyTypes = [],
  onSearch,
  onReset
}) => {
  // Responsive: expanded by default on desktop, collapsed on mobile
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // State to manage the expanded state of each filter section
  const [expanded, setExpanded] = useState({
    propertyType: false,
    price: false,
    size: false,
    condition: false,
    status: false,
    bedrooms: false,
    bathrooms: false,
    parkingSpace: false,
  });

  // Sync expanded state with screen size changes - but keep all collapsed initially
  useEffect(() => {
    // Keep all filters collapsed initially, regardless of screen size
    setExpanded({
      propertyType: false,
      price: false,
      size: false,
      condition: false,
      status: false,
      bedrooms: false,
      bathrooms: false,
      parkingSpace: false,
    });
  }, [isMobile]);

  // Toggle expanded state for a specific section
  const handleToggleExpand = (section) => {
    setExpanded(prevState => ({
      ...prevState,
      [section]: !prevState[section],
    }));
  };

  // Toggle all sections
  const handleToggleAllExpand = () => {
    const allExpanded = Object.values(expanded).every(Boolean);
    const newState = Object.keys(expanded).reduce((acc, key) => {
      acc[key] = !allExpanded; // Toggle all states
      return acc;
    }, {});
    setExpanded(newState);
  };

  // Define common styles for input elements
  const filterInputStyles = {
    '& .MuiOutlinedInput-input': {
      padding: '8px 12px',
      fontSize: '0.9rem',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#ccc',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#aaa',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
    },
  };

  const filterSelectStyles = {
    '& .MuiOutlinedInput-input': {
      padding: '8px 12px',
      fontSize: '0.9rem',
    },
     '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#ccc',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#aaa',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
    },
  };

  return (
    <Box sx={{ bgcolor: 'white', p: 2, borderRadius: 2, border: '1px solid #ccc' }}> {/* White background box */}
      <Stack spacing={3}> 

        {/* Property Type Filter */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('propertyType')}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>Property Type</Typography> {/* Increased font weight and size */}
             {expanded.propertyType ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </Box>
          <Collapse in={expanded.propertyType} timeout="auto" unmountOnExit>
            <Box sx={{ mt: 1 }}>
               <Select
                 fullWidth
                 size="small"
                 value={propertyType}
                 onChange={onPropertyTypeChange}
                 displayEmpty
                 sx={filterSelectStyles}
               >
                 <MenuItem value="">All Types</MenuItem>
                 {propertyTypes.map((type) => (
                   <MenuItem key={type._id} value={type._id}>{type.name}</MenuItem>
                 ))}
               </Select>
            </Box>
          </Collapse>
          {!expanded.propertyType && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Price Range Filter */}
        <Box>
           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('price')}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Price</Typography>
               {expanded.price ? <ExpandLessIcon /> : <ExpandMoreIcon />}
           </Box>
          <Collapse in={expanded.price} timeout="auto" unmountOnExit>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField size="small" placeholder="Min" value={minPrice} onChange={onMinPriceChange} sx={{...filterInputStyles, flexGrow: 1}} />
              <TextField size="small" placeholder="Max" value={maxPrice} onChange={onMaxPriceChange} sx={{...filterInputStyles, flexGrow: 1}} />
            </Box>
          </Collapse>
          {!expanded.price && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Size Filter */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('size')}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Size</Typography>
               {expanded.size ? <ExpandLessIcon /> : <ExpandMoreIcon />}
           </Box>
          <Collapse in={expanded.size} timeout="auto" unmountOnExit>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField size="small" placeholder="Min" value={minSize} onChange={onMinSizeChange} sx={{...filterInputStyles, flexGrow: 1}} />
              <TextField size="small" placeholder="Max" value={maxSize} onChange={onMaxSizeChange} sx={{...filterInputStyles, flexGrow: 1}} />
            </Box>
          </Collapse>
          {!expanded.size && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Condition Filter */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('condition')}>
             <Typography variant="body1" sx={{ fontWeight: 600 }}>Condition</Typography>
              {expanded.condition ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </Box>
          <Collapse in={expanded.condition} timeout="auto" unmountOnExit>
            <Stack spacing={0.5} sx={{ mt: 1 }}> {/* Tighter spacing for radio buttons */}
               <FormControlLabel control={<Radio size="small" checked={!condition || condition === ''} onChange={() => onConditionChange('')} />} label={<Typography variant="body2">As Is</Typography>} />
               <FormControlLabel control={<Radio size="small" checked={condition === 'Turnkey'} onChange={() => onConditionChange('Turnkey')} />} label={<Typography variant="body2">Turnkey</Typography>} />
               <FormControlLabel control={<Radio size="small" checked={condition === 'Needs Rehabilitation'} onChange={() => onConditionChange('Needs Rehabilitation')} />} label={<Typography variant="body2">Needs Rehabilitation</Typography>} />
            </Stack>
          </Collapse>
          {!expanded.condition && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Status Filter */}
        <Box>
           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('status')}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Status</Typography>
               {expanded.status ? <ExpandLessIcon /> : <ExpandMoreIcon />}
           </Box>
          <Collapse in={expanded.status} timeout="auto" unmountOnExit>
            <Stack spacing={0.5} sx={{ mt: 1 }}> {/* Tighter spacing for checkboxes */}
              <FormControlLabel control={<Checkbox size="small" checked={status === 'Vacant'} onChange={() => onStatusChange('Vacant')} />} label={<Typography variant="body2">Vacant</Typography>} />
              <FormControlLabel control={<Checkbox size="small" checked={status === 'Tenant Occupied'} onChange={() => onStatusChange('Tenant Occupied')} />} label={<Typography variant="body2">Tenant Occupied</Typography>} />
            </Stack>
          </Collapse>
          {!expanded.status && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Bedrooms Filter */}
        <Box>
           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('bedrooms')}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Bedrooms</Typography>
               {expanded.bedrooms ? <ExpandLessIcon /> : <ExpandMoreIcon />}
           </Box>
          <Collapse in={expanded.bedrooms} timeout="auto" unmountOnExit>
             <Stack spacing={0.5} sx={{ mt: 1 }}> {/* Tighter spacing for checkboxes */}
               {[1, 2, 3, 4, 5, '6+'].map((beds) => (
                 <FormControlLabel key={beds} control={<Checkbox size="small" checked={bedrooms == beds} onChange={() => onBedroomsChange(beds)} />} label={<Typography variant="body2">{beds}</Typography>} />
               ))}
            </Stack>
          </Collapse>
          {!expanded.bedrooms && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

         {/* Bathrooms Filter */}
        <Box>
           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleToggleExpand('bathrooms')}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Bathrooms</Typography>
               {expanded.bathrooms ? <ExpandLessIcon /> : <ExpandMoreIcon />}
           </Box>
          <Collapse in={expanded.bathrooms} timeout="auto" unmountOnExit>
            <Stack spacing={0.5} sx={{ mt: 1 }}> {/* Tighter spacing for checkboxes */}
               {[1, 2, 3, 4, 5, '6+'].map((baths) => (
                 <FormControlLabel key={baths} control={<Checkbox size="small" checked={bathrooms == baths} onChange={() => onBathroomsChange(baths)} />} label={<Typography variant="body2">{baths}</Typography>} />
               ))}
            </Stack>
          </Collapse>
          {!expanded.bathrooms && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 1 }}>
              Click to expand
            </Typography>
          )}
        </Box>

        {/* Search & Reset Buttons */}
        <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'row', justifyContent: 'center', gap: 2, mt: 2 }}>
          <Button variant="contained" color="primary" onClick={onSearch} sx={{ fontWeight: 600 }}>Search</Button>
          <Button variant="outlined" color="secondary" onClick={onReset} sx={{ fontWeight: 600, color: '#000',borderColor: '#000'}}>Reset</Button>
        </Box>

        {/* Expand all */} 
        <Box sx={{ textAlign: 'center' }}>
           <Button
             variant="text"
             endIcon={<KeyboardArrowDownIcon />}
             sx={{
               textTransform: 'none',
               color: '#da9500', // Gold color
               fontWeight: 600,
             }}
             onClick={handleToggleAllExpand}
           >
             {Object.values(expanded).every(Boolean) ? 'Collapse all' : 'Expand all filters'}
           </Button>
        </Box>

      </Stack>
    </Box>
  );
};

export default FilterSection; 