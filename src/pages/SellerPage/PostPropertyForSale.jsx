import React, { useState, useRef } from 'react';
import { Box, Typography, Button, CircularProgress, Checkbox, FormControlLabel } from '@mui/material';
import { Users, Check, ChevronLeft, ChevronRight, Send, Home as HomeIcon, DollarSign, BedDouble, Sparkles, Image as ImageIcon, ClipboardCheck } from 'lucide-react';
import BasicInfoSection from '../../components/Post-Ad-Component/BasicInfoSection';
import PricingSection from '../../components/Post-Ad-Component/PricingSection';
import PropertyDetailsSection from '../../components/Post-Ad-Component/PropertyDetailsSection';
import FeaturesConditionSection from '../../components/Post-Ad-Component/FeaturesConditionSection';
import PhotosSection from '../../components/Post-Ad-Component/PhotosSection';
import ContactInfoSection from '../../components/Post-Ad-Component/ContactInfoSection';
import { SellerTypeSection, MarketingAuthorization, STATEMENT_VERSION } from '../../components/Post-Ad-Component/AuthorizationSection';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { refreshListingQueries } from '../../utils/queryRefresh';
import base_client from '../../api/base_client';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import ApiService from '../../api/api_service';
import { isValidPhone, isValidEmail } from '../../utils/contactValidation';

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
  arv: '',
  rehab: '',
  rent: '',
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
  // Distribution — opt-in to also blast the deal to the user's private
  // buyer list ("My Buyers") in addition to platform Buy Box matching.
  sendToMyBuyers: false,
  // Legal: asked for every new listing, never pre-selected.
  sellerAuthorizationType: '',
  authorizationConfirmed: false,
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

const postProperty = async ({ form, editId, canSendToMyBuyers }) => {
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
    arv: form.arv ? Number(form.arv) : undefined,
    rehab: form.rehab ? Number(form.rehab) : undefined,
    rent: form.rent ? Number(form.rent) : undefined,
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
    // Attach the "also send to my private buyers" flag — only relevant
    // on initial post, not edits. Backend strips it before saving.
    if (form.sendToMyBuyers && canSendToMyBuyers) {
      cleanedPayload.sendToMyBuyers = true;
    }
    cleanedPayload.sellerAuthorizationType = form.sellerAuthorizationType;
    cleanedPayload.authorizationConfirmed = form.authorizationConfirmed;
    cleanedPayload.authorizationStatementVersion = STATEMENT_VERSION;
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
  const isEditMode = Boolean(new URLSearchParams(location.search).get('edit'));

  // Pull the current user's private-buyer count so we can show
  // "Also send to my private buyers (N)" with a real number. The
  // checkbox is only meaningful when N > 0.
  const { data: buyerCountData } = useQuery({
    queryKey: ['buyer-count'],
    queryFn: () => ApiService.getBuyerCount(),
    enabled: !isEditMode,
    staleTime: 5 * 60 * 1000,
  });
  const buyerCount = buyerCountData?.data?.count || 0;

  // Plan limits: the listing total, and whether private buyer lists are included.
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
  });
  const plan = subData?.data?.current;
  const canSendToMyBuyers = !!plan?.access?.privateBuyers;
  const limitReached = !isEditMode && plan?.canAddListing === false;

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
            arv: p.arv || '',
            rehab: p.rehab || '',
            rent: p.rent || '',
            // propertyType comes back populated as { _id, name }; the Select
            // needs the raw id string to match a MenuItem.
            homeType: p.propertyType?._id || p.propertyType || '',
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

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: postProperty,
    onSuccess: (response) => {
      // New/edited listing: refresh the seller gate, lists and public feeds.
      refreshListingQueries(queryClient);
      const params = new URLSearchParams(location.search);
      const editId = params.get('edit');
      if (editId) {
        toast.success('Post updated successfully!');
      } else {
        toast.success('Property posted successfully!');
      }
      // The server says when the listing was saved but private buyers were not emailed.
      if (response?.message?.includes('not emailed')) toast.error(response.message);
      setForm(initialFormState);
      isSubmitting.current = false;
      // Navigate to property detail page
      const propertyId = editId || response.data;
      if (propertyId) {
        navigate(`/property/${propertyId}`);
      }
    },
    onError: (error) => {
      // 402 = the plan's listing limit is reached. Push the user to the upgrade
      // page with a helpful toast instead of a generic failure message. Other
      // errors (429: another listing is still being saved) show the server's text.
      if (error?.status === 402 || error?.statusCode === 402) {
        toast.error(error?.message || 'You have reached your plan’s listing limit. Upgrade to add another property.');
        setTimeout(() => navigate('/user/subscription'), 1200);
      } else {
        toast.error(error?.message || 'Failed to post property');
      }
      isSubmitting.current = false;
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting.current || mutation.isPending) return;
    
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

    // Contact info — final defensive gate so a malformed phone/email
    // can't slip through even if a user bypasses the step's validate().
    if (!isValidPhone(form.phone)) {
      toast.error('Please enter a valid phone number (at least 7 digits)');
      return;
    }
    if (!isValidEmail(form.email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!isEditMode && !form.sellerAuthorizationType) {
      toast.error('Please select your relationship to the property');
      return;
    }
    if (!isEditMode && !form.authorizationConfirmed) {
      toast.error('Please confirm the Property Marketing Authorization');
      return;
    }

    isSubmitting.current = true;
    
    // Check if we're editing an existing property
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    
    mutation.mutate({ form, editId, canSendToMyBuyers });
  };

  // ----- Step-based wizard config -----
  // Each step renders one (or two adjacent) sub-section(s) and gates the
  // "Next" button on its own required-field validator. Single source of
  // truth — adding/reordering steps is a one-line change.
  const STEPS = [
    {
      key: 'basics',
      label: 'Basics',
      hint: 'Title, description, and location',
      icon: HomeIcon,
      validate: () => {
        if (!form.title?.trim()) return 'Please enter a property title';
        if (!form.description?.trim()) return 'Please enter a property description';
        if (!isValidCoordinates(form.coordinates))
          return 'Please select a valid address from the suggestions';
        return null;
      },
      render: () => (
        <BasicInfoSection
          form={form}
          onChange={handleChange}
          onAddressFromGoogle={handleAddressFromGoogle}
        />
      ),
    },
    {
      key: 'pricing',
      label: 'Pricing',
      hint: 'Asking price and investor metrics',
      icon: DollarSign,
      validate: () => {
        if (!form.listingPrice || Number(form.listingPrice) <= 0)
          return 'Please enter a valid asking price';
        // Occupied deals use Gross Income (annual) to compute the
        // Estimated Profit / Cap Rate — so it's the required rental
        // input. Monthly rent isn't asked on the pricing step anymore.
        if (
          form.status === 'Tenant Occupied' &&
          (!form.grossIncome || Number(form.grossIncome) <= 0)
        ) {
          return 'Occupied rental — please enter the annual Gross Income (monthly rent × 12)';
        }
        return null;
      },
      render: () => <PricingSection form={form} onChange={handleChange} />,
    },
    {
      key: 'details',
      label: 'Details',
      hint: 'Beds, baths, area, year, type',
      icon: BedDouble,
      validate: () => {
        if (!form.bedrooms && form.bedrooms !== 0)
          return 'Please enter the number of bedrooms';
        if (!form.bathrooms && form.bathrooms !== 0)
          return 'Please enter the number of bathrooms';
        if (!form.squareFeet) return 'Please enter the area in sqft';
        if (!form.yearBuilt) return 'Please enter the year built';
        if (!form.homeType) return 'Please choose a property type';
        return null;
      },
      render: () => <PropertyDetailsSection form={form} onChange={handleChange} />,
    },
    {
      key: 'features',
      label: 'Features',
      hint: 'Condition, roof, parking, status',
      icon: Sparkles,
      validate: () => null,
      render: () => (
        <FeaturesConditionSection form={form} onArrayChange={handleArrayChange} />
      ),
    },
    {
      key: 'photos',
      label: 'Photos',
      hint: 'Upload + choose your hero image',
      icon: ImageIcon,
      validate: () => {
        if (!form.photos || form.photos.length === 0)
          return 'Please upload at least one photo';
        return null;
      },
      render: () => (
        <PhotosSection
          form={form}
          onPhotosChange={handlePhotosChange}
          onMainPhotoChange={handleMainPhotoChange}
        />
      ),
    },
    {
      key: 'review',
      label: 'Review & Post',
      hint: 'Contact info and distribution',
      icon: ClipboardCheck,
      validate: () => {
        if (!isValidPhone(form.phone))
          return 'Please enter a valid phone number (at least 7 digits)';
        if (!isValidEmail(form.email))
          return 'Please enter a valid email address';
        if (!isEditMode && !form.sellerAuthorizationType)
          return 'Please select your relationship to the property';
        return null;
      },
      render: () => (
        <Box>
          <ContactInfoSection form={form} onChange={handleChange} />
          {!isEditMode && (
            <SellerTypeSection
              value={form.sellerAuthorizationType}
              onChange={(value) => handleChange('sellerAuthorizationType', value)}
            />
          )}
          {!isEditMode && buyerCount > 0 && plan && !canSendToMyBuyers && (
            <Box sx={{ mt: 3, p: 2, borderRadius: '10px', bgcolor: 'rgba(182, 138, 55, 0.06)', border: '1px solid rgba(182, 138, 55, 0.28)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, justifyContent: 'space-between' }}>
              <Box sx={{ fontSize: '0.86rem', color: '#161616', flex: '1 1 220px' }}>
                Sending a deal to your private buyer list is included in the VIP plan.
              </Box>
              <Button onClick={() => window.open('/user/subscription', '_blank', 'noopener')} sx={{ textTransform: 'none', fontWeight: 700, color: '#7B5A1F', border: '1px solid rgba(182, 138, 55, 0.5)', borderRadius: '8px', px: 2 }}>
                See VIP plan
              </Button>
            </Box>
          )}
          {!isEditMode && buyerCount > 0 && canSendToMyBuyers && (
            <Box
              sx={{
                mt: 3,
                p: 2,
                borderRadius: '10px',
                bgcolor: 'rgba(182, 138, 55, 0.06)',
                border: '1px solid rgba(182, 138, 55, 0.28)',
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!form.sendToMyBuyers}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sendToMyBuyers: e.target.checked }))
                    }
                    sx={{
                      color: '#7B5A1F',
                      '&.Mui-checked': { color: '#B68A37' },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Users size={15} strokeWidth={2.2} color="#7B5A1F" />
                    <Box>
                      <Box sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#161616' }}>
                        Also send this deal to my private buyers ({buyerCount})
                      </Box>
                      <Box sx={{ fontSize: '0.78rem', color: '#3A3A3A', mt: 0.25 }}>
                        Sends the listing to your "My Buyers" list in addition to platform Buy Box matching.
                      </Box>
                    </Box>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', m: 0 }}
              />
            </Box>
          )}
          {/* Stays last in the card so it sits right above the Post Property button. */}
          {!isEditMode && (
            <MarketingAuthorization
              checked={form.authorizationConfirmed}
              onChange={(value) => handleChange('authorizationConfirmed', value)}
            />
          )}
        </Box>
      ),
    },
  ];

  const [step, setStep] = useState(0);
  const totalSteps = STEPS.length;
  const isLastStep = step === totalSteps - 1;
  const stepDef = STEPS[step];

  // Tokens — kept local to this page so the wizard chrome doesn't drift
  // from the rest of the seller dashboard's black/gold treatment.
  const GOLD = '#B68A37';
  const GOLD_DEEP = '#7B5A1F';
  const GOLD_HIGHLIGHT = '#EFD58A';
  const INK_HEADING = '#161616';
  const INK_BODY = '#3A3A3A';
  const INK_MUTED = '#7C786E';
  const PAGE_BG = '#F7F3E9';
  const goldButtonShine =
    'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';

  const goNext = () => {
    const err = stepDef.validate();
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  };
  const goBack = () => setStep((s) => Math.max(s - 1, 0));
  const jumpTo = (idx) => {
    // Allow jumping back to any earlier step freely. To jump forward,
    // the in-between steps must validate.
    if (idx <= step) return setStep(idx);
    for (let i = step; i < idx; i++) {
      const err = STEPS[i].validate();
      if (err) {
        toast.error(err);
        setStep(i);
        return;
      }
    }
    setStep(idx);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 1100, mx: 'auto' }}>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
          <CircularProgress sx={{ color: GOLD }} />
        </Box>
      ) : (
        <Box
          sx={{
            bgcolor: PAGE_BG,
            border: '1px solid rgba(182, 138, 55, 0.22)',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow:
              '0 8px 24px -10px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
          }}
        >
          {/* Hero header */}
          <Box sx={{ px: { xs: 2.5, md: 4 }, pt: { xs: 3, md: 3.5 }, pb: { xs: 2.5, md: 3 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  bgcolor: 'rgba(182, 138, 55, 0.12)',
                  border: '1px solid rgba(182, 138, 55, 0.3)',
                  color: GOLD_DEEP,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Send size={14} strokeWidth={2.4} />
              </Box>
              <Typography
                sx={{
                  fontSize: { xs: '0.74rem', md: '0.82rem' },
                  fontWeight: 700,
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                  color: GOLD,
                }}
              >
                {isEditMode ? 'Edit Listing' : 'Post a New Deal'}
              </Typography>
            </Box>
            <Typography
              component="h1"
              sx={{
                fontFamily: '"Sora", sans-serif',
                fontWeight: 800,
                fontSize: { xs: '2rem', sm: '2.4rem', md: '2.6rem' },
                lineHeight: 1.05,
                color: INK_HEADING,
                mb: 1,
                letterSpacing: '-0.02em',
              }}
            >
              {isEditMode ? 'Update Your Property' : 'List Your Off-Market Deal'}
            </Typography>
            <Typography
              sx={{
                color: INK_HEADING,
                fontSize: { xs: '0.95rem', md: '1rem' },
                fontWeight: 500,
                lineHeight: 1.6,
                maxWidth: 720,
              }}
            >
              {isEditMode
                ? 'Update your listing details. Changes go live immediately.'
                : plan?.access?.automaticAlerts === false
                  ? 'Six quick steps. Your deal is listed in the marketplace, where buyers can find it, inquire and make offers.'
                  : 'Six quick steps. Your deal goes straight to a network of vetted investors with matching Buy Boxes.'}
            </Typography>
          </Box>

          {limitReached && (
            <Box role="alert" sx={{ mx: { xs: 2.5, md: 4 }, mb: 3, p: 2, borderRadius: '10px', bgcolor: '#FFF7E6', border: `1px solid ${GOLD}`, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ flex: '1 1 240px' }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: INK_HEADING }}>You have reached your listing limit</Typography>
                <Typography sx={{ fontSize: '0.84rem', color: INK_BODY }}>
                  {plan.listingsUsed} of {plan.listingLimit} listings used on the {plan.name} plan. Sold and under-contract listings count. Upgrade to post another property.
                </Typography>
              </Box>
              <Button onClick={() => navigate('/user/subscription')} sx={{ textTransform: 'none', fontWeight: 800, color: '#1B1408', background: goldButtonShine, borderRadius: '8px', px: 2.5, '&:hover': { background: goldButtonShine } }}>
                View plans
              </Button>
            </Box>
          )}

          {/* Step progress strip */}
          <Box
            sx={{
              mx: { xs: 2.5, md: 4 },
              mb: 3,
              p: 1.25,
              borderRadius: '12px',
              bgcolor: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid rgba(182, 138, 55, 0.2)',
              display: 'flex',
              alignItems: 'center',
              overflowX: 'auto',
              gap: { xs: 0.5, md: 0 },
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {STEPS.map((s, idx) => {
              const isActive = idx === step;
              const isDone = idx < step;
              const Icon = s.icon;
              return (
                <React.Fragment key={s.key}>
                  <Box
                    onClick={() => jumpTo(idx)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: { xs: 1, md: 1.5 },
                      py: 0.85,
                      borderRadius: '10px',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                      bgcolor: isActive ? 'rgba(182, 138, 55, 0.12)' : 'transparent',
                      '&:hover': {
                        bgcolor: 'rgba(182, 138, 55, 0.08)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        background: isActive
                          ? goldButtonShine
                          : isDone
                          ? 'linear-gradient(135deg, #1B5E20 0%, #0A3E1C 100%)'
                          : '#fff',
                        color: isActive ? '#1B1408' : isDone ? '#fff' : INK_MUTED,
                        border: isActive
                          ? '1px solid rgba(255, 235, 165, 0.55)'
                          : isDone
                          ? 'none'
                          : '1px solid rgba(182, 138, 55, 0.3)',
                        boxShadow: isActive
                          ? '0 4px 10px -3px rgba(143, 100, 30, 0.45)'
                          : 'none',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                      }}
                    >
                      {isDone ? (
                        <Check size={14} strokeWidth={3} />
                      ) : (
                        <Icon size={14} strokeWidth={2.2} />
                      )}
                    </Box>
                    <Box
                      sx={{
                        display: { xs: isActive ? 'block' : 'none', md: 'block' },
                        minWidth: 0,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: INK_MUTED,
                          lineHeight: 1,
                        }}
                      >
                        Step {idx + 1}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          color: isActive ? GOLD_DEEP : INK_HEADING,
                          lineHeight: 1.2,
                          mt: 0.25,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {s.label}
                      </Typography>
                    </Box>
                  </Box>
                  {idx < STEPS.length - 1 && (
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: { xs: 12, md: 18 },
                        height: 2,
                        bgcolor: idx < step
                          ? 'rgba(27, 94, 32, 0.5)'
                          : 'rgba(182, 138, 55, 0.2)',
                        borderRadius: 2,
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </Box>

          {/* Active step body */}
          <form onSubmit={(e) => e.preventDefault()}>
            <Box
              sx={{
                mx: { xs: 2.5, md: 4 },
                mb: 3,
                p: { xs: 2.5, md: 3.5 },
                bgcolor: '#fff',
                border: '1px solid rgba(182, 138, 55, 0.22)',
                borderRadius: '12px',
                boxShadow: '0 4px 12px -6px rgba(123, 90, 31, 0.14)',
                // Client request: form text was too light — make it a little bigger and bold.
                '& .MuiInputLabel-root': { fontSize: '0.95rem !important', fontWeight: '600 !important', color: '#3A3A3A' },
                '& .MuiInputBase-input, & .MuiSelect-select': { fontSize: '0.98rem !important', fontWeight: '600 !important', color: '#161616' },
                '& .MuiFormHelperText-root': { fontSize: '0.82rem', fontWeight: 600, color: '#3A3A3A' },
                '& .MuiFormControlLabel-label, & .MuiTypography-body2': { fontSize: '0.92rem', fontWeight: 600 },
              }}
            >
              <Box sx={{ mb: 2.5, pb: 2, borderBottom: '1px solid rgba(182, 138, 55, 0.15)' }}>
                <Typography
                  sx={{
                    fontFamily: '"Sora", sans-serif',
                    fontWeight: 700,
                    fontSize: { xs: '1.2rem', md: '1.35rem' },
                    color: INK_HEADING,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {stepDef.label}
                </Typography>
                <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED, mt: 0.5 }}>
                  {stepDef.hint}
                </Typography>
              </Box>
              {stepDef.render()}
            </Box>

            {/* Navigation footer */}
            <Box
              sx={{
                mx: { xs: 2.5, md: 4 },
                mb: { xs: 3, md: 4 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Button
                onClick={goBack}
                disabled={step === 0}
                startIcon={<ChevronLeft size={16} strokeWidth={2.4} />}
                sx={{
                  px: 2.5,
                  py: 1.1,
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: GOLD_DEEP,
                  bgcolor: '#fff',
                  border: '1px solid rgba(182, 138, 55, 0.4)',
                  borderRadius: '10px',
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: 'rgba(182, 138, 55, 0.08)',
                    borderColor: GOLD,
                  },
                  '&.Mui-disabled': { opacity: 0.5 },
                }}
              >
                Back
              </Button>

              <Box sx={{ flex: 1, textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, fontWeight: 600 }}>
                  Step {step + 1} of {totalSteps}
                </Typography>
              </Box>

              {isLastStep ? (
                <Button
                  onClick={handleSubmit}
                  disabled={mutation.isPending || isSubmitting.current || (!isEditMode && !form.authorizationConfirmed) || limitReached}
                  startIcon={
                    mutation.isPending
                      ? <CircularProgress size={16} color="inherit" />
                      : <Send size={16} strokeWidth={2.4} />
                  }
                  sx={{
                    px: 3.5,
                    py: 1.2,
                    fontSize: '0.92rem',
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                    color: '#1B1408',
                    background: goldButtonShine,
                    border: '1px solid rgba(255, 235, 165, 0.55)',
                    borderRadius: '10px',
                    textTransform: 'none',
                    boxShadow: '0 8px 18px -6px rgba(143, 100, 30, 0.45)',
                    '&:hover': {
                      background: goldButtonShine,
                      transform: 'translateY(-1px)',
                      boxShadow: '0 12px 22px -6px rgba(143, 100, 30, 0.55)',
                    },
                    '&.Mui-disabled': { opacity: 0.65, color: '#1B1408' },
                  }}
                >
                  {mutation.isPending
                    ? (isEditMode ? 'Updating…' : 'Posting…')
                    : (isEditMode ? 'Update Property' : 'Post Property')}
                </Button>
              ) : (
                <Button
                  onClick={goNext}
                  endIcon={<ChevronRight size={16} strokeWidth={2.4} />}
                  sx={{
                    px: 3.5,
                    py: 1.2,
                    fontSize: '0.92rem',
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                    color: '#1B1408',
                    background: goldButtonShine,
                    border: '1px solid rgba(255, 235, 165, 0.55)',
                    borderRadius: '10px',
                    textTransform: 'none',
                    boxShadow: '0 8px 18px -6px rgba(143, 100, 30, 0.45)',
                    '&:hover': {
                      background: goldButtonShine,
                      transform: 'translateY(-1px)',
                      boxShadow: '0 12px 22px -6px rgba(143, 100, 30, 0.55)',
                    },
                  }}
                >
                  Next: {STEPS[step + 1].label}
                </Button>
              )}
            </Box>
          </form>
        </Box>
      )}
    </Box>
  );
};

export default PostPropertyForSale;