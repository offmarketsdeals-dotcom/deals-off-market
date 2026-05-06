import React, { useState, useRef } from 'react';
import { Box, Typography, Divider, Button, CircularProgress } from '@mui/material';
import BasicInfoSection from '../../components/Post-Ad-Component/BasicInfoSection';
import PricingSection from '../../components/Post-Ad-Component/PricingSection';
import PropertyDetailsSection from '../../components/Post-Ad-Component/PropertyDetailsSection';
import FeaturesConditionSection from '../../components/Post-Ad-Component/FeaturesConditionSection';
import PhotosSection from '../../components/Post-Ad-Component/PhotosSection';
import ContactInfoSection from '../../components/Post-Ad-Component/ContactInfoSection';
import { useMutation } from '@tanstack/react-query';
import base_client from '../../api/base_client';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import ApiService from '../../api/api_service';

const initialFormState = {
  // Basic Info
  title: '',
  description: '',
  streetAddress: '',
  city: '',
  country: '',
  unit: '',
  state: '',
  zipCode: '',
  coordinates: [74.2603082, 31.4729202], // default static, will be updated from Google Places
  // Pricing
  listingPrice: '',
  grossIncome: '',
  operatingExpenses: '',
  // Property Details
  bedrooms: '',
  bathrooms: '',
  squareFeet: '',
  yearBuilt: '',
  // Features & Condition
  houseCondition: [],
  roofType: [],
  view: [],
  parkingType: [],
  // Property Status
  status: 'Vacant',
  // Photos
  photos: [],
  mainPhotoIndex: 0,
  // Contact Info
  phone: '',
  email: '',
};

const isValidCoordinates = (coords) => {
  return (
    Array.isArray(coords) &&
    coords.length === 2 &&
    typeof coords[0] === 'number' &&
    typeof coords[1] === 'number' &&
    !isNaN(coords[0]) &&
    !isNaN(coords[1]) &&
    !(coords[0] === 74.2603082 && coords[1] === 31.4729202)
  );
};

const postProperty = async ({ form, editId }) => {
  // Helper function to remove empty values
  const removeEmptyValues = (obj) => {
    const cleaned = {};
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      if (value !== null && value !== undefined && value !== '' && value !== 0) {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            cleaned[key] = value;
          }
        } else if (typeof value === 'object') {
          const nestedCleaned = removeEmptyValues(value);
          if (Object.keys(nestedCleaned).length > 0) {
            cleaned[key] = nestedCleaned;
          }
        } else {
          cleaned[key] = value;
        }
      }
    });
    return cleaned;
  };

  console.log('123');

  // Map form state to backend payload
  const payload = {
    title: form.title,
    description: form.description,
    location: {
      coordinates: form.coordinates,
      address: {
        streetAddress: form.streetAddress,
        city: form.city,
        country: form.country,
        state: form.state,
        zipCode: form.zipCode,
      },
    },
    price: Number(form.listingPrice) || 0,
    grossIncome: form.grossIncome ? Number(form.grossIncome) : undefined,
    operatingExpenses: form.operatingExpenses ? Number(form.operatingExpenses) : undefined,
    propertyType: form.homeType,
    bedrooms: Number(form.bedrooms) || 0,
    bathrooms: Number(form.bathrooms) || 0,
    area: Number(form.squareFeet) || 0,
    year: Number(form.yearBuilt) || 0,
    status: form.status || 'Vacant',
    images: form.photos,
    mainPhotoIndex: form.mainPhotoIndex || 0,
    email: form.email,
    phone: form.phone,
  };

  // Add optional fields only if they have values
  if (form.unit) {
    payload.location.address.unit = form.unit;
  }
  if (form.roofType[0]) {
    payload.roofType = form.roofType[0];
  }
  if (form.view[0]) {
    payload.view = form.view[0];
  }
  if (form.parkingType[0]) {
    payload.parkingType = form.parkingType[0];
  }
  if (form.houseCondition[0]) {
    payload.condition = form.houseCondition[0];
  }

  // Remove empty values from payload
  const cleanedPayload = removeEmptyValues(payload);

  if (editId && !form.houseCondition.length) {
    cleanedPayload.condition = null;
  }
  
  // If editId is provided, use the edit endpoint, otherwise use the post endpoint
  if (editId) {
    return ApiService.editProperty(editId, cleanedPayload);
  } else {
    return base_client.post('/property/post', cleanedPayload);
  }
};

const PostPropertyForSale = () => {
  document.title = "Post Property For Sale";
  const [form, setForm] = useState(initialFormState);
  const isSubmitting = useRef(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Check for edit param and fetch property if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    if (editId) {
      setLoading(true);
      ApiService.getPropertyById(editId)
        .then(res => {
          const p = res.data;
          setForm({
            title: p.title || '',
            description: p.description || '',
            streetAddress: p.location?.address?.streetAddress || '',
            city: p.location?.address?.city || '',
            country: p.location?.address?.country || '',
            unit: p.location?.address?.unit || '',
            state: p.location?.address?.state || '',
            zipCode: p.location?.address?.zipCode || '',
            coordinates: p.location?.coordinates || [74.2603082, 31.4729202],
            listingPrice: p.price || '',
            grossIncome: p.grossIncome || '',
            operatingExpenses: p.operatingExpenses || '',
            homeType: p.propertyType || '',
            bedrooms: p.bedrooms || '',
            bathrooms: p.bathrooms || '',
            squareFeet: p.area || '',
            yearBuilt: p.year || '',
            houseCondition: p.condition ? [p.condition] : [],
            roofType: p.roofType || [],
            view: p.view || [],
            parkingType: p.parkingType || [],
            status: p.status || 'Vacant',
            photos: p.images || [],
            mainPhotoIndex: p.mainPhotoIndex || 0,
            phone: p.phone || '',
            email: p.email || '',
          });
        })
        .catch(() => {
          toast.error('Failed to load property for editing');
          navigate('/user/properties');
        })
        .finally(() => setLoading(false));
    }
  }, [location.search, navigate]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // For checkboxes (array fields) and single-select checkbox for status
  const handleArrayChange = (field, value) => {
    if (field === 'status') {
      setForm((prev) => ({
        ...prev,
        status: prev.status === value ? '' : value,
      }));
    } else {
      setForm((prev) => {
        const arr = prev[field] || [];
        if (arr.includes(value)) {
          return { ...prev, [field]: arr.filter((v) => v !== value) };
        } else {
          return { ...prev, [field]: [...arr, value] };
        }
      });
    }
  };

  const handlePhotosChange = (photos) => {
    setForm((prev) => ({ ...prev, photos }));
  };

  const handleMainPhotoChange = (mainPhotoIndex) => {
    setForm((prev) => ({ ...prev, mainPhotoIndex }));
  };

  // Custom handler for Google Places to update address, city, country, state, zipCode, and coordinates
  const handleAddressFromGoogle = ({ streetAddress, city, country, state, zipCode, coordinates }) => {
    setForm((prev) => ({
      ...prev,
      streetAddress,
      city,
      country,
      state,
      zipCode,
      coordinates,
    }));
  };

  const mutation = useMutation({
    mutationFn: postProperty,
    onSuccess: (response) => {
      const params = new URLSearchParams(location.search);
      const editId = params.get('edit');
      if (editId) {
        toast.success('Post updated successfully!');
      } else {
        toast.success('Property posted successfully!');
      }
      setForm(initialFormState);
      isSubmitting.current = false;
      // Navigate to property detail page
      const propertyId = editId || response.data;
      if (propertyId) {
        navigate(`/property/${propertyId}`);
      }
    },
    onError: (error) => {
      toast.error(error?.message || 'Failed to post property');
      isSubmitting.current = false;
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting.current || mutation.isLoading) return;
    
    // Validate required fields
    if (!form.title?.trim()) {
      toast.error('Please enter a property title');
      return;
    }
    
    if (!form.description?.trim()) {
      toast.error('Please enter a property description');
      return;
    }
    
    if (!isValidCoordinates(form.coordinates)) {
      toast.error('Please select a valid address from the suggestions.');
      return;
    }
    
    isSubmitting.current = true;
    
    // Check if we're editing an existing property
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    
    mutation.mutate({ form, editId });
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#fff", borderRadius: 2 }}>
     {loading ? (
       <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
         <CircularProgress />
       </Box>
     ) : (
      <form onSubmit={handleSubmit}>
      <Typography variant="h6" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 1 }}>
        Post Property For Sale
      </Typography>
      <Typography fontSize={12} color="text.secondary" sx={{ mb: 3 }}>
        Our platform ensures privacy, speed, and access to a targeted network of investors and buyers actively seeking exclusive real estate opportunities.
        List your property now and maximize your return—no public listings, no unnecessary exposure.
      </Typography>

      <Divider sx={{ mb: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <BasicInfoSection form={form} onChange={handleChange} onAddressFromGoogle={handleAddressFromGoogle} />

      <Divider sx={{ my: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <PricingSection form={form} onChange={handleChange} />

      <Divider sx={{ my: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <PropertyDetailsSection form={form} onChange={handleChange} />

      <Divider sx={{ my: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <FeaturesConditionSection form={form} onArrayChange={handleArrayChange} />

      <Divider sx={{ my: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <PhotosSection form={form} onPhotosChange={handlePhotosChange} onMainPhotoChange={handleMainPhotoChange} />

      <Divider sx={{ my: 3, borderColor: 'primary.main', borderWidth: '2px 0 0' }} />
        <ContactInfoSection form={form} onChange={handleChange} />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button
            type="submit"
            variant="contained"
            sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: '#b87a00' } }}
            disabled={mutation.isLoading || isSubmitting.current}
            startIcon={mutation.isLoading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {mutation.isLoading 
              ? (new URLSearchParams(location.search).get('edit') ? 'Updating...' : 'Posting...') 
              : (new URLSearchParams(location.search).get('edit') ? 'Update Property' : 'Post Add')
            }
          </Button>
        </Box>
      </form>
     )}
    </Box>
  );
};

export default PostPropertyForSale; 