import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Grid, CircularProgress, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import SearchPropertyCard from '../../components/SearchPage-Component/SearchPropertyCard';
import SearchIcon from '@mui/icons-material/Search';
import { useMutation, useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import Home2Svg from '../../assets/SVG/home2.svg';
import { useNavigate } from 'react-router-dom';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import toast from 'react-hot-toast';

const MyProperties = () => {
  document.title = "My Properties";
  const [page, setPage] = useState(1);
  const limit = 6;
  const navigate = useNavigate();
  const [tab, setTab] = useState('active');
  const [query, setQuery] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, propertyId: null, title: '' });
  const [propertyBeingDeleted, setPropertyBeingDeleted] = useState(null);
  
  // Query for active properties (default)
  const { data: activeData, isLoading: activeLoading, isError: activeError, error: activeErrorMsg, refetch: refetchActive } = useQuery({
    queryKey: ['my-properties-active', page, query],
    queryFn: () => ApiService.getMyProperties({ page, limit, q: query }),
    keepPreviousData: true,
  });

  // Query for sold properties
  const { data: soldData, isLoading: soldLoading, isError: soldError, error: soldErrorMsg, refetch: refetchSold } = useQuery({
    queryKey: ['my-properties-sold', page, query],
    queryFn: () => ApiService.getMyProperties({ page, limit, status: 'sold', q: query }),
    keepPreviousData: true,
  });

  // Temporary query to see all properties and their statuses
  const { data: allPropertiesData } = useQuery({
    queryKey: ['all-my-properties'],
    queryFn: () => ApiService.getAllMyProperties(),
  });

  // Use the appropriate data based on current tab
  const currentData = tab === 'active' ? activeData : soldData;
  const isLoading = tab === 'active' ? activeLoading : soldLoading;
  const isError = tab === 'active' ? activeError : soldError;
  const error = tab === 'active' ? activeErrorMsg : soldErrorMsg;
  
  const properties = currentData?.data || [];
  const meta = currentData?.meta || { pages: 1, count: properties.length };

  // Debug logging
  // console.log('Current tab:', tab);
  // console.log('Active data:', activeData);
  // console.log('Sold data:', soldData);
  // console.log('Current data:', currentData);
  // console.log('Properties:', properties);
  
  // Log the sold property to see its status
  if (soldData?.data?.length > 0) {
    console.log('Sold property status:', soldData.data[0].status);
  }

  // Log all properties and their statuses
  if (allPropertiesData?.data) {
    console.log('All properties and their statuses:');
    allPropertiesData.data.forEach((prop, index) => {
      console.log(`Property ${index + 1}:`, {
        id: prop._id,
        title: prop.title,
        status: prop.status
      });
    });
  }

  const refetch = () => {
    if (tab === 'active') {
      refetchActive();
    } else {
      refetchSold();
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (propertyId) => ApiService.deleteProperty(propertyId),
    onSuccess: () => {
      toast.success('Property deleted successfully.');
      setDeleteDialog({ open: false, propertyId: null, title: '' });
      setPropertyBeingDeleted(null);
      refetch();
    },
    onError: (e) => {
      toast.error(e?.message || 'Failed to delete property.');
      setDeleteDialog({ open: false, propertyId: null, title: '' });
      setPropertyBeingDeleted(null);
    },
  });

  const handleOpenDeleteDialog = (property) => {
    setDeleteDialog({ open: true, propertyId: property._id, title: property.title });
  };

  const handleCloseDeleteDialog = () => {
    if (deleteMutation.isPending) return;
    setDeleteDialog({ open: false, propertyId: null, title: '' });
  };

  const handleConfirmDelete = () => {
    if (!deleteDialog.propertyId) return;
    setPropertyBeingDeleted(deleteDialog.propertyId);
    deleteMutation.mutate(deleteDialog.propertyId);
  };

  const handleMarkAsSold = async (propertyId) => {
    try {
      await ApiService.markPropertyAsSold(propertyId);
      toast.success('Property marked as sold!');
      refetch();
    } catch (e) {
      toast.error(e?.message || 'Failed to mark as sold');
    }
  };

  const handleMarkAsActive = async (propertyId) => {
    try {
      await ApiService.markPropertyAsActive(propertyId);
      toast.success('Property is back on sale!');
      refetch();
    } catch (e) {
      toast.error(e?.message || 'Failed to mark as active');
    }
  };

  return (
    <Box sx={{ p: 3 ,backgroundColor:"#fff",borderRadius:2}}>
      <Typography variant="h6" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        My Properties
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search by title or address"
          size="small"
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1 }} />
          }}
          sx={{ width: { xs: '100%', sm: 360 } }}
        />
        {query && (
          <Button variant="text" onClick={() => setQuery('')}>Clear</Button>
        )}
      </Box>
      <Tabs
        value={tab}
        onChange={(_, v) => {
          setTab(v);
          setPage(1); // Reset to first page when switching tabs
        }}
        sx={{ mb: 3 }}
        textColor="primary"
        indicatorColor="primary"
      >
        <Tab label="Active Properties" value="active" />
        <Tab label="Sold Properties" value="sold" />
      </Tabs>


      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Typography color="error">{error?.message || 'Failed to load properties.'}</Typography>
      ) : properties.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <img src={Home2Svg} alt="No properties" style={{ width: 80, height: 80, marginBottom: 16, opacity: 0.7 }} />
          <Typography color="text.secondary" fontSize={18} sx={{ mb: 1, fontWeight: 500 }}>
            No properties listed yet
          </Typography>
          <Typography color="text.secondary" fontSize={14} textAlign="center" sx={{ mb: 3 }}>
            Start by posting your first property for sale to see it listed here.
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => window.location.href = '/user/post-property'}
            sx={{ 
              bgcolor: 'primary.main', 
              color: 'white', 
              '&:hover': { bgcolor: '#b87a00' },
              px: 3,
              py: 1
            }}
          >
            Post Your First Property
          </Button>
        </Box>
      ) : (
      <>
      <Grid container spacing={3} direction="column" alignItems="start">
        {properties.map((property) => (
          <Grid item key={property._id} xs={12}>
            <SearchPropertyCard
              property={{
                id: property._id,
                userId: property.user,
                price: property.price,
                year: property.year,
                isTurnKey: property.condition === 'Turnkey',
                isRehab: property.condition === 'Needs Rehabilitation',
                location: property.location?.address?.streetAddress || '',
                rooms: property.bedrooms,
                bathrooms: property.bathrooms,
                area: property.area,
                monthlyRent: property.monthlyRent || '',
                tenantStatus: property.status,
                status: property.status,
                postDate: new Date(property.createdAt).toLocaleDateString(),
                images: property.images,
                title: property.title,
              }}
              isSellerPage={true}
              onMarkAsSold={() => handleMarkAsSold(property._id)}
              showMarkAsSold={tab === 'active'}
              onMarkAsActive={() => handleMarkAsActive(property._id)}
              showMarkAsActive={tab === 'sold'}
              onDelete={() => handleOpenDeleteDialog(property)}
              deleteLoading={deleteMutation.isPending && propertyBeingDeleted === property._id}
            />
          </Grid>
        ))}
      </Grid>
      {/* Pagination Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, minHeight: 40 }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setPage(Math.max(1, page - 1))}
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
          onClick={() => setPage(Math.min(meta.pages, page + 1))}
          disabled={page === meta.pages}
          sx={{ ml: 2, minHeight: 32, px: 2, py: 0.5, fontSize: 14 }}
        >
          Next
        </Button>
      </Box>
      </>
      )}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        aria-labelledby="delete-property-dialog-title"
      >
        <DialogTitle id="delete-property-dialog-title">Delete Property</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{' '}
            <Typography component="span" fontWeight={600}>
              {deleteDialog.title || 'this property'}
            </Typography>
            ? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleteMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            sx={{ textTransform: 'none' }}
          >
            {deleteMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyProperties; 