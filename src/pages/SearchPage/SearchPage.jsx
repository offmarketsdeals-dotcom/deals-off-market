import { Box, Container, Typography, Tabs, Tab, Button, Stack, Grid, Menu, MenuItem } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useState, useEffect, useRef } from 'react';
import Navbar from '../../layouts/Navbar';
import SearchIcon from '@mui/icons-material/Search';
import { popularProperties } from '../../data/data';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import FilterSection from '../../components/SearchPage-Component/FilterSection';
import SearchPropertyCard from '../../components/SearchPage-Component/SearchPropertyCard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { toast } from 'react-hot-toast';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import Loader from '../../components/HomePage-Component/Loader';
import Home2Svg from '../../assets/SVG/home2.svg';
import { useSearchParams } from 'react-router-dom';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const SearchPage = () => {
  document.title = "Search For Residences Near You";
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const openMoreMenu = Boolean(anchorEl);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  // Filter/search state (actual search state, from URL)
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minSize, setMinSize] = useState(searchParams.get('minSize') || '');
  const [maxSize, setMaxSize] = useState(searchParams.get('maxSize') || '');
  const [condition, setCondition] = useState(searchParams.get('condition') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(searchParams.get('bathrooms') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'most_recent');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  // Local draft state for filter panel
  const [filterDraft, setFilterDraft] = useState({
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minSize: searchParams.get('minSize') || '',
    maxSize: searchParams.get('maxSize') || '',
    condition: searchParams.get('condition') || '',
    status: searchParams.get('status') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
  });

  // Property types for dropdown
  const { data: propertyTypesData } = useQuery({
    queryKey: ['property-types'],
    queryFn: () => ApiService.getAllHomeTypes(),
  });
  const propertyTypes = propertyTypesData?.data || [];

  // Compose params for API
  const apiParams = {
    page,
    limit,
    propertyType,
    minPrice,
    maxPrice,
    minSize,
    maxSize,
    condition, // Restored - condition filter now impacts search results
    status,
    bedrooms,
    bathrooms,
    sort,
    search,
  };

  // Fetch properties with filters
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['search-properties', apiParams],
    queryFn: () => ApiService.searchProperties(apiParams),
    keepPreviousData: true,
  });
  const properties = data?.data || [];
  const meta = data?.meta || { count: 0, pages: 1 };

  // Handlers for filter changes (update only filterDraft)
  const handlePropertyTypeChange = (e) => setFilterDraft(d => ({ ...d, propertyType: e.target.value }));
  const handleMinPriceChange = (e) => setFilterDraft(d => ({ ...d, minPrice: e.target.value }));
  const handleMaxPriceChange = (e) => setFilterDraft(d => ({ ...d, maxPrice: e.target.value }));
  const handleMinSizeChange = (e) => setFilterDraft(d => ({ ...d, minSize: e.target.value }));
  const handleMaxSizeChange = (e) => setFilterDraft(d => ({ ...d, maxSize: e.target.value }));
  const handleConditionChange = (val) => {
    // For radio buttons, always set the selected value
    setFilterDraft(d => ({ 
      ...d, 
      condition: val 
    }));
  };
  const handleStatusChange = (val) => setFilterDraft(d => ({ ...d, status: d.status === val ? '' : val }));
  const handleBedroomsChange = (val) => setFilterDraft(d => ({ ...d, bedrooms: d.bedrooms === val ? '' : val }));
  const handleBathroomsChange = (val) => setFilterDraft(d => ({ ...d, bathrooms: d.bathrooms === val ? '' : val }));

  // Sort handlers
  const handleSortOptionClick = (option) => {
    setSort(option);
    handleMoreMenuClose();
  };

  // Search input handler
  const handleSearchInputChange = (e) => setSearch(e.target.value);

  // Pagination
  const handlePageChange = (newPage) => {
    setSearchParams({
      ...Object.fromEntries(searchParams.entries()),
      page: newPage,
    });
  };

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [page]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleMoreMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMoreMenuClose = () => {
    setAnchorEl(null);
  };

  // Define responsive maxWidth for containers
  const containerMaxWidth = { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' };

  // Define common styles for input and select elements
  const filterInputStyles = {
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.9rem',
    outline: 'none',
  };

  const filterSelectStyles = {
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.9rem',
    backgroundColor: '#fff',
    cursor: 'pointer',
    outline: 'none',
  };

  // Manual search/reset
  const handleSearch = () => {
    setSearchParams({
      page: 1,
      limit,
      propertyType: filterDraft.propertyType,
      minPrice: filterDraft.minPrice,
      maxPrice: filterDraft.maxPrice,
      minSize: filterDraft.minSize,
      maxSize: filterDraft.maxSize,
      condition: filterDraft.condition, // Restored - condition filter now impacts search results
      status: filterDraft.status,
      bedrooms: filterDraft.bedrooms === '6+' ? 6 : filterDraft.bedrooms,
      bathrooms: filterDraft.bathrooms === '6+' ? 6 : filterDraft.bathrooms,
      sort,
      search,
      ...(searchCoordinates ? { longitude: searchCoordinates[0], latitude: searchCoordinates[1] } : {}),
    });
  };

  const handleReset = () => {
    setFilterDraft({
      propertyType: '',
      minPrice: '',
      maxPrice: '',
      minSize: '',
      maxSize: '',
      condition: '',
      status: '',
      bedrooms: '',
      bathrooms: '',
    });
    setSearchParams({ page: 1, limit });
  };

  const queryClient = useQueryClient();
  // Fetch user's watchlist
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
  });
  // Extract property IDs from watchlist
  const likedPropertyIds = (watchlistData?.data || []).map(item => item.property?._id || item.property);
  // Like handler
  const handleLike = async (propertyId) => {
    try {
      await ApiService.updateWatchlist(propertyId);
      // Check if property is already liked
      if (likedPropertyIds.includes(propertyId)) {
        toast.success('Removed from watchlist');
      } else {
        toast.success('Added to watchlist');
      }
      refetchWatchlist();
      // Optionally, refetch properties if you want to update like counts
      // queryClient.invalidateQueries(['search-properties']);
    } catch (err) {
      toast.error('Failed to update watchlist');
    }
  };

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });
  const [autocomplete, setAutocomplete] = useState(null);
  const [searchCoordinates, setSearchCoordinates] = useState(null);
  const debounceTimeout = useRef();

  function extractAddressComponent(components, type) {
    const comp = components.find(c => c.types.includes(type));
    return comp ? comp.long_name : '';
  }

  // Debounced live search effect
  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      setPage(1);
      setSearchParams(params => ({
        ...params,
        page: 1,
        search,
        sort,
        ...(searchCoordinates ? { longitude: searchCoordinates[0], latitude: searchCoordinates[1] } : {}),
      }));
    }, 400);
    return () => clearTimeout(debounceTimeout.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, searchCoordinates, sort]);

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || '';
      const components = place.address_components || [];
      const city = extractAddressComponent(components, 'locality') || extractAddressComponent(components, 'administrative_area_level_2') || '';
      const country = extractAddressComponent(components, 'country') || '';
      const location = place.geometry?.location;
      let coordinates = null;
      if (location) {
        coordinates = [location.lng(), location.lat()];
      }
      setSearch(address);
      setSearchCoordinates(coordinates);
      // Trigger search immediately on place select
      setPage(1);
      setSearchParams(params => ({
        ...params,
        page: 1,
        search: address,
        ...(coordinates ? { longitude: coordinates[0], latitude: coordinates[1] } : {}),
      }));
    }
  };

  // When searchParams change, update state (for back/forward navigation)
  useEffect(() => {
    setPropertyType(searchParams.get('propertyType') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setMinSize(searchParams.get('minSize') || '');
    setMaxSize(searchParams.get('maxSize') || '');
    setCondition(searchParams.get('condition') || '');
    setStatus(searchParams.get('status') || '');
    setBedrooms(searchParams.get('bedrooms') || '');
    setBathrooms(searchParams.get('bathrooms') || '');
    setSort(searchParams.get('sort') || 'most_recent');
    setSearch(searchParams.get('search') || '');
    // Sync filterDraft to URL state for UI
    setFilterDraft({
      propertyType: searchParams.get('propertyType') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minSize: searchParams.get('minSize') || '',
      maxSize: searchParams.get('maxSize') || '',
      condition: searchParams.get('condition') || '',
      status: searchParams.get('status') || '',
      bedrooms: searchParams.get('bedrooms') || '',
      bathrooms: searchParams.get('bathrooms') || '',
    });
    // page and limit are handled above
  }, [searchParams]);

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

    
      <Box sx={{ pt: {xs:1,sm:5}, pb: 0, bgcolor: 'background.paper',height: 130 }}>
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          {/* Header Content */}
          <Box sx={{ mb: {xs:2,sm:2}}}>
          
            
            {/* Tabs and Results Section */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: { xs: 'flex-start', sm: 'flex-end' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2
            }}>
                <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, mb: 0,fontSize:{xs:24,sm:30} }}>
              Search For  Residences Near You
            </Typography>
              {/* Buy/Sell Tabs */}
              {/* <Tabs 
                value={activeTab} 
                onChange={handleTabChange}
                sx={{
                  '& .MuiTabs-indicator': {
                    backgroundColor: 'primary.main',
                    height: 3
                  }
                }}
              >
                <Tab 
                  label="Buy" 
                  sx={{ 
                    fontWeight: 600,
                    fontSize: { xs: '0.9rem', md: '1rem' },
                    textTransform: 'none',
                    color: activeTab === 0 ? 'primary.main' : 'text.secondary'
                  }} 
                />
                <Tab 
                  label="Sell" 
                  sx={{ 
                    fontWeight: 600,
                    fontSize: { xs: '0.9rem', md: '1rem' },
                    textTransform: 'none',
                    color: activeTab === 1 ? 'primary.main' : 'text.secondary'
                  }} 
                />
              </Tabs> */}

              {/* Results Count and Map Button */}
              <Box sx={{ flexGrow: 1 }} />
              <Stack 
                direction="row" 
                spacing={2} 
                alignItems="center"
                sx={{ 
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                <Typography 
                  variant="body1" 
                  color="primary.main"
                  sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}
                >
                  ({meta.count} results)
                </Typography>
                {/* <Button 
                  variant="outlined" 
                  endIcon={<LocationOnIcon />}
                  sx={{ 
                    textTransform: 'none',
                    fontSize: { xs: '0.8rem', md: '0.9rem' },
                    backgroundColor:"primary.main",
                    color:"white",
                    px: 2
                  }}
                >
                  See on map
                </Button> */}
              </Stack>
            </Box>
          </Box>
        </Container>
      </Box>

      <Box sx={{
        bgcolor: '#D9D9D9',
        py: 5, 
        pb: 4, 
      }}>
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' }, 
            alignItems: 'center',
            gap: 2,
            justifyContent: 'space-between' 
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: { xs: 1, md: 0.5 }, width: { xs: '100%', md: 'auto' }, position: 'relative', maxWidth: 400, minWidth: 300 }}>
              {isLoaded ? (
                <Autocomplete
                  onLoad={ac => setAutocomplete(ac)}
                  onPlaceChanged={onPlaceChanged}
                >
                  <input
                    type="text"
                    placeholder="Address, neighbourhood, city, Zip Code"
                    value={search}
                    onChange={handleSearchInputChange}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                      fontSize: '0.9rem',
                      width: '400px',
                      minWidth: '300px',
                      maxWidth: '100%',
                      outline: 'none',
                      paddingRight: '30px',
                    }}
                  />
                </Autocomplete>
              ) : (
                <input
                  type="text"
                  placeholder="Address, neighbourhood, city, Zip Code"
                  value={search}
                  onChange={handleSearchInputChange}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    width: '400px',
                    minWidth: '300px',
                    maxWidth: '100%',
                    outline: 'none',
                    paddingRight: '30px',
                  }}
                />
              )}
              <SearchIcon sx={{ position: 'absolute', right: 8, color: 'grey.500' }} />
            </Box>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0, 
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', md: 'flex-end' },
              flexGrow: { xs: 0, md: 0.5 }
            }}>
              <Typography  sx={{ fontWeight: 500, mr: 1,fontSize:16 }}>Sort By:</Typography>
              
              <Button variant={sort === 'lowest_price' ? 'contained' : 'outlined'} size="small" onClick={() => handleSortOptionClick('lowest_price')} sx={{ color: 'text.primary', borderColor: '#888', textTransform: 'none', borderRadius: 0, borderRightColor: '#888' }}>Lowest Price</Button>
              <Button variant={sort === 'most_recent' ? 'contained' : 'outlined'} size="small" onClick={() => handleSortOptionClick('most_recent')} sx={{ color: 'text.primary', borderColor: '#888', textTransform: 'none', borderRadius: 0, borderLeft: 'none' }}>Most Recent</Button>
              <Button
                variant={sort === 'more' ? 'contained' : 'outlined'}
                size="small"
                onClick={handleMoreMenuClick}
                endIcon={<KeyboardArrowDownIcon />}
                sx={{ 
                  color: 'text.primary', 
                  borderColor: '#888', 
                  textTransform: 'none', 
                  borderRadius: '0 4px 4px 0', 
                   
                }}
              >
                More
              </Button>
              <Menu
                anchorEl={anchorEl}
                open={openMoreMenu}
                onClose={handleMoreMenuClose}
                MenuListProps={{
                  'aria-labelledby': 'more-button',
                }}
              >
                
                <MenuItem onClick={() => handleSortOptionClick('lowest_price')}>Lowest Price</MenuItem>
                <MenuItem onClick={() => handleSortOptionClick('most_recent')}>Most Recent</MenuItem>
                <MenuItem onClick={() => handleSortOptionClick('least_recent')}>Least Recent</MenuItem>
              </Menu>
            </Box>
          </Box>
        </Container>
      </Box>

      
      <Box sx={{ pb: 2,backgroundColor:"#D9D9D9" }}> 
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}> 
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' }, 
            gap: { xs: 4, md: 3 }, 
          }}>
            <Box sx={{ width: { xs: '100%', md: '25%' } }}> 
              <FilterSection
                propertyType={filterDraft.propertyType}
                onPropertyTypeChange={handlePropertyTypeChange}
                minPrice={filterDraft.minPrice}
                maxPrice={filterDraft.maxPrice}
                onMinPriceChange={handleMinPriceChange}
                onMaxPriceChange={handleMaxPriceChange}
                minSize={filterDraft.minSize}
                maxSize={filterDraft.maxSize}
                onMinSizeChange={handleMinSizeChange}
                onMaxSizeChange={handleMaxSizeChange}
                condition={filterDraft.condition}
                onConditionChange={handleConditionChange}
                status={filterDraft.status}
                onStatusChange={handleStatusChange}
                bedrooms={filterDraft.bedrooms}
                onBedroomsChange={handleBedroomsChange}
                bathrooms={filterDraft.bathrooms}
                onBathroomsChange={handleBathroomsChange}
                propertyTypes={propertyTypes}
                onSearch={handleSearch}
                onReset={handleReset}
              />
            </Box>

            <Box sx={{ flexGrow: 1, width: { xs: '100%', md: '75%' }, display: 'flex', flexDirection: 'column', minHeight: 400 }}> 
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 220 }}>
                {isLoading ? (
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Loader message="Loading properties..." />
                  </Box>
                ) : isError ? (
                  <Box sx={{ flex: 1, color: 'red', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{error?.message || 'Failed to load properties.'}</Box>
                ) : properties.length === 0 ? (
                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={Home2Svg} alt="No properties" style={{ width: 60, height: 60, marginBottom: 8, opacity: 0.7 }} />
                    <Typography color="text.secondary" fontSize={16}>No properties found.</Typography>
                  </Box>
                ) : (
                  <Grid container spacing={3} alignItems="flex-start">
                    {properties.map((property) => (
                      <Grid item xs={12} key={property._id}>  
                        <SearchPropertyCard property={{
                          id: property._id,
                          price: property.price,
                          year: property.year,
                          isTurnKey: property.condition === 'Turnkey',
                          isRehab: property.condition === 'Needs Rehabilitation',
                          location: property.location?.address?.streetAddress || '',
                          rooms: property.bedrooms,
                          userId: property.user,
                          bathrooms: property.bathrooms,
                          area: property.area,
                          monthlyRent: property.monthlyRent || '',
                          tenantStatus: property.status,
                          status: property.status,
                          postDate: new Date(property.createdAt).toLocaleDateString(),
                          images: property.images,
                          title: property.title,
                        }}
                        liked={likedPropertyIds.includes(property._id)}
                        onLike={() => handleLike(property._id)}
                        />
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
              {/* Pagination Controls always at the bottom */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, minHeight: 40 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                  disabled={page === 1}
                  sx={{ mr: 2, minHeight: 32, px: 2, py: 0.5, fontSize: 14 }}
                >
                  Previous
                </Button>
                <Typography sx={{ alignSelf: 'center', mx: 2, fontSize: 15 }}>
                  Page {page} of {meta.pages}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handlePageChange(Math.min(meta.pages, page + 1))}
                  disabled={page === meta.pages}
                  sx={{ ml: 2, minHeight: 32, px: 2, py: 0.5, fontSize: 14 }}
                >
                  Next
                </Button>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

    </Box>
  );
};

export default SearchPage; 