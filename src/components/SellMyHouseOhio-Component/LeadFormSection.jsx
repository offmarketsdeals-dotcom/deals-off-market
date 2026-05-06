import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Container,
  Grid,
  Checkbox,
  FormControlLabel,
  FormGroup
} from '@mui/material';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import ApiService from '../../api/api_service';
import toast from 'react-hot-toast';

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const LeadFormSection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    // Step 1
    propertyType: 'Single Family Home',
    propertyAddress: '',
    propertySize: '',
    
    // Step 2
    fullName: '',
    email: '',
    phone: '',
    
    // Step 3
    propertyCondition: '',
    currentOccupancy: '',
    knownIssues: {
      foundation: false,
      plumbing: false,
      mold: false,
      roof: false,
      electrical: false,
      structural: false
    },
    additionalDetails: '',
    
    // Step 4
    askingPrice: '',
    desiredTimeframe: ''
  });

  const steps = ['1', '2', '3', '4'];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleKnownIssuesChange = (issue, checked) => {
    setFormData(prev => ({
      ...prev,
      knownIssues: {
        ...prev.knownIssues,
        [issue]: checked
      }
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
      desiredTimeframe
    } = formData;
  
    const selectedIssues = Object.entries(knownIssues)
      .filter(([_, value]) => value)
      .map(([key]) => key)
      .join(', ') || 'None';
  
    const message = `
  Property Type: ${propertyType}
  Property Address: ${propertyAddress}
  Property Size: ${propertySize}
  Property Condition: ${propertyCondition}
  Current Occupancy: ${currentOccupancy}
  Known Issues: ${selectedIssues}
  Additional Details: ${additionalDetails}
  Asking Price: ${askingPrice}
  Desired Timeframe: ${desiredTimeframe}
    `.trim();
  
    const [firstName, ...rest] = fullName.trim().split(' ');
    const lastName = rest.join(' ');
  
    const payload = {
      firstName: firstName || '',
      lastName: lastName || '',
      email,
      phone,
      message
    };
  
    try {
      await ApiService.contactUsForm(payload);
      toast.success('✅ Lead submitted successfully!');
      // Optionally reset the form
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
          structural: false
        },
        additionalDetails: '',
        askingPrice: '',
        desiredTimeframe: ''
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
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Property Type*
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.propertyType}
                  onChange={(e) => handleInputChange('propertyType', e.target.value)}
                  sx={{ 
                    height: '40px',
                    width: '100%',
                    '& .MuiOutlinedInput-input': {
                      padding: '10px 14px'
                    }
                  }}
                >
                  <MenuItem value="Single Family Home">Single Family Home</MenuItem>
                  <MenuItem value="Condo">Condo</MenuItem>
                  <MenuItem value="Townhouse">Townhouse</MenuItem>
                  <MenuItem value="Multi-Family">Multi-Family</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <Box>
  <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
    Property Address*
  </Typography>
  {isLoaded ? (
    <Autocomplete
      onLoad={(ac) => setAutocomplete(ac)}
      onPlaceChanged={onPlaceChanged}
    >
      <TextField
        fullWidth
        size="small"
        value={formData.propertyAddress}
        onChange={(e) => handleInputChange('propertyAddress', e.target.value)}
        sx={{
          width: '100%',
          '& .MuiOutlinedInput-root': {
            height: '40px',
            width: '100%',
          },
          '& .MuiOutlinedInput-input': {
            padding: '10px 14px',
          },
        }}
      />
    </Autocomplete>
  ) : (
    <TextField
      fullWidth
      size="small"
      value={formData.propertyAddress}
      onChange={(e) => handleInputChange('propertyAddress', e.target.value)}
      sx={{
        width: '100%',
        '& .MuiOutlinedInput-root': {
          height: '40px',
          width: '100%',
        },
        '& .MuiOutlinedInput-input': {
          padding: '10px 14px',
        },
      }}
    />
  )}
</Box>

            
            {/* <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Property Size (sq ft)*
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.propertySize}
                onChange={(e) => handleInputChange('propertySize', e.target.value)}
                sx={{ 
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    width: '100%'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '10px 14px'
                  }
                }}
              />
            </Box> */}
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Full Name*
              </Typography>
              <TextField
                fullWidth
                label="Full Name" // or use placeholder="Full Name"

                size="small"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                sx={{ 
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',

                    width: '100%'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '10px 14px'
                  }
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Email Address*
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                sx={{ 
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    width: '100%'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '10px 14px'
                  }
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Phone Number*
              </Typography>
              <TextField
                fullWidth
                size="small"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                sx={{ 
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    width: '100%'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '10px 14px'
                  }
                }}
              />
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3,backgroundColor:"#fff" }}>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Property Condition*
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.propertyCondition}
                  onChange={(e) => handleInputChange('propertyCondition', e.target.value)}
                  displayEmpty
                  sx={{ 
                    height: '40px',
                    width: '100%',
                    '& .MuiOutlinedInput-input': {
                      padding: '10px 14px'
                    }
                  }}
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
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Current Occupancy
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.currentOccupancy}
                  onChange={(e) => handleInputChange('currentOccupancy', e.target.value)}
                  displayEmpty
                  sx={{ 
                    height: '40px',
                    width: '100%',
                    '& .MuiOutlinedInput-input': {
                      padding: '10px 14px'
                    }
                  }}
                >
                  <MenuItem value="" disabled>Select occupancy status</MenuItem>
                  <MenuItem value="Owner Occupied">Owner Occupied</MenuItem>
                  <MenuItem value="Tenant Occupied">Tenant Occupied</MenuItem>
                  <MenuItem value="Vacant">Vacant</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 2, fontWeight: 500, color: '#333' }}>
                Known Issues
              </Typography>
              <FormGroup>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.foundation}
                        onChange={(e) => handleKnownIssuesChange('foundation', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Foundation"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.roof}
                        onChange={(e) => handleKnownIssuesChange('roof', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Roof"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.plumbing}
                        onChange={(e) => handleKnownIssuesChange('plumbing', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Plumbing"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.electrical}
                        onChange={(e) => handleKnownIssuesChange('electrical', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Electrical"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.mold}
                        onChange={(e) => handleKnownIssuesChange('mold', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Mold"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.knownIssues.structural}
                        onChange={(e) => handleKnownIssuesChange('structural', e.target.checked)}
                        size="small"
                      />
                    }
                    label="Structural"
                    sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                  />
                </Box>
              </FormGroup>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Additional Details
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Please share any other important details about your property..."
                value={formData.additionalDetails}
                onChange={(e) => handleInputChange('additionalDetails', e.target.value)}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-input': {
                    fontSize: '14px'
                  },
                  '& .MuiOutlinedInput-root': {
                    width: '100%'
                  }
                }}
              />
            </Box>
          </Box>
        );

      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3,backgroundColor:"#fff" }}>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Asking Price*
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Enter your asking price"
                value={formData.askingPrice}
                onChange={(e) => handleInputChange('askingPrice', e.target.value)}
                sx={{ 
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    width: '100%'
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '10px 14px'
                  }
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: '#333' }}>
                Desired Timeframe*
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={formData.desiredTimeframe}
                  onChange={(e) => handleInputChange('desiredTimeframe', e.target.value)}
                  displayEmpty
                  sx={{ 
                    height: '40px',
                    width: '100%',
                    '& .MuiOutlinedInput-input': {
                      padding: '10px 14px'
                    }
                  }}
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
    <Container maxWidth="xl" sx={{ py: 4,backgroundColor:"#fff",display:"flex",justifyContent:"center",alignContent:"center" }}>
      <Box
      
        sx={{ 
          p: 4, 
        
          backgroundColor: '#fff',
          maxWidth:"500px"
        }}
      >
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 700, 
              mb: 1,
              color: '#333'
            }}
          >
            Get Your Cash Offer
          </Typography>
          <Typography 
            
            sx={{ 
              color: '#666',
              fontSize: '13px'
            }}
          >
            Complete the form below and we'll get back to you within 24 hours
          </Typography>
        </Box>

        <Box mb={4}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel
                  StepIconProps={{
                    sx: {
                      '&.Mui-active': {
                        color: '#2563EB'
                      },
                      '&.Mui-completed': {
                        color: '#2563EB'
                      }
                    }
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Box mb={4}>
          {renderStepContent(activeStep)}
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            onClick={handleBack}
            disabled={activeStep === 0}
            sx={{ 
              textTransform: 'none',
              color: '#666',
              visibility: activeStep === 0 ? 'hidden' : 'visible'
            }}
          >
            Back
          </Button>
          
          <Button
            variant="contained"
            onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
            sx={{
              textTransform: 'none',
              px: 4,
              py: 1,
              borderRadius: 1,
              backgroundColor: '#2563EB',
              '&:hover': {
                backgroundColor: '#2563EB'
              }
            }}
          >
            {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default LeadFormSection;