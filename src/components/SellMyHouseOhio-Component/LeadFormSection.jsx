import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Button,
  Stepper,
  Step,
  StepLabel,
  Container,
  Checkbox,
  FormControlLabel,
  FormGroup,
} from '@mui/material';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import ApiService from '../../api/api_service';
import toast from 'react-hot-toast';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const INK = '#161616';
const MUTED = '#7C786E';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine =
  'linear-gradient(90deg, #6B4F1B 0%, #EFD58A 25%, #8C6920 50%, #F2DC92 75%, #6B4F1B 100%)';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const labelSx = { mb: 1, fontWeight: 600, color: INK, fontSize: '0.85rem' };
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    backgroundColor: '#fff',
    '& fieldset': { borderColor: 'rgba(99,102,241,0.3)' },
    '&:hover fieldset': { borderColor: 'rgba(99,102,241,0.55)' },
    '&.Mui-focused fieldset': {
      borderColor: '#10B981',
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(16,185,129,0.15)',
    },
  },
};

const LeadFormSection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    propertyType: 'Single Family Home',
    propertyAddress: '',
    propertySize: '',
    fullName: '',
    email: '',
    phone: '',
    propertyCondition: '',
    currentOccupancy: '',
    knownIssues: {
      foundation: false,
      plumbing: false,
      mold: false,
      roof: false,
      electrical: false,
      structural: false,
    },
    additionalDetails: '',
    askingPrice: '',
    desiredTimeframe: '',
  });

  const steps = ['1', '2', '3', '4'];

  const handleNext = () => setActiveStep((p) => p + 1);
  const handleBack = () => setActiveStep((p) => p - 1);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleKnownIssuesChange = (issue, checked) => {
    setFormData((prev) => ({
      ...prev,
      knownIssues: { ...prev.knownIssues, [issue]: checked },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      fullName,
      email,
      phone,
      propertyType,
      propertyAddress,
      propertySize,
      propertyCondition,
      currentOccupancy,
      knownIssues,
      additionalDetails,
      askingPrice,
      desiredTimeframe,
    } = formData;

    const selectedIssues =
      Object.entries(knownIssues)
        .filter(([_, value]) => value)
        .map(([key]) => key)
        .join(', ') || 'None';

    const [firstName, ...rest] = fullName.trim().split(' ');
    const lastName = rest.join(' ');

    const payload = {
      firstName: firstName || '',
      lastName: lastName || '',
      fullName: fullName.trim(),
      email,
      phone,
      propertyType,
      propertyAddress,
      propertySize,
      propertyCondition,
      currentOccupancy,
      knownIssues: selectedIssues,
      additionalDetails,
      askingPrice,
      desiredTimeframe,
    };

    try {
      await ApiService.sellerLead(payload);
      toast.success('✅ Lead submitted successfully!');
      setFormData({
        propertyType: 'Single Family Home',
        propertyAddress: '',
        propertySize: '',
        fullName: '',
        email: '',
        phone: '',
        propertyCondition: '',
        currentOccupancy: '',
        knownIssues: {
          foundation: false,
          plumbing: false,
          mold: false,
          roof: false,
          electrical: false,
          structural: false,
        },
        additionalDetails: '',
        askingPrice: '',
        desiredTimeframe: '',
      });
      setActiveStep(0);
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('❌ Something went wrong. Please try again.');
    }
  };

  const [autocomplete, setAutocomplete] = useState(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || '';
      handleInputChange('propertyAddress', address);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={labelSx}>Property Type*</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.propertyType}
                  onChange={(e) => handleInputChange('propertyType', e.target.value)}
                  sx={fieldSx}
                >
                  <MenuItem value="Single Family Home">Single Family Home</MenuItem>
                  <MenuItem value="Condo">Condo</MenuItem>
                  <MenuItem value="Townhouse">Townhouse</MenuItem>
                  <MenuItem value="Multi-Family">Multi-Family</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={labelSx}>Property Address*</Typography>
              {isLoaded ? (
                <Autocomplete onLoad={(ac) => setAutocomplete(ac)} onPlaceChanged={onPlaceChanged}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Start typing your address..."
                    value={formData.propertyAddress}
                    onChange={(e) => handleInputChange('propertyAddress', e.target.value)}
                    sx={fieldSx}
                  />
                </Autocomplete>
              ) : (
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Start typing your address..."
                  value={formData.propertyAddress}
                  onChange={(e) => handleInputChange('propertyAddress', e.target.value)}
                  sx={fieldSx}
                />
              )}
            </Box>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={labelSx}>Full Name*</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Your full name"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                sx={fieldSx}
              />
            </Box>
            <Box>
              <Typography sx={labelSx}>Email Address*</Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                sx={fieldSx}
              />
            </Box>
            <Box>
              <Typography sx={labelSx}>Phone Number*</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="(555) 555-5555"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                sx={fieldSx}
              />
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={labelSx}>Property Condition*</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.propertyCondition}
                  onChange={(e) => handleInputChange('propertyCondition', e.target.value)}
                  displayEmpty
                  sx={fieldSx}
                >
                  <MenuItem value="" disabled>Select condition</MenuItem>
                  <MenuItem value="Excellent">Excellent</MenuItem>
                  <MenuItem value="Good">Good</MenuItem>
                  <MenuItem value="Fair">Fair</MenuItem>
                  <MenuItem value="Poor">Poor</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={labelSx}>Current Occupancy</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.currentOccupancy}
                  onChange={(e) => handleInputChange('currentOccupancy', e.target.value)}
                  displayEmpty
                  sx={fieldSx}
                >
                  <MenuItem value="" disabled>Select occupancy status</MenuItem>
                  <MenuItem value="Owner Occupied">Owner Occupied</MenuItem>
                  <MenuItem value="Tenant Occupied">Tenant Occupied</MenuItem>
                  <MenuItem value="Vacant">Vacant</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={{ ...labelSx, mb: 1.5 }}>Known Issues</Typography>
              <FormGroup>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.5 }}>
                  {['foundation', 'roof', 'plumbing', 'electrical', 'mold', 'structural'].map((issue) => (
                    <FormControlLabel
                      key={issue}
                      control={
                        <Checkbox
                          checked={formData.knownIssues[issue]}
                          onChange={(e) => handleKnownIssuesChange(issue, e.target.checked)}
                          size="small"
                          sx={{ color: 'rgba(99,102,241,0.5)', '&.Mui-checked': { color: '#6366F1' } }}
                        />
                      }
                      label={issue.charAt(0).toUpperCase() + issue.slice(1)}
                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px', color: '#3A3A3A' } }}
                    />
                  ))}
                </Box>
              </FormGroup>
            </Box>

            <Box>
              <Typography sx={labelSx}>Additional Details</Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Please share any other important details about your property..."
                value={formData.additionalDetails}
                onChange={(e) => handleInputChange('additionalDetails', e.target.value)}
                sx={fieldSx}
              />
            </Box>
          </Box>
        );

      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography sx={labelSx}>Asking Price*</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Enter your asking price"
                value={formData.askingPrice}
                onChange={(e) => handleInputChange('askingPrice', e.target.value)}
                sx={fieldSx}
              />
            </Box>
            <Box>
              <Typography sx={labelSx}>Desired Timeframe*</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.desiredTimeframe}
                  onChange={(e) => handleInputChange('desiredTimeframe', e.target.value)}
                  displayEmpty
                  sx={fieldSx}
                >
                  <MenuItem value="" disabled>Select timeframe</MenuItem>
                  <MenuItem value="ASAP">ASAP</MenuItem>
                  <MenuItem value="Within 30 days">Within 30 days</MenuItem>
                  <MenuItem value="Within 60 days">Within 60 days</MenuItem>
                  <MenuItem value="Within 90 days">Within 90 days</MenuItem>
                  <MenuItem value="No rush">No rush</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        py: { xs: 7, md: 11 },
        backgroundColor: '#070A14',
        backgroundImage: `
          radial-gradient(700px 460px at 8% 8%, rgba(99,102,241,0.22) 0%, transparent 60%),
          radial-gradient(700px 460px at 92% 16%, rgba(16,185,129,0.20) 0%, transparent 60%),
          radial-gradient(720px 520px at 82% 96%, rgba(244,63,94,0.18) 0%, transparent 60%),
          radial-gradient(640px 460px at 18% 96%, rgba(245,158,11,0.16) 0%, transparent 60%)
        `,
        overflow: 'hidden',
      }}
    >
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              mb: 1.25,
              background: 'linear-gradient(135deg, #34D399, #22D3EE, #818CF8, #FB7185)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Free • No Obligation • 24-Hour Response
          </Typography>
          <Typography
            component="h2"
            sx={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '2.6rem' },
              background: 'linear-gradient(135deg, #EFD58A 0%, #FBBF24 40%, #FB7185 75%, #818CF8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              mb: 1,
            }}
          >
            Get Your Cash Offer
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>
            Complete the form below and we'll get back to you within 24 hours.
          </Typography>
        </Box>

        <Box
          sx={{
            position: 'relative',
            backgroundColor: '#fff',
            borderRadius: '20px',
            p: { xs: 3, sm: 4 },
            border: '1px solid rgba(255,255,255,0.5)',
            boxShadow: '0 30px 70px -20px rgba(0,0,0,0.6), 0 0 60px rgba(99,102,241,0.18)',
            overflow: 'hidden',
            // Colourful gradient accent strip across the top of the card.
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 5,
              background: 'linear-gradient(90deg, #10B981, #06B6D4, #6366F1, #F43F5E, #F59E0B)',
            },
          }}
        >
          <Box mb={3}>
            <Stepper activeStep={activeStep} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel
                    StepIconProps={{
                      sx: {
                        color: 'rgba(99,102,241,0.25)',
                        '&.Mui-active': { color: '#6366F1' },
                        '&.Mui-completed': { color: '#10B981' },
                      },
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          <Box mb={3}>{renderStepContent(activeStep)}</Box>

          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
              sx={{ textTransform: 'none', color: MUTED, fontWeight: 600, visibility: activeStep === 0 ? 'hidden' : 'visible' }}
            >
              Back
            </Button>

            <Button
              onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
              sx={{
                textTransform: 'none',
                px: 4,
                py: 1.2,
                borderRadius: '999px',
                fontWeight: 700,
                color: '#fff',
                background: activeStep === steps.length - 1
                  ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #6366F1 0%, #4338CA 100%)',
                boxShadow: activeStep === steps.length - 1
                  ? '0 12px 26px -8px rgba(16,185,129,0.55)'
                  : '0 12px 26px -8px rgba(99,102,241,0.55)',
                '&:hover': { transform: 'translateY(-1px)', filter: 'brightness(1.05)' },
              }}
            >
              {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default LeadFormSection;
