import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField, Button, Avatar, IconButton, Grid, CircularProgress, InputAdornment, Paper, Divider } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useApp } from '../../context/AppContext';
import ApiService from '../../api/api_service';
import { uploadImage } from '../../utils/upload';
import { toast } from 'react-hot-toast';
import { Home, Users, Heart, Clock, MapPin, Mail, Phone, Calendar } from 'lucide-react';

const MyProfile = () => {
  document.title = "My Profile";
  const { user, dispatch } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [imgUrl, setImgUrl] = useState(user?.imgUrl || user?.avatar || '');
  const [imgFile, setImgFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [facebookLink, setFacebookLink] = useState(user?.facebook || '');
  const [instagramLink, setInstagramLink] = useState(user?.instagram || '');
  const [aboutMe, setAboutMe] = useState(user?.aboutMe || '');
  const [listingsCount, setListingsCount] = useState(0);
  const [buyerLeadsCount, setBuyerLeadsCount] = useState(0);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [avgResponse, setAvgResponse] = useState(user?.avgResponse || 'N/A');
  const [statsLoading, setStatsLoading] = useState(true);

  // Update profile fields when user data changes
  useEffect(() => {
    setFacebookLink(user?.facebook || '');
    setInstagramLink(user?.instagram || '');
    setAboutMe(user?.aboutMe || '');
    setAvgResponse(user?.avgResponse || 'N/A');
    setImgUrl(user?.imgUrl || user?.avatar || '');
  }, [user]);

  useEffect(() => {
    const loadOverview = async () => {
      setStatsLoading(true);
      try {
        const [statsRes, watchlistRes, buyerCountRes] = await Promise.all([
          ApiService.getPropertyStats(),
          ApiService.getMyWatchlist(),
          ApiService.getBuyerCount(),
        ]);
        setListingsCount(statsRes?.data?.totalProperties ?? 0);
        const watchlistData = watchlistRes?.data;
        setWatchlistCount(Array.isArray(watchlistData) ? watchlistData.length : 0);
        setBuyerLeadsCount(buyerCountRes?.data?.count ?? 0);
      } catch (err) {
        console.error('Failed to load profile overview', err);
      } finally {
        setStatsLoading(false);
      }
    };
    loadOverview();
  }, []);

  // Handle image file select
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImgFile(file);
      // Show preview immediately
      const preview = URL.createObjectURL(file);
      setImgUrl(preview);
    }
  };

  // Save profile info
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      let uploadedImgUrl = imgUrl;
      // Only upload if imgFile is selected (new image picked)
      if (imgFile) {
        uploadedImgUrl = await uploadImage(imgFile);
        if (!uploadedImgUrl) throw new Error('Image upload failed');
      }
      const payload = {
        name,
        phone,
        aboutMe,
        imgUrl: uploadedImgUrl,
        facebook: facebookLink,
        instagram: instagramLink,
      };
      const res = await ApiService.updateProfile(payload);
      toast.success('Profile updated!');
      // Update context user with fresh data
      if (res?.data) {
        dispatch({ type: 'SET_USER', payload: res.data });
      }
      setImgFile(null);
    } catch (err) {
      console.error('Save profile error:', err);
      toast.error(err?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  // Save password
  const handleSavePassword = async () => {
    setPwSaving(true);
    try {
      if (!oldPassword || !newPassword) {
        toast.error('Please fill both password fields');
        setPwSaving(false);
        return;
      }
      await ApiService.updatePassword({ currentPassword: oldPassword, newPassword });
      toast.success('Password updated!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err?.message || 'Failed to update password');
    } finally {
      setPwSaving(false);
    }
  };

  const overviewItems = [
    { label: 'Listings', value: listingsCount, icon: Home, color: '#F59E0B' },
    { label: 'Buyer Leads', value: buyerLeadsCount, icon: Users, color: '#8B5CF6' },
    { label: 'Watchlist', value: watchlistCount, icon: Heart, color: '#EF4444' },
    { label: 'Avg. Response', value: typeof avgResponse === 'number' ? `${avgResponse} min` : avgResponse || 'N/A', icon: Clock, color: '#06B6D4' },
  ];

  const memberSinceDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : 'N/A';

  return (
    <Box sx={{ p: 3, backgroundColor: '#F9F7F4', minHeight: '100vh' }}>

      {/* Profile Header Section - Premium Design */}
      <Paper sx={{ mb: 4, backgroundColor: '#fff', borderRadius: 3, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
        {/* Decorative Top Bar */}
        <Box sx={{ height: 6, background: 'linear-gradient(90deg, #7B5A1F 0%, #D4A574 50%, #7B5A1F 100%)' }} />
        
        <Box sx={{ p: { xs: 3, md: 5 } }}>
          <Grid container spacing={5} alignItems="flex-start">
            {/* Left: Profile Picture & Basic Info */}
            <Grid item xs={12} md={7}>
              <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                {/* Avatar with enhanced styling */}
                <Box sx={{ position: 'relative', flexShrink: 0 }}>
                  <Box sx={{
                    position: 'relative',
                    width: 160,
                    height: 160,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #7B5A1F 0%, #D4A574 100%)',
                    p: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(123, 90, 31, 0.2)'
                  }}>
                    <Avatar
                      alt="Profile Picture"
                      src={imgUrl || 'https://via.placeholder.com/140'}
                      sx={{ width: 152, height: 152, border: '4px solid white' }}
                    />
                  </Box>
                  <IconButton
                    component="label"
                    sx={{
                      position: 'absolute',
                      bottom: -8,
                      right: -8,
                      bgcolor: 'primary.main',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(123, 90, 31, 0.3)',
                      '&:hover': { bgcolor: '#b87a00', boxShadow: '0 6px 16px rgba(123, 90, 31, 0.4)' },
                      transition: 'all 0.3s ease',
                      width: 48,
                      height: 48
                    }}
                    size="large"
                  >
                    <EditIcon fontSize="small" />
                    <input type="file" accept="image/*" hidden onChange={handleImageChange} />
                  </IconButton>
                </Box>

                {/* Profile Info */}
                <Box sx={{ flex: 1, pt: 1 }}>
                  <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5, color: '#1F2937' }}>
                    {name || user?.name || 'Your Name'}
                  </Typography>
                  <Box sx={{
                    display: 'inline-block',
                    px: 2,
                    py: 0.5,
                    mb: 2,
                    borderRadius: 1,
                    background: 'linear-gradient(135deg, #F5F3FF 0%, #FFF9E6 100%)',
                    border: '1px solid #D4A574',
                  }}>
                    <Typography variant="caption" sx={{ color: '#7B5A1F', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                      Professional Advisor
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#64748B', lineHeight: 1.8, maxWidth: 450, fontSize: 15 }}>
                    {aboutMe || 'Write a short "About Me" so buyers know who you are and what makes your service different.'}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Right: Contact Info Card - Enhanced Design */}
            <Grid item xs={12} md={5}>
              <Paper sx={{ 
                p: 3.5, 
                backgroundColor: '#F8FAFC', 
                border: '2px solid #D4A574',
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #F8FAFC 0%, #FFF9E6 100%)',
              }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#7B5A1F', mb: 3, textTransform: 'uppercase', fontSize: 12, letterSpacing: 0.5 }}>
                  Contact Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {/* Email */}
                  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                    <Box sx={{
                      p: 1.2,
                      borderRadius: 1.5,
                      backgroundColor: '#FFE8CC',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mt: 0.3
                    }}>
                      <Mail size={20} color="#7B5A1F" />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontWeight: 600, mb: 0.3 }}>Email</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>{user?.email || 'No email set'}</Typography>
                    </Box>
                  </Box>

                  {/* Phone */}
                  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                    <Box sx={{
                      p: 1.2,
                      borderRadius: 1.5,
                      backgroundColor: '#E6F0FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mt: 0.3
                    }}>
                      <Phone size={20} color="#2563EB" />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontWeight: 600, mb: 0.3 }}>Phone</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>{phone || 'Not set'}</Typography>
                    </Box>
                  </Box>

                  {/* Location */}
                  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                    <Box sx={{
                      p: 1.2,
                      borderRadius: 1.5,
                      backgroundColor: '#FFE6E6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mt: 0.3
                    }}>
                      <MapPin size={20} color="#DC2626" />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontWeight: 600, mb: 0.3 }}>Location</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>United States</Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  {/* Member Since */}
                  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                    <Box sx={{
                      p: 1.2,
                      borderRadius: 1.5,
                      backgroundColor: '#E6FFE6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mt: 0.3
                    }}>
                      <Calendar size={20} color="#059669" />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontWeight: 600, mb: 0.3 }}>Member since</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>{memberSinceDate}</Typography>
                    </Box>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Account Overview Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 18 }}>Account Overview</Typography>
          <Typography component="a" href="#" sx={{ color: 'primary.main', textDecoration: 'none', fontSize: 14, '&:hover': { textDecoration: 'underline' } }}>
            View all activity
          </Typography>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 3, width: '100%' }}>
          {overviewItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Paper key={item.label} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #E5E7EB', minHeight: 140, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#fff' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 1.5, borderRadius: '50%', backgroundColor: `${item.color}20` }}>
                    <IconComponent size={24} color={item.color} />
                  </Box>
                  <Typography variant="subtitle2" sx={{ color: '#64748B', fontSize: 13 }}>{item.label}</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#1F2937' }}>
                  {statsLoading ? <CircularProgress size={24} /> : item.value}
                </Typography>
              </Paper>
            );
          })}
        </Box>
      </Box>

      {/* About Me & Social Links Section */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 4, mb: 4 }}>
        {/* About Me Section */}
        <Paper sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>About Me</Typography>
            <EditIcon sx={{ fontSize: 20, color: '#7B5A1F' }} />
          </Box>
          <TextField
            value={aboutMe}
            onChange={e => setAboutMe(e.target.value)}
            fullWidth
            multiline
            minRows={5}
            variant="outlined"
            placeholder="Write about yourself..."
            sx={{ mb: 2 }}
          />
        </Paper>

        {/* Social Links Section */}
        <Paper sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Social Links</Typography>
          <TextField
            label="Facebook"
            value={facebookLink}
            onChange={e => setFacebookLink(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            placeholder="https://facebook.com/yourusername"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <span style={{ fontSize: '1.2rem' }}>📘</span>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Instagram"
            value={instagramLink}
            onChange={e => setInstagramLink(e.target.value)}
            fullWidth
            placeholder="https://instagram.com/yourusername"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <span style={{ fontSize: '1.2rem' }}>📷</span>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: '#b87a00' }, mt: 2 }}
            onClick={handleSaveProfile}
            disabled={saving}
            fullWidth
          >
            {saving ? <CircularProgress size={22} color="inherit" /> : 'Save All Changes'}
          </Button>
        </Paper>
      </Box>

      {/* Personal Information & Password Section */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 4 }}>
        {/* Personal Information */}
        <Paper sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Personal Information</Typography>
          <TextField
            label="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Email"
            value={user?.email || ''}
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{ readOnly: true }}
          />
          <TextField
            label="Phone"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            fullWidth
          />
        </Paper>

        {/* Change Password */}
        <Paper sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Change Password</Typography>
          <TextField
            label="Old Password"
            type={showOldPassword ? 'text' : 'password'}
            value={oldPassword}
            onChange={e => setOldPassword(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    edge="end"
                  >
                    {showOldPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="New Password"
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    edge="end"
                  >
                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: '#b87a00' } }}
            onClick={handleSavePassword}
            disabled={pwSaving}
            fullWidth
          >
            {pwSaving ? <CircularProgress size={22} color="inherit" /> : 'Update Password'}
          </Button>
        </Paper>
      </Box>
    </Box>
  );
};

export default MyProfile; 