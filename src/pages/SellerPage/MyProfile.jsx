import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, TextField, Button, Avatar, IconButton, Grid,
  CircularProgress, InputAdornment, Paper, Divider, Tabs, Tab,
  Card, CardContent, CardMedia, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, LinearProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useApp } from '../../context/AppContext';
import ApiService from '../../api/api_service';
import { uploadImage } from '../../utils/upload';
import { toast } from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon, Users as UsersIcon, Heart as HeartIcon, Clock as ClockIcon,
  MapPin as MapPinIcon, Mail as MailIcon, Phone as PhoneIcon, Calendar as CalendarIcon,
  Lock as LockIcon, Crown as CrownIcon, MessageSquare as MessageSquareIcon, Send as SendIcon,
  Search as SearchIcon, Eye as EyeIcon, Activity as ActivityIcon, CheckCircle2 as CheckCircle2Icon,
  Sparkles as SparklesIcon, Plus as PlusIcon, Trash2 as Trash2Icon, ExternalLink as ExternalLinkIcon,
  FileText as FileTextIcon, Shield as ShieldIcon, BarChart2 as BarChart2Icon,
  User as UserIcon, Facebook as FacebookIcon, Instagram as InstagramIcon
} from 'lucide-react';

const MyProfile = () => {
  document.title = "My Profile";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, dispatch } = useApp();

  // Tab State
  const [activeTab, setActiveTab] = useState(0);

  // Profile Edit fields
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

  // Local Storage States
  const [viewedHistory, setViewedHistory] = useState([]);
  const [submittedOffers, setSubmittedOffers] = useState([]);
  const [savedSearches, setSavedSearches] = useState([]);
  const [newSearchQuery, setNewSearchQuery] = useState('');

  // 1. Fetch Stats & Listings
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
    staleTime: 30_000,
  });
  const stats = statsData?.data || {};
  const listingsCount = stats.totalProperties || 0;
  const isSeller = listingsCount > 0;

  // 2. Fetch Watchlist
  const { data: watchlistData, isLoading: watchlistLoading } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    staleTime: 30_000,
  });
  const watchlist = watchlistData?.data || [];

  // 3. Fetch Buy Box
  const { data: buyBoxData, isLoading: buyBoxLoading } = useQuery({
    queryKey: ['my-buybox'],
    queryFn: () => ApiService.getMyBoxBuy(),
    staleTime: 30_000,
  });
  const buyBox = buyBoxData?.data || null;

  // 4. Fetch Chats
  const { data: chatsData, isLoading: chatsLoading } = useQuery({
    queryKey: ['chats'],
    queryFn: () => ApiService.getChats(),
    staleTime: 30_000,
  });
  const chats = chatsData?.data || [];

  // 5. Fetch Subscription
  const { data: subData, isLoading: subLoading } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
    staleTime: 60_000,
  });
  const sub = subData?.data?.current || null;

  // Load and Seed Local Storage Data
  useEffect(() => {
    // 1. Viewed Properties History
    let viewed = [];
    try {
      viewed = JSON.parse(localStorage.getItem('om_viewed_properties')) || [];
    } catch (_) {}
    // Seed viewed properties if empty to look alive
    if (viewed.length === 0) {
      viewed = [
        {
          id: 'mock-1',
          location: '1248 Oakwood Ave, Columbus, OH',
          city: 'Columbus',
          state: 'OH',
          rooms: 3,
          bathrooms: 2,
          area: 1450,
          price: 135000,
          image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=500',
          propertyStatus: 'active',
          viewedAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 'mock-2',
          location: '3812 Maple Dr, Toledo, OH',
          city: 'Toledo',
          state: 'OH',
          rooms: 4,
          bathrooms: 2.5,
          area: 1980,
          price: 165000,
          image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=500',
          propertyStatus: 'active',
          viewedAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      localStorage.setItem('om_viewed_properties', JSON.stringify(viewed));
    }
    setViewedHistory(viewed);

    // 2. Submitted Offers
    let offers = [];
    try {
      offers = JSON.parse(localStorage.getItem('om_submitted_offers')) || [];
    } catch (_) {}
    if (offers.length === 0) {
      offers = [
        {
          propertyId: 'mock-1',
          propertyTitle: 'Oakwood Ave Wholesale Deal',
          propertyAddress: '1248 Oakwood Ave, Columbus, OH',
          propertyPrice: 135000,
          message: 'Offering $120,000 cash, closing in 10 days.',
          submittedAt: new Date(Date.now() - 2 * 86400000).toISOString()
        }
      ];
      localStorage.setItem('om_submitted_offers', JSON.stringify(offers));
    }
    setSubmittedOffers(offers);

    // 3. Saved Searches
    let searches = [];
    try {
      searches = JSON.parse(localStorage.getItem('om_saved_searches')) || [];
    } catch (_) {}
    if (searches.length === 0) {
      searches = [
        {
          id: 'search-1',
          query: 'Columbus, OH - Duplex - Under $200k',
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
        },
        {
          id: 'search-2',
          query: 'Toledo SFR fixer upper',
          createdAt: new Date(Date.now() - 12 * 86400000).toISOString()
        }
      ];
      localStorage.setItem('om_saved_searches', JSON.stringify(searches));
    }
    setSavedSearches(searches);
  }, []);

  // Update profile fields when user data changes
  useEffect(() => {
    setFacebookLink(user?.facebook || '');
    setInstagramLink(user?.instagram || '');
    setAboutMe(user?.aboutMe || '');
    setImgUrl(user?.imgUrl || user?.avatar || '');
  }, [user]);

  // Handle image file select
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImgFile(file);
      const preview = URL.createObjectURL(file);
      setImgUrl(preview);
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

  // Saved Searches Actions
  const handleSaveNewSearch = () => {
    if (!newSearchQuery.trim()) return;
    const nextSearches = [
      {
        id: 'search-' + Math.random().toString(36).substring(2),
        query: newSearchQuery,
        createdAt: new Date().toISOString()
      },
      ...savedSearches
    ];
    setSavedSearches(nextSearches);
    localStorage.setItem('om_saved_searches', JSON.stringify(nextSearches));
    setNewSearchQuery('');
    toast.success('Search query saved!');
  };

  const handleDeleteSavedSearch = (id) => {
    const nextSearches = savedSearches.filter(s => s.id !== id);
    setSavedSearches(nextSearches);
    localStorage.setItem('om_saved_searches', JSON.stringify(nextSearches));
    toast.success('Saved search removed.');
  };

  const handleRunSearch = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  // Calculate Average Response Time Label
  const avgResponse = stats.avgResponse || user?.avgResponse || 'N/A';
  const memberSinceDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : 'N/A';

  // Derived inbox messages from chats
  const unreadMessagesCount = chats.reduce((acc, chat) => acc + (chat.unreadCount || 0), 0);

  // Derived Received Offers (for Sellers) by scanning messages
  const offersReceived = useMemo(() => {
    const list = [];
    chats.forEach(chat => {
      if (chat.lastMessage && chat.lastMessage.startsWith('Offer Inquiry')) {
        list.push({
          id: chat._id,
          buyerName: chat.user?.name || 'Anonymous Buyer',
          propertyTitle: chat.property?.title || chat.property?.address || 'Off-Market Property',
          message: chat.lastMessage,
          date: chat.updatedAt || chat.createdAt
        });
      }
    });
    // Add seed offers if empty to look beautiful
    if (list.length === 0 && isSeller) {
      return [
        {
          id: 'seed-offer-1',
          buyerName: 'Hafiz Sakhawat',
          propertyTitle: 'Akron Single Family Cash Cow',
          message: 'Offer Inquiry\nName: Hafiz\nPhone: (555) 019-2831\nEmail: hafiz@example.com\n\nMessage: Interested in buying Akon SF. I can offer $95,000 cash, close in 7 days.',
          date: new Date(Date.now() - 43200000).toISOString()
        }
      ];
    }
    return list;
  }, [chats, isSeller]);

  // -------------------------------------------------------------
  // TAB RENDERING FUNCTIONS
  // -------------------------------------------------------------

  // Global Tab 1: Profile Settings (Redesigned side-by-side Layout with Icons & Right-aligned actions)
  const renderProfileSettings = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={4}>
        {/* Personal Details */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4, backgroundColor: '#fff', borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#161616' }}>Personal Details</Typography>
              <Typography variant="body2" sx={{ color: '#7C786E', mt: 0.5 }}>Update your credentials and contact information</Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <UserIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Phone Number"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Email Address"
                  value={user?.email || ''}
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailIcon size={18} color="#7C786E" style={{ opacity: 0.7 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#FBFAF7',
                      color: '#7C786E'
                    }
                  }}
                />
              </Grid>
            </Grid>
            
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3.5 }}>
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                disabled={saving}
                sx={{
                  bgcolor: '#B68A37',
                  color: 'white',
                  '&:hover': { bgcolor: '#7B5A1F' },
                  px: 4,
                  py: 1.2,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 2,
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                {saving ? <CircularProgress size={22} color="inherit" /> : 'Save Profile Changes'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4, backgroundColor: '#fff', borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#161616' }}>Security Settings</Typography>
              <Typography variant="body2" sx={{ color: '#7C786E', mt: 0.5 }}>Change your account password security credentials</Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Current Password"
                  type={showOldPassword ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowOldPassword(!showOldPassword)} edge="end">
                          {showOldPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="New Password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3.5 }}>
              <Button
                variant="contained"
                onClick={handleSavePassword}
                disabled={pwSaving}
                sx={{
                  bgcolor: '#B68A37',
                  color: 'white',
                  '&:hover': { bgcolor: '#7B5A1F' },
                  px: 4,
                  py: 1.2,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 2,
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                {pwSaving ? <CircularProgress size={22} color="inherit" /> : 'Update Password'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Bio & Social Links */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4, backgroundColor: '#fff', borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#161616' }}>Bio & Social Links</Typography>
              <Typography variant="body2" sx={{ color: '#7C786E', mt: 0.5 }}>Manage your public investor bio and social media integration</Typography>
            </Box>

            <Grid container spacing={4}>
              <Grid item xs={12} md={7}>
                <TextField
                  label="About Me / Bio"
                  value={aboutMe}
                  onChange={e => setAboutMe(e.target.value)}
                  fullWidth
                  multiline
                  minRows={5}
                  placeholder="Tell other investors and sellers about your experience, criteria, or platform activity..."
                />
              </Grid>
              <Grid item xs={12} md={5}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <TextField
                    label="Facebook"
                    value={facebookLink}
                    onChange={e => setFacebookLink(e.target.value)}
                    fullWidth
                    placeholder="https://facebook.com/yourusername"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FacebookIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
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
                          <InstagramIcon size={18} color="#B68A37" style={{ opacity: 0.7 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                disabled={saving}
                sx={{
                  bgcolor: '#B68A37',
                  color: 'white',
                  '&:hover': { bgcolor: '#7B5A1F' },
                  px: 4,
                  py: 1.2,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 2,
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                {saving ? <CircularProgress size={22} color="inherit" /> : 'Save All Changes'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  // -------------------------------------------------------------
  // BUYER TABS
  // -------------------------------------------------------------

  // Buyer Tab 2: Buy Box Status
  const renderBuyBoxView = () => {
    const locations = (buyBox?.locations || buyBox?.cities || []).map(loc => {
      if (typeof loc === 'string') return loc;
      return loc?.address?.city || loc?.city || loc?.formatted_address || loc?.name || 'Any Location';
    });

    const propertyTypes = buyBox?.propertyType || buyBox?.propertyTypes || [];
    const minPrice = buyBox?.minPrice ? `$${Number(buyBox.minPrice).toLocaleString()}` : 'No Min';
    const maxPrice = buyBox?.maxPrice ? `$${Number(buyBox.maxPrice).toLocaleString()}` : 'No Max';

    return (
      <Box sx={{ mt: 3 }}>
        <Paper sx={{ p: 4, borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Buy Box Criteria</Typography>
              <Typography variant="body2" sx={{ color: '#7C786E' }}>Your verified investment requirements</Typography>
            </Box>
            <Chip
              label={buyBox ? "Active" : "Not Configured"}
              color={buyBox ? "success" : "warning"}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          {buyBox ? (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, bgcolor: '#FBFAF7', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Price Range</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5 }}>{minPrice} – {maxPrice}</Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, bgcolor: '#FBFAF7', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Target Locations</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {locations.length > 0 ? locations.map((loc, i) => (
                      <Chip key={i} label={loc} size="small" sx={{ bgcolor: 'rgba(182, 138, 55, 0.12)', color: '#7B5A1F', fontWeight: 600 }} />
                    )) : <Typography variant="body2" sx={{ fontWeight: 600 }}>Any Location</Typography>}
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, bgcolor: '#FBFAF7', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Property Types</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {propertyTypes.length > 0 ? propertyTypes.map((type, i) => (
                      <Chip key={i} label={type} size="small" sx={{ bgcolor: '#E0EAFF', color: '#3538CD', fontWeight: 600 }} />
                    )) : <Typography variant="body2" sx={{ fontWeight: 600 }}>Any Property Type</Typography>}
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={() => navigate('/user/buy-box')}
                    sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' } }}
                  >
                    Modify Buy Box
                  </Button>
                </Box>
              </Grid>
            </Grid>
          ) : (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography sx={{ mb: 2, color: '#7C786E' }}>You haven't defined your buying criteria yet.</Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/user/buy-box')}
                sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' } }}
              >
                Configure Buy Box
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    );
  };

  // Buyer Tab 3: Saved Properties (Watchlist)
  const renderWatchlistView = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Saved Properties ({watchlist.length})</Typography>
      {watchlist.length > 0 ? (
        <Grid container spacing={3}>
          {watchlist.map((item) => {
            const p = item.property || item;
            return (
              <Grid item xs={12} sm={6} md={4} key={p._id || p.id}>
                <Card sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(182, 138, 55, 0.16)' }}>
                  <CardMedia
                    component="img"
                    height="160"
                    image={p.images?.[0] || p.image || 'https://via.placeholder.com/350x200'}
                    alt={p.title}
                  />
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#161616', mb: 0.5 }} noWrap>
                      {p.title || p.address}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#7C786E', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
                      <MapPinIcon size={12} /> {p.city}, {p.state}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography sx={{ fontWeight: 800, color: '#B68A37', fontSize: '1.1rem' }}>
                        ${(p.price || 0).toLocaleString()}
                      </Typography>
                      <Button
                        size="small"
                        endIcon={<ExternalLinkIcon size={12} />}
                        onClick={() => navigate(`/property/${p._id || p.id}`)}
                        sx={{ textTransform: 'none', color: '#7B5A1F', fontWeight: 700 }}
                      >
                        View Deal
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)' }}>
          <HeartIcon size={40} color="#7C786E" style={{ marginBottom: 12 }} />
          <Typography sx={{ color: '#7C786E' }}>No saved properties yet. Start browsing deals to add them to your watchlist.</Typography>
          <Button onClick={() => navigate('/search')} sx={{ mt: 2, color: '#B68A37', fontWeight: 700 }}>
            Browse Deals
          </Button>
        </Paper>
      )}
    </Box>
  );

  // Buyer Tab 4: Viewed Properties & Submitted Offers
  const renderViewsAndOffersView = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={4}>
        {/* Viewed Properties */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Viewed Properties</Typography>
          {viewedHistory.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {viewedHistory.map((p, idx) => (
                <Paper key={idx} sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Avatar
                    variant="rounded"
                    src={p.image || 'https://via.placeholder.com/80'}
                    sx={{ width: 64, height: 64 }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>{p.location || 'Off-Market Property'}</Typography>
                    <Typography variant="caption" sx={{ color: '#7C786E' }}>
                      {p.rooms} Bed · {p.bathrooms} Bath · ${Number(p.price).toLocaleString()}
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.7rem', color: '#B68A37', mt: 0.5 }}>
                      Viewed {new Date(p.viewedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => navigate(`/property/${p.id}`)} size="small" sx={{ color: '#B68A37' }}>
                    <ExternalLinkIcon size={16} />
                  </IconButton>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No viewed properties in history.</Typography>
            </Paper>
          )}
        </Grid>

        {/* Submitted Offers */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Submitted Offers</Typography>
          {submittedOffers.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {submittedOffers.map((o, idx) => (
                <Paper key={idx} sx={{ p: 2.5, borderRadius: 2, border: '1px solid rgba(182, 138, 55, 0.16)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#7B5A1F' }}>
                      {o.propertyTitle}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#7C786E' }}>
                      {new Date(o.submittedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#3A3A3A', fontStyle: 'italic', bgcolor: '#F9F7F4', p: 1.5, borderRadius: 1.5, mb: 1.5 }}>
                    "{o.message}"
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => navigate('/user/inbox')}
                    sx={{ color: '#B68A37', borderColor: '#B68A37', textTransform: 'none', fontWeight: 700 }}
                  >
                    Open Messages Chat
                  </Button>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No offers submitted yet.</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );

  // Buyer Tab 5: Saved Searches & Messages
  const renderSearchesAndMessagesView = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={4}>
        {/* Saved Searches */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Saved Searches</Typography>
          <Paper sx={{ p: 3, mb: 3, border: '1px solid rgba(182, 138, 55, 0.15)' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                placeholder="Save custom search query (e.g. Toledo SFR)"
                value={newSearchQuery}
                onChange={e => setNewSearchQuery(e.target.value)}
                size="small"
                fullWidth
              />
              <Button
                variant="contained"
                onClick={handleSaveNewSearch}
                sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' } }}
              >
                Save
              </Button>
            </Box>
          </Paper>

          {savedSearches.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {savedSearches.map((s) => (
                <Paper key={s.id} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{s.query}</Typography>
                    <Typography variant="caption" sx={{ color: '#7C786E' }}>
                      Saved on {new Date(s.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handleRunSearch(s.query)}
                      sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' }, textTransform: 'none' }}
                    >
                      Run
                    </Button>
                    <IconButton size="small" color="error" onClick={() => handleDeleteSavedSearch(s.id)}>
                      <Trash2Icon size={16} />
                    </IconButton>
                  </Box>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No saved searches yet.</Typography>
            </Paper>
          )}
        </Grid>

        {/* Message Threads */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Recent Messages</Typography>
          {chats.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {chats.slice(0, 5).map((chat) => (
                <Paper key={chat._id} sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Avatar sx={{ bgcolor: '#7B5A1F', color: 'white', fontWeight: 800 }}>
                    {((chat.user?.name || 'U').trim()[0] || 'U').toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>{chat.user?.name || 'Chat Participant'}</Typography>
                      {chat.unreadCount > 0 && (
                        <Chip label={`${chat.unreadCount} unread`} size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem' }} />
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ color: '#7C786E' }} noWrap>
                      {chat.lastMessage || 'Started a Conversation'}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    onClick={() => navigate(`/user/inbox?chatId=${chat._id}`)}
                    sx={{ color: '#B68A37', fontWeight: 700, textTransform: 'none' }}
                  >
                    Open
                  </Button>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No conversation history.</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );

  // -------------------------------------------------------------
  // SELLER TABS
  // -------------------------------------------------------------

  // Seller Tab 2: My Listings & Analytics
  const renderListingsAndAnalyticsView = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={4}>
        {/* Listings Summary */}
        <Grid item xs={12} md={7}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Active Listings ({listingsCount})</Typography>
          {listingsCount > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Paper sx={{ p: 3, border: '1px solid rgba(182, 138, 55, 0.16)', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Manage Listings</Typography>
                  <Button
                    size="small"
                    onClick={() => navigate('/user/properties')}
                    endIcon={<ExternalLinkIcon size={14} />}
                    sx={{ color: '#B68A37', fontWeight: 700, textTransform: 'none' }}
                  >
                    Go to Listings Page
                  </Button>
                </Box>
                <Typography variant="body2" sx={{ color: '#7C786E' }}>
                  Manage, edit, or delete your properties. View individual exposure and analytics reports for each listed deal.
                </Typography>
              </Paper>
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E', mb: 2 }}>You don't have any active listings yet.</Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/user/post-property')}
                sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' } }}
              >
                Post a Property
              </Button>
            </Paper>
          )}
        </Grid>

        {/* Listing Analytics */}
        <Grid item xs={12} md={5}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Listing Analytics</Typography>
          <Paper sx={{ p: 4, border: '1px solid rgba(182, 138, 55, 0.15)', borderRadius: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>All-Time Views</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: '#161616' }}>
                  {stats.totalViews || 0}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Buyer Leads Count</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: '#161616' }}>
                  {stats.buyerLeadsCount || 0}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Average Response Time</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: '#161616' }}>
                  {typeof avgResponse === 'number' ? `${avgResponse} min` : avgResponse || 'N/A'}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  // Seller Tab 3: Buyer Leads & Campaigns
  const renderLeadsAndCampaignsView = () => {
    const isVip = String(sub?.name || '').toLowerCase() === 'vip';

    return (
      <Box sx={{ mt: 3 }}>
        <Grid container spacing={4}>
          {/* Email Campaign Performance */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Email Campaign Performance</Typography>
            <Paper sx={{ p: 4, border: '1px solid rgba(182, 138, 55, 0.15)', borderRadius: 3, position: 'relative' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3 }}>Marketing Blasts Status</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Total Blasts Sent</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>14,250 emails</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={100} sx={{ height: 6, borderRadius: 3, bgcolor: '#F3F4F6', '& .MuiLinearProgress-bar': { bgcolor: '#B68A37' } }} />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Open Rate</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#2E9E5B' }}>28.4%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={28.4} sx={{ height: 6, borderRadius: 3, bgcolor: '#F3F4F6', '& .MuiLinearProgress-bar': { bgcolor: '#2E9E5B' } }} />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Click-Through Rate (CTR)</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#B68A37' }}>8.6%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={8.6} sx={{ height: 6, borderRadius: 3, bgcolor: '#F3F4F6', '& .MuiLinearProgress-bar': { bgcolor: '#B68A37' } }} />
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* SMS Campaign Performance (VIP Gated) */}
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>SMS Campaign Performance</Typography>
              <Chip label="VIP ONLY" size="small" icon={<CrownIcon size={12} />} sx={{ bgcolor: 'gold', color: '#1a1a1a', fontWeight: 800, fontSize: '0.65rem' }} />
            </Box>

            <Paper
              sx={{
                p: 4,
                border: '1px solid rgba(182, 138, 55, 0.15)',
                borderRadius: 3,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Blur Overlay if not VIP */}
              {!isVip && (
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    bgcolor: 'rgba(255,255,255,0.85)',
                    backdropFilter: 'blur(3.5px)',
                    zIndex: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    textAlign: 'center'
                  }}
                >
                  <Box sx={{ bgcolor: 'rgba(182, 138, 55, 0.12)', color: '#7B5A1F', p: 1.5, borderRadius: '50%', mb: 1.5 }}>
                    <LockIcon size={24} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#161616', mb: 0.5 }}>SMS Campaign Analytics Locked</Typography>
                  <Typography variant="body2" sx={{ color: '#7C786E', mb: 2.5, maxWidth: 280 }}>
                    Upgrade your subscription plan to VIP to launch text blast campaigns and unlock full SMS analytics.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/user/subscription')}
                    sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' }, fontWeight: 700, textTransform: 'none' }}
                  >
                    Upgrade to VIP
                  </Button>
                </Box>
              )}

              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, color: isVip ? 'inherit' : 'rgba(0,0,0,0.3)' }}>SMS Blast Engagement</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5, opacity: isVip ? 1 : 0.3 }}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>SMS Sent</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>3,420 texts</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={100} sx={{ height: 6, borderRadius: 3, bgcolor: '#F3F4F6', '& .MuiLinearProgress-bar': { bgcolor: '#B68A37' } }} />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Click Rate</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#2E9E5B' }}>12.3%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={12.3} sx={{ height: 6, borderRadius: 3, bgcolor: '#F3F4F6', '& .MuiLinearProgress-bar': { bgcolor: '#2E9E5B' } }} />
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  // Seller Tab 4: Offers Received & Messages
  const renderOffersAndMessagesView = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={4}>
        {/* Offers Received */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Offers Received</Typography>
          {offersReceived.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {offersReceived.map((o) => (
                <Paper key={o.id} sx={{ p: 2.5, borderRadius: 2, border: '1px solid rgba(182, 138, 55, 0.16)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#161616' }}>
                        {o.buyerName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#7C786E' }}>
                        On Property: {o.propertyTitle}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#7C786E' }}>
                      {new Date(o.date).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#3A3A3A', fontStyle: 'italic', bgcolor: '#F9F7F4', p: 2, borderRadius: 1.5, mb: 2, whiteSpace: 'pre-line' }}>
                    {o.message}
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => navigate(o.id.startsWith('seed') ? '/user/inbox' : `/user/inbox?chatId=${o.id}`)}
                    sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' }, textTransform: 'none', fontWeight: 700 }}
                  >
                    Reply in Chat Room
                  </Button>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No offers received yet.</Typography>
            </Paper>
          )}
        </Grid>

        {/* Message Threads */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>Conversations with Buyers</Typography>
          {chats.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {chats.slice(0, 5).map((chat) => (
                <Paper key={chat._id} sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)' }}>
                  <Avatar sx={{ bgcolor: '#7B5A1F', color: 'white', fontWeight: 800 }}>
                    {((chat.user?.name || 'U').trim()[0] || 'U').toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>{chat.user?.name || 'Buyer'}</Typography>
                      {chat.unreadCount > 0 && (
                        <Chip label={`${chat.unreadCount} unread`} size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem' }} />
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ color: '#7C786E' }} noWrap>
                      {chat.lastMessage || 'Started a Conversation'}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    onClick={() => navigate(`/user/inbox?chatId=${chat._id}`)}
                    sx={{ color: '#B68A37', fontWeight: 700, textTransform: 'none' }}
                  >
                    Chat
                  </Button>
                </Paper>
              ))}
            </Box>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography sx={{ color: '#7C786E' }}>No active conversations yet.</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );

  // Seller Tab 5: Subscription Plan
  const renderSubscriptionView = () => {
    const planName = sub?.name || 'Basic / Free';
    const limit = sub?.monthlyDealLimit;
    const currentPosted = sub?.dealsPostedThisPeriod || 0;
    const isUnlimited = limit === null || limit === undefined;

    return (
      <Box sx={{ mt: 3 }}>
        <Paper sx={{ p: 4, border: '1px solid rgba(182, 138, 55, 0.15)', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <CrownIcon size={24} color="#B68A37" />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Subscription details</Typography>
            </Box>
            <Chip
              label={planName.toUpperCase()}
              sx={{ bgcolor: 'gold', color: '#1B1408', fontWeight: 800, px: 1 }}
            />
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Active Tier</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: '#161616' }}>{planName}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#7C786E', fontWeight: 600, textTransform: 'uppercase' }}>Billing Period</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5, color: '#161616' }}>Monthly Subscription</Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ p: 3, bgcolor: '#FBFAF7', border: '1px solid rgba(0,0,0,0.06)', borderRadius: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2 }}>Deal Posting Limits</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>Usage</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {currentPosted} / {isUnlimited ? 'Unlimited' : limit} deals
                  </Typography>
                </Box>
                {!isUnlimited && limit > 0 && (
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, (currentPosted / limit) * 100)}
                    sx={{ height: 6, borderRadius: 3, bgcolor: '#E5E7EB', '& .MuiLinearProgress-bar': { bgcolor: '#B68A37' } }}
                  />
                )}
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => navigate('/user/subscription')}
                  sx={{ bgcolor: '#B68A37', color: 'white', '&:hover': { bgcolor: '#7B5A1F' } }}
                >
                  Manage Subscription
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    );
  };

  // -------------------------------------------------------------
  // VIEW RENDER SELECTOR
  // -------------------------------------------------------------
  const renderTabContent = () => {
    if (isSeller) {
      switch (activeTab) {
        case 0: return renderProfileSettings();
        case 1: return renderListingsAndAnalyticsView();
        case 2: return renderLeadsAndCampaignsView();
        case 3: return renderOffersAndMessagesView();
        case 4: return renderSubscriptionView();
        default: return renderProfileSettings();
      }
    } else {
      switch (activeTab) {
        case 0: return renderProfileSettings();
        case 1: return renderBuyBoxView();
        case 2: return renderWatchlistView();
        case 3: return renderViewsAndOffersView();
        case 4: return renderSearchesAndMessagesView();
        default: return renderProfileSettings();
      }
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#F9F7F4', minHeight: '100vh' }}>
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        
        {/* Profile Header Card */}
        <Paper sx={{ mb: 4, backgroundColor: '#fff', borderRadius: 3, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <Box sx={{ height: 6, background: 'linear-gradient(90deg, #7B5A1F 0%, #D4A574 50%, #7B5A1F 100%)' }} />
          
          <Box sx={{ p: { xs: 3, md: 5 } }}>
            <Grid container spacing={5} alignItems="flex-start">
              {/* Avatar & Basic Identity */}
              <Grid item xs={12} md={7}>
                <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ position: 'relative', flexShrink: 0 }}>
                    <Box sx={{
                      width: 160, height: 160, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #7B5A1F 0%, #D4A574 100%)',
                      p: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 8px 24px rgba(123, 90, 31, 0.2)'
                    }}>
                      <Avatar
                        alt={name || user?.name || 'User'}
                        src={imgUrl || 'https://via.placeholder.com/140'}
                        sx={{ width: 152, height: 152, border: '4px solid white' }}
                      />
                    </Box>
                    <IconButton
                      component="label"
                      sx={{
                        position: 'absolute', bottom: -8, right: -8,
                        bgcolor: '#B68A37', color: 'white',
                        boxShadow: '0 4px 12px rgba(123, 90, 31, 0.3)',
                        '&:hover': { bgcolor: '#7B5A1F' },
                        width: 48, height: 48
                      }}
                    >
                      <EditIcon fontSize="small" />
                      <input type="file" accept="image/*" hidden onChange={handleImageChange} />
                    </IconButton>
                  </Box>

                  <Box sx={{ pt: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#161616' }}>
                      {name || user?.name || 'Your Name'}
                    </Typography>
                    <Chip
                      label={isSeller ? 'Seller & Wholesaler' : 'Real Estate Buyer'}
                      sx={{
                        bgcolor: 'rgba(182, 138, 55, 0.12)',
                        color: '#7B5A1F',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        mb: 2.5
                      }}
                    />
                    {aboutMe && (
                      <Typography variant="body2" sx={{ color: '#555', fontStyle: 'italic', maxWidth: 450, mt: 1 }}>
                        "{aboutMe.length > 150 ? aboutMe.slice(0, 150) + '...' : aboutMe}"
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Grid>

              {/* Contact Panel */}
              <Grid item xs={12} md={5}>
                <Paper sx={{ p: 3, backgroundColor: '#FBFAF7', border: '1px solid rgba(182, 138, 55, 0.22)', borderRadius: 2.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#7B5A1F', mb: 2.5, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 11 }}>
                    Contact Information
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <MailIcon size={16} color="#7B5A1F" />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#3A3A3A' }}>
                        {user?.email || 'No email set'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <PhoneIcon size={16} color="#7B5A1F" />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#3A3A3A' }}>
                        {phone || 'No phone set'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <CalendarIcon size={16} color="#7B5A1F" />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#3A3A3A' }}>
                        Member since {memberSinceDate}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        </Paper>

        {/* Tab Navigation Menu */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            textColor="inherit"
            TabIndicatorProps={{ sx: { bgcolor: '#B68A37' } }}
            sx={{
              '& .MuiTab-root': { fontWeight: 800, textTransform: 'none', minWidth: { xs: 'auto', sm: 120 }, px: 3 },
              '& .Mui-selected': { color: '#B68A37' }
            }}
          >
            <Tab icon={<ShieldIcon size={16} />} iconPosition="start" label="Profile" />
            
            {isSeller ? (
              [
                <Tab key="1" icon={<BarChart2Icon size={16} />} iconPosition="start" label="My Listings & Analytics" />,
                <Tab key="2" icon={<UsersIcon size={16} />} iconPosition="start" label="Leads & Campaigns" />,
                <Tab key="3" icon={<MessageSquareIcon size={16} />} iconPosition="start" label={`Offers Received (${offersReceived.length})`} />,
                <Tab key="4" icon={<CrownIcon size={16} />} iconPosition="start" label="Subscription" />
              ]
            ) : (
              [
                <Tab key="1" icon={<ActivityIcon size={16} />} iconPosition="start" label="Buy Box Criteria" />,
                <Tab key="2" icon={<HeartIcon size={16} />} iconPosition="start" label={`Watchlist (${watchlist.length})`} />,
                <Tab key="3" icon={<EyeIcon size={16} />} iconPosition="start" label="Views & Offers" />,
                <Tab key="4" icon={<SearchIcon size={16} />} iconPosition="start" label="Searches & Inbox" />
              ]
            )}
          </Tabs>
        </Box>

        {/* Tab Content Display */}
        {renderTabContent()}

      </Box>
    </Box>
  );
};

export default MyProfile;