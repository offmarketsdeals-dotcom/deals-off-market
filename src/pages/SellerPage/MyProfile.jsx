import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField, Button, Avatar, IconButton, Grid, CircularProgress, InputAdornment } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useApp } from '../../context/AppContext';
import ApiService from '../../api/api_service';
import { uploadImage } from '../../utils/upload';
import { toast } from 'react-hot-toast';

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

  // Update social media links when user data changes
  useEffect(() => {
    setFacebookLink(user?.facebook || '');
    setInstagramLink(user?.instagram || '');
  }, [user]);

  // Handle image file select
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImgFile(file);
      // Show preview immediately
      setImgUrl(URL.createObjectURL(file));
    }
  };

  // Save profile info
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      let uploadedImgUrl = imgUrl;
      if (imgFile) {
        uploadedImgUrl = await uploadImage(imgFile);
        if (!uploadedImgUrl) throw new Error('Image upload failed');
      }
      const payload = { name, phone, imgUrl: uploadedImgUrl, facebook: facebookLink, instagram: instagramLink };
      const res = await ApiService.updateProfile(payload);
      toast.success('Profile updated!');
      // Update context user
      dispatch({ type: 'SET_USER', payload: res.data });
      setImgFile(null);
    } catch (err) {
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

  return (
    <Box sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        My Profile
      </Typography>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>Profile Picture</Typography>
        <Box sx={{ position: 'relative', width: 100, height: 100 }}>
          <Avatar
            alt="Profile Picture"
            src={imgUrl || 'https://via.placeholder.com/100'}
            sx={{ width: 100, height: 100 }}
          />
          <IconButton
            component="label"
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: '#b87a00' },
            }}
            size="small"
          >
            <EditIcon fontSize="small" />
            <input type="file" accept="image/*" hidden onChange={handleImageChange} />
          </IconButton>
        </Box>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>Personal Information</Typography>
            <TextField
            label="Name"
              variant="outlined"
              size="small"
            value={name}
            onChange={e => setName(e.target.value)}
              fullWidth
            sx={{ mb: 2 }}
            />
          <TextField
            label="Email"
            variant="outlined"
            size="small"
            value={user?.email || ''}
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{ readOnly: true }}
          />
          <TextField
            label="Phone"
            variant="outlined"
            size="small"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
          
          {/* Social Media Links Section */}
          <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2 }}>
            Social Media Links
          </Typography>
          
          <TextField
            label="Facebook Profile URL"
            variant="outlined"
            size="small"
            value={facebookLink}
            onChange={e => setFacebookLink(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            placeholder="https://facebook.com/yourusername"
            type="url"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <span style={{ fontSize: '1.2rem' }}>📘</span>
                </InputAdornment>
              ),
            }}
          />
          
          <TextField
            label="Instagram Profile URL"
            variant="outlined"
            size="small"
            value={instagramLink}
            onChange={e => setInstagramLink(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            placeholder="https://instagram.com/yourusername"
            type="url"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <span style={{ fontSize: '1.2rem' }}>📷</span>
                </InputAdornment>
              ),
            }}
          />
          
          {/* Display Current Social Links */}
          {(facebookLink || instagramLink) && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mb: 1 }}>
                Your Social Links:
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {facebookLink && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>📘</span>
                    <Typography 
                      component="a" 
                      href={facebookLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      sx={{ 
                        color: '#1877f2', 
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      Facebook Profile
                    </Typography>
                  </Box>
                )}
                {instagramLink && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>📷</span>
                    <Typography 
                      component="a" 
                      href={instagramLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      sx={{ 
                        color: '#e4405f', 
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      Instagram Profile
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          )}
          
          <Button
            variant="contained"
            sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: '#b87a00' }, height: '35px', minWidth: 120, mt: 2 }}
            onClick={handleSaveProfile}
            disabled={saving}
          >
            {saving ? <CircularProgress size={22} color="inherit" /> : 'Save'}
          </Button>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>Change Password</Typography>
          <Box sx={{ maxWidth: 400 }}>
            <TextField
              label="Old Password"
              type={showOldPassword ? 'text' : 'password'}
              variant="outlined"
              size="small"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showOldPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowOldPassword((show) => !show)}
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
              variant="outlined"
              size="small"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowNewPassword((show) => !show)}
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
            >
              {pwSaving ? <CircularProgress size={22} color="inherit" /> : 'Save'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MyProfile; 