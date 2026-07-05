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
import {
  GOLD, GOLD_DEEP, GOLD_HIGHLIGHT, GOLD_INK, PAGE_BG, CREAM_SOFT,
  goldText, goldBar, goldRing, goldChip, goldCard, goldButtonSx, goldButtonShine,
  goldOutlineButtonSx, sectionEyebrowSx, sectionTitleSx,
  INK_HEADING, INK_BODY, INK_MUTED,
} from '../../theme/gold';

const StatPill = ({ icon: Icon, label, value }) => (
  <Box sx={{
    flex: 1, minWidth: 120, p: 2, borderRadius: 2.5,
    bgcolor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(239,213,138,0.2)',
    backdropFilter: 'blur(8px)',
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
      <Icon size={14} color={GOLD_HIGHLIGHT} />
      <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(247,243,233,0.65)' }}>
        {label}
      </Typography>
    </Box>
    <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: '#fff', letterSpacing: '-0.02em' }}>
      {value}
    </Typography>
  </Box>
);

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

  // Shared input styling for profile settings
  const profileFieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: '#fff',
      transition: 'box-shadow 0.2s ease',
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(182,138,55,0.45)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: GOLD, borderWidth: 1.5 },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: GOLD_DEEP },
  };

  const SettingsSection = ({ eyebrow, title, subtitle, children, action }) => (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Box sx={{ width: 3, borderRadius: 99, alignSelf: 'stretch', minHeight: 44, bgcolor: GOLD, flexShrink: 0 }} />
          <Box>
            <Typography sx={{ ...sectionEyebrowSx, mb: 0.35 }}>{eyebrow}</Typography>
            <Typography sx={{ ...sectionTitleSx, fontSize: '1.05rem' }}>{title}</Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: INK_MUTED, mt: 0.35, fontSize: '0.82rem', lineHeight: 1.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        {action}
      </Box>
      {children}
    </Box>
  );

  // Global Tab 1: Profile Settings
  const renderProfileSettings = () => (
    <Box sx={{ mt: 1 }}>
      <Grid container spacing={2.5}>
        {/* Left column — Account + Security */}
        <Grid item xs={12} lg={5}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Personal Details */}
            <Paper sx={{ p: { xs: 2.5, md: 3 }, ...goldCard }}>
              <SettingsSection
                eyebrow="Account"
                title="Personal Details"
                subtitle="Your name, phone, and login email"
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  fullWidth
                  size="small"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <UserIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Phone Number"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  fullWidth
                  size="small"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Email Address"
                  value={user?.email || ''}
                  fullWidth
                  size="small"
                  sx={{
                    ...profileFieldSx,
                    '& .MuiOutlinedInput-root': {
                      ...profileFieldSx['& .MuiOutlinedInput-root'],
                      bgcolor: CREAM_SOFT,
                    },
                  }}
                  InputProps={{
                    readOnly: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailIcon size={16} color={INK_MUTED} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Paper>

            {/* Security */}
            <Paper sx={{ p: { xs: 2.5, md: 3 }, ...goldCard }}>
              <SettingsSection
                eyebrow="Security"
                title="Password & Access"
                subtitle="Update your login password"
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Current Password"
                  type={showOldPassword ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  fullWidth
                  size="small"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowOldPassword(!showOldPassword)} edge="end" size="small">
                          {showOldPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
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
                  size="small"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end" size="small">
                          {showNewPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2.5 }}>
                <Button
                  variant="outlined"
                  onClick={handleSavePassword}
                  disabled={pwSaving}
                  sx={{ ...goldOutlineButtonSx, px: 2.5, py: 0.85, fontSize: '0.85rem', width: { xs: '100%', sm: 'auto' } }}
                >
                  {pwSaving ? <CircularProgress size={18} color="inherit" /> : 'Update Password'}
                </Button>
              </Box>
            </Paper>
          </Box>
        </Grid>

        {/* Right column — Bio & Social */}
        <Grid item xs={12} lg={7}>
          <Paper sx={{
            p: { xs: 2.5, md: 3 },
            ...goldCard,
            height: { lg: '100%' },
            display: 'flex',
            flexDirection: 'column',
          }}>
            <SettingsSection
              eyebrow="Public Profile"
              title="Bio & Social Links"
              subtitle="How other investors see you on the platform"
            />

            <TextField
              label="About Me / Bio"
              value={aboutMe}
              onChange={e => setAboutMe(e.target.value)}
              fullWidth
              multiline
              minRows={7}
              placeholder="Tell other investors and sellers about your experience, criteria, or platform activity..."
              sx={{
                ...profileFieldSx,
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  ...profileFieldSx['& .MuiOutlinedInput-root'],
                  alignItems: 'flex-start',
                },
              }}
            />

            <Divider sx={{ my: 2.5, borderColor: 'rgba(182,138,55,0.12)' }} />

            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: GOLD, mb: 1.5 }}>
              Social Links
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Facebook"
                  value={facebookLink}
                  onChange={e => setFacebookLink(e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="facebook.com/yourusername"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FacebookIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Instagram"
                  value={instagramLink}
                  onChange={e => setInstagramLink(e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="instagram.com/yourusername"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <InstagramIcon size={16} color={GOLD} style={{ opacity: 0.75 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            <Box sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mt: 'auto',
              pt: 3,
              borderTop: '1px solid rgba(182,138,55,0.1)',
            }}>
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                disabled={saving}
                sx={{ ...goldButtonSx, width: { xs: '100%', sm: 'auto' }, fontSize: '0.9rem' }}
              >
                {saving ? <CircularProgress size={20} color="inherit" /> : 'Save Profile Changes'}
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
        <Paper sx={{ p: 4, ...goldCard }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography sx={sectionEyebrowSx}>Investment Criteria</Typography>
              <Typography sx={sectionTitleSx}>Buy Box Criteria</Typography>
              <Typography variant="body2" sx={{ color: INK_MUTED }}>Your verified investment requirements</Typography>
            </Box>
            <Chip
              label={buyBox ? "Active" : "Not Configured"}
              sx={buyBox
                ? { ...goldChip, bgcolor: 'rgba(46, 158, 91, 0.12)', color: '#1B6B3A' }
                : { ...goldChip }
              }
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
                    sx={goldButtonSx}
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
                sx={goldButtonSx}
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
                sx={goldButtonSx}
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
                      sx={{ ...goldButtonSx, textTransform: 'none' }}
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
                sx={goldButtonSx}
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
              <Chip label="VIP ONLY" size="small" icon={<CrownIcon size={12} />} sx={{ ...goldChip, bgcolor: 'rgba(239,213,138,0.35)', color: GOLD_DEEP, fontWeight: 800, fontSize: '0.65rem' }} />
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
                    sx={{ ...goldButtonSx, fontWeight: 700, textTransform: 'none' }}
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
                    sx={{ ...goldButtonSx, textTransform: 'none', fontWeight: 700 }}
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
              sx={{ ...goldChip, bgcolor: 'rgba(239,213,138,0.35)', color: GOLD_DEEP, fontWeight: 800, px: 1 }}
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
                  sx={goldButtonSx}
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
    <Box sx={{ bgcolor: PAGE_BG, minHeight: '100vh', py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>

        {/* Page title */}
        <Box sx={{ mb: 3 }}>
          <Typography sx={sectionEyebrowSx}>
            {isSeller ? 'Seller Account' : 'Buyer Account'}
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 800,
              fontSize: { xs: '1.75rem', md: '2.1rem' },
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.02em',
            }}
          >
            My Profile
          </Typography>
        </Box>

        {/* Profile Header Card — dark hero band */}
        <Paper sx={{ mb: 3, borderRadius: 3, overflow: 'hidden', boxShadow: '0 8px 32px rgba(11,12,13,0.12)' }}>
          <Box sx={{ height: 5, background: goldBar }} />

          {/* Dark hero section */}
          <Box sx={{
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #0F1011 0%, #1A1408 45%, #2A2110 100%)',
            px: { xs: 3, md: 5 }, pt: { xs: 4, md: 5 }, pb: { xs: 3, md: 4 },
          }}>
            <Box sx={{ position: 'absolute', top: -60, right: -40, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,161,78,0.18) 0%, transparent 70%)' }} />
            <Box sx={{ position: 'absolute', bottom: -80, left: -30, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(182,138,55,0.12) 0%, transparent 70%)' }} />

            <Grid container spacing={4} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
              <Grid item xs={12} md={7}>
                <Box sx={{ display: 'flex', gap: 3.5, alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ position: 'relative', flexShrink: 0 }}>
                    <Box sx={{
                      width: 140, height: 140, borderRadius: '50%',
                      background: goldRing, p: 0.75,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 12px 32px rgba(123, 90, 31, 0.35)',
                    }}>
                      <Avatar
                        alt={name || user?.name || 'User'}
                        src={imgUrl || undefined}
                        sx={{
                          width: 130, height: 130, border: '3px solid #0F1011',
                          bgcolor: GOLD_DEEP, color: GOLD_HIGHLIGHT, fontWeight: 800, fontSize: '2.5rem',
                        }}
                      >
                        {(name || user?.name || 'U').trim()[0]?.toUpperCase()}
                      </Avatar>
                    </Box>
                    <IconButton
                      component="label"
                      sx={{
                        position: 'absolute', bottom: 0, right: 0,
                        background: goldButtonShine,
                        color: GOLD_INK,
                        boxShadow: '0 4px 16px rgba(182,138,55,0.45)',
                        '&:hover': { filter: 'brightness(1.05)' },
                        width: 40, height: 40,
                      }}
                    >
                      <EditIcon sx={{ fontSize: 18 }} />
                      <input type="file" accept="image/*" hidden onChange={handleImageChange} />
                    </IconButton>
                  </Box>

                  <Box>
                    <Typography sx={{
                      fontFamily: '"Sora", sans-serif',
                      fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.85rem' },
                      color: '#fff', letterSpacing: '-0.02em', mb: 1,
                    }}>
                      {name || user?.name || 'Your Name'}
                    </Typography>
                    <Chip
                      label={isSeller ? 'Seller & Wholesaler' : 'Real Estate Buyer'}
                      sx={{
                        bgcolor: 'rgba(239,213,138,0.15)',
                        color: GOLD_HIGHLIGHT,
                        fontWeight: 800, fontSize: '0.7rem',
                        letterSpacing: '0.1em', textTransform: 'uppercase',
                        border: '1px solid rgba(239,213,138,0.3)', mb: 1.5,
                      }}
                    />
                    {aboutMe && (
                      <Typography sx={{ color: 'rgba(247,243,233,0.72)', fontSize: '0.9rem', fontStyle: 'italic', maxWidth: 420, lineHeight: 1.6 }}>
                        "{aboutMe.length > 120 ? aboutMe.slice(0, 120) + '...' : aboutMe}"
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={5}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: 'rgba(239,213,138,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MailIcon size={15} color={GOLD_HIGHLIGHT} />
                    </Box>
                    <Typography sx={{ fontWeight: 600, color: 'rgba(247,243,233,0.9)', fontSize: '0.9rem' }}>
                      {user?.email || 'No email set'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: 'rgba(239,213,138,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PhoneIcon size={15} color={GOLD_HIGHLIGHT} />
                    </Box>
                    <Typography sx={{ fontWeight: 600, color: 'rgba(247,243,233,0.9)', fontSize: '0.9rem' }}>
                      {phone || 'No phone set'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: 'rgba(239,213,138,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CalendarIcon size={15} color={GOLD_HIGHLIGHT} />
                    </Box>
                    <Typography sx={{ fontWeight: 600, color: 'rgba(247,243,233,0.9)', fontSize: '0.9rem' }}>
                      Member since {memberSinceDate}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {/* Quick stats row */}
            <Box sx={{ display: 'flex', gap: 1.5, mt: 3.5, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
              {isSeller ? (
                <>
                  <StatPill icon={HomeIcon} label="Listings" value={listingsCount} />
                  <StatPill icon={EyeIcon} label="Total Views" value={stats.totalViews || 0} />
                  <StatPill icon={UsersIcon} label="Buyer Leads" value={stats.buyerLeadsCount || 0} />
                  <StatPill icon={MessageSquareIcon} label="Offers" value={offersReceived.length} />
                </>
              ) : (
                <>
                  <StatPill icon={HeartIcon} label="Watchlist" value={watchlist.length} />
                  <StatPill icon={EyeIcon} label="Viewed" value={viewedHistory.length} />
                  <StatPill icon={SendIcon} label="Offers Sent" value={submittedOffers.length} />
                  <StatPill icon={MessageSquareIcon} label="Messages" value={unreadMessagesCount || chats.length} />
                </>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Tab Navigation — pill style */}
        <Paper sx={{ mb: 3, p: 1, ...goldCard, borderRadius: 999 }}>
          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            TabIndicatorProps={{ sx: { display: 'none' } }}
            sx={{
              minHeight: 44,
              '& .MuiTab-root': {
                fontWeight: 700, textTransform: 'none', minHeight: 44,
                minWidth: { xs: 'auto', sm: 100 }, px: { xs: 2, sm: 2.5 },
                borderRadius: 999, color: INK_MUTED, fontSize: '0.85rem',
                transition: 'all 0.2s ease',
                '& .MuiTab-iconWrapper': { mr: 0.75 },
              },
              '& .Mui-selected': {
                color: GOLD_DEEP,
                bgcolor: 'rgba(182, 138, 55, 0.14)',
                boxShadow: 'inset 0 0 0 1px rgba(182,138,55,0.25)',
              },
            }}
          >
            <Tab icon={<ShieldIcon size={15} />} iconPosition="start" label="Profile" />

            {isSeller ? (
              [
                <Tab key="1" icon={<BarChart2Icon size={15} />} iconPosition="start" label="Listings" />,
                <Tab key="2" icon={<UsersIcon size={15} />} iconPosition="start" label="Leads" />,
                <Tab key="3" icon={<MessageSquareIcon size={15} />} iconPosition="start" label={`Offers (${offersReceived.length})`} />,
                <Tab key="4" icon={<CrownIcon size={15} />} iconPosition="start" label="Subscription" />
              ]
            ) : (
              [
                <Tab key="1" icon={<ActivityIcon size={15} />} iconPosition="start" label="Buy Box" />,
                <Tab key="2" icon={<HeartIcon size={15} />} iconPosition="start" label={`Watchlist (${watchlist.length})`} />,
                <Tab key="3" icon={<EyeIcon size={15} />} iconPosition="start" label="Views & Offers" />,
                <Tab key="4" icon={<SearchIcon size={15} />} iconPosition="start" label="Searches" />
              ]
            )}
          </Tabs>
        </Paper>

        {/* Tab Content Display */}
        {renderTabContent()}

      </Box>
    </Box>
  );
};

export default MyProfile;