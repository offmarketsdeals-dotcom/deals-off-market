import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, TextField, Button, Avatar, IconButton, Grid,
  CircularProgress, InputAdornment, Paper, Divider, Tabs, Tab,
  Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, LinearProgress,
  Checkbox, Menu, MenuItem, Select, FormControl,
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
  User as UserIcon, Facebook as FacebookIcon, Instagram as InstagramIcon,
  ChevronDown as ChevronDownIcon, MailOpen as MailOpenIcon, MousePointerClick as MousePointerClickIcon,
  ArrowRight as ArrowRightIcon,
} from 'lucide-react';
import {
  GOLD, GOLD_DEEP, GOLD_HIGHLIGHT, GOLD_INK, PAGE_BG, CREAM_SOFT,
  goldText, goldBar, goldRing, goldChip, goldCard, goldButtonSx, goldButtonShine,
  goldOutlineButtonSx, sectionEyebrowSx, sectionTitleSx,
  INK_HEADING, INK_BODY, INK_MUTED,
} from '../../theme/gold';
import { formatNameField, capitalizeWords } from '../../utils/formatName';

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
  const [photoUploading, setPhotoUploading] = useState(false);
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

  // Watchlist list controls
  const [selectedWatchlistIds, setSelectedWatchlistIds] = useState([]);
  const [watchlistCategory, setWatchlistCategory] = useState('all');
  const [watchlistSort, setWatchlistSort] = useState('recent');
  const [watchlistMenu, setWatchlistMenu] = useState({ anchor: null, propertyId: null });
  const [watchlistRemoving, setWatchlistRemoving] = useState(false);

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

  // 6. Seller lead / campaign rollups (Leads tab)
  const { data: exposureSummaryData, isLoading: exposureLoading } = useQuery({
    queryKey: ['exposure-summary'],
    queryFn: () => ApiService.getExposureSummary(),
    enabled: isSeller,
    staleTime: 30_000,
  });
  const { data: buyerCountData } = useQuery({
    queryKey: ['my-buyer-count'],
    queryFn: () => ApiService.getBuyerCount(),
    enabled: isSeller,
    staleTime: 30_000,
  });
  const privateBuyerCount = buyerCountData?.data?.count ?? 0;

  const leadCampaignStats = useMemo(() => {
    const rows = Array.isArray(exposureSummaryData?.data) ? exposureSummaryData.data : [];
    const emailsSent = rows.reduce((a, s) => a + (s.emailsSent || 0), 0);
    const opens = rows.reduce((a, s) => a + (s.opens || 0), 0);
    const clicks = rows.reduce((a, s) => a + (s.clicks || 0), 0);
    const matched = rows.reduce((a, s) => a + (s.buyersMatched || 0), 0);
    const messages = rows.reduce((a, s) => a + (s.messages || 0), 0);
    const openRate = emailsSent ? Math.round((opens / emailsSent) * 1000) / 10 : 0;
    const ctr = emailsSent ? Math.round((clicks / emailsSent) * 1000) / 10 : 0;
    return { emailsSent, opens, clicks, matched, messages, openRate, ctr };
  }, [exposureSummaryData]);

  // Load and Seed Local Storage Data
  useEffect(() => {
    // 1. Viewed Properties History
    let viewed = [];
    try {
      viewed = JSON.parse(localStorage.getItem('om_viewed_properties')) || [];
    } catch (_) {}
    setViewedHistory(viewed);

    // 2. Submitted Offers
    let offers = [];
    try {
      offers = JSON.parse(localStorage.getItem('om_submitted_offers')) || [];
    } catch (_) {}
    setSubmittedOffers(offers);

    // 3. Saved Searches
    let searches = [];
    try {
      searches = JSON.parse(localStorage.getItem('om_saved_searches')) || [];
    } catch (_) {}
    setSavedSearches(searches);
  }, []);

  // Update profile fields when user data changes
  useEffect(() => {
    setFacebookLink(user?.facebook || '');
    setInstagramLink(user?.instagram || '');
    setAboutMe(user?.aboutMe || '');
    setImgUrl(user?.imgUrl || user?.avatar || '');
  }, [user]);

  // Profile photo: validate, upload to the CDN, save to the account right away.
  const handleImageChange = async (e) => {
    const input = e.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('Please choose a PNG, JPG, WebP or GIF image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image is too large. Please choose one under 5 MB');
      return;
    }
    const previous = imgUrl;
    const preview = URL.createObjectURL(file);
    setImgUrl(preview);
    setPhotoUploading(true);
    try {
      const uploaded = await uploadImage(file);
      if (!uploaded) throw new Error('Upload failed. Please try again');
      const res = await ApiService.updateProfile({ imgUrl: uploaded });
      setImgUrl(uploaded);
      setImgFile(null);
      if (res?.data) dispatch({ type: 'SET_USER', payload: res.data });
      toast.success('Profile photo updated');
    } catch (err) {
      setImgUrl(previous);
      toast.error(err?.message || 'Could not update your profile photo');
    } finally {
      URL.revokeObjectURL(preview);
      setPhotoUploading(false);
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
                  onChange={e => setName(capitalizeWords(e.target.value))}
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
              title="Bio"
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

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  value={facebookLink}
                  onChange={e => setFacebookLink(e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="facebook.com/yourusername"
                  aria-label="Facebook"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FacebookIcon size={18} color={GOLD} style={{ opacity: 0.85 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  value={instagramLink}
                  onChange={e => setInstagramLink(e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="instagram.com/yourusername"
                  aria-label="Instagram"
                  sx={profileFieldSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <InstagramIcon size={18} color={GOLD} style={{ opacity: 0.85 }} />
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

  // Buyer Tab 3: Saved Properties (Watchlist) — list layout
  const getWatchlistProperty = (item) => item.property || item;

  const getWatchlistPropertyId = (item) => {
    const p = getWatchlistProperty(item);
    return p._id || p.id || item._id;
  };

  const getWatchlistCity = (item) => {
    const p = getWatchlistProperty(item);
    return p.location?.address?.city || p.city || 'Other';
  };

  const getWatchlistStatus = (item) => {
    const p = getWatchlistProperty(item);
    const status = (p.propertyStatus || p.status || 'active').toString().toLowerCase();
    if (status.includes('sold') || status.includes('ended') || status.includes('inactive')) return 'ended';
    return 'active';
  };

  const watchlistCategories = useMemo(() => {
    const counts = {};
    watchlist.forEach((item) => {
      const city = getWatchlistCity(item);
      counts[city] = (counts[city] || 0) + 1;
    });
    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [watchlist]);

  const filteredWatchlist = useMemo(() => {
    let list = [...watchlist];
    if (watchlistCategory !== 'all') {
      list = list.filter((item) => getWatchlistCity(item) === watchlistCategory);
    }
    list.sort((a, b) => {
      const pa = getWatchlistProperty(a);
      const pb = getWatchlistProperty(b);
      if (watchlistSort === 'price-asc') return (pa.price || 0) - (pb.price || 0);
      if (watchlistSort === 'price-desc') return (pb.price || 0) - (pa.price || 0);
      const da = new Date(a.createdAt || pa.createdAt || 0).getTime();
      const db = new Date(b.createdAt || pb.createdAt || 0).getTime();
      return db - da;
    });
    return list;
  }, [watchlist, watchlistCategory, watchlistSort]);

  const visibleWatchlistIds = filteredWatchlist.map(getWatchlistPropertyId).filter(Boolean);
  const allVisibleSelected = visibleWatchlistIds.length > 0 && visibleWatchlistIds.every((id) => selectedWatchlistIds.includes(id));
  const someVisibleSelected = visibleWatchlistIds.some((id) => selectedWatchlistIds.includes(id));

  const toggleWatchlistSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedWatchlistIds((prev) => prev.filter((id) => !visibleWatchlistIds.includes(id)));
    } else {
      setSelectedWatchlistIds((prev) => [...new Set([...prev, ...visibleWatchlistIds])]);
    }
  };

  const toggleWatchlistSelect = (id) => {
    setSelectedWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRemoveFromWatchlist = async (propertyIds) => {
    const ids = Array.isArray(propertyIds) ? propertyIds : [propertyIds];
    if (!ids.length) return;
    setWatchlistRemoving(true);
    try {
      await Promise.all(ids.map((id) => ApiService.updateWatchlist(id)));
      toast.success(ids.length === 1 ? 'Removed from watchlist' : `Removed ${ids.length} properties`);
      setSelectedWatchlistIds((prev) => prev.filter((id) => !ids.includes(id)));
      setWatchlistMenu({ anchor: null, propertyId: null });
      queryClient.invalidateQueries({ queryKey: ['my-watchlist'] });
    } catch (_) {
      toast.error('Failed to remove from watchlist');
    } finally {
      setWatchlistRemoving(false);
    }
  };

  const renderWatchlistView = () => {
    const outlineBtnSx = {
      ...goldOutlineButtonSx,
      borderRadius: 2,
      fontSize: '0.8rem',
      py: 0.9,
      px: 1.5,
      justifyContent: 'center',
      whiteSpace: 'nowrap',
    };

    return (
      <Box sx={{ mt: 3 }}>
        {watchlistLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: GOLD }} />
          </Box>
        ) : watchlist.length === 0 ? (
          <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3, border: '1px solid rgba(182, 138, 55, 0.15)' }}>
            <HeartIcon size={40} color="#7C786E" style={{ marginBottom: 12 }} />
            <Typography sx={{ color: '#7C786E' }}>No saved properties yet. Start browsing deals to add them to your watchlist.</Typography>
            <Button onClick={() => navigate('/search')} sx={{ mt: 2, color: '#B68A37', fontWeight: 700 }}>
              Browse Deals
            </Button>
          </Paper>
        ) : (
          <Paper sx={{ ...goldCard, overflow: 'hidden' }}>
            {/* Bulk actions + sort */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              flexWrap: 'wrap',
              px: { xs: 2, md: 2.5 },
              py: 1.75,
              borderBottom: '1px solid rgba(182,138,55,0.12)',
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Checkbox
                  size="small"
                  checked={allVisibleSelected}
                  indeterminate={!allVisibleSelected && someVisibleSelected}
                  onChange={toggleWatchlistSelectAll}
                  sx={{ color: GOLD, '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: GOLD } }}
                />
                <Button
                  size="small"
                  startIcon={<Trash2Icon size={14} />}
                  disabled={!selectedWatchlistIds.length || watchlistRemoving}
                  onClick={() => handleRemoveFromWatchlist(selectedWatchlistIds)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    color: selectedWatchlistIds.length ? '#B42318' : INK_MUTED,
                    borderRadius: 2,
                    px: 1.5,
                  }}
                >
                  Delete{selectedWatchlistIds.length ? ` (${selectedWatchlistIds.length})` : ''}
                </Button>
              </Box>

              <FormControl size="small" sx={{ minWidth: 170 }}>
                <Select
                  value={watchlistSort}
                  onChange={(e) => setWatchlistSort(e.target.value)}
                  sx={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    borderRadius: 2,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(182,138,55,0.25)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: GOLD },
                  }}
                >
                  <MenuItem value="recent">Sort: Recently saved</MenuItem>
                  <MenuItem value="price-asc">Sort: Price (low to high)</MenuItem>
                  <MenuItem value="price-desc">Sort: Price (high to low)</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Category pills */}
            <Box sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
              px: { xs: 2, md: 2.5 },
              py: 2,
              borderBottom: '1px solid rgba(182,138,55,0.12)',
            }}>
              <Chip
                label={`All Categories (${watchlist.length})`}
                onClick={() => setWatchlistCategory('all')}
                sx={{
                  fontWeight: 700,
                  borderRadius: 999,
                  bgcolor: watchlistCategory === 'all' ? GOLD_INK : 'rgba(182,138,55,0.08)',
                  color: watchlistCategory === 'all' ? '#fff' : GOLD_DEEP,
                  '&:hover': { bgcolor: watchlistCategory === 'all' ? GOLD_INK : 'rgba(182,138,55,0.14)' },
                }}
              />
              {watchlistCategories.map(({ label, count }) => (
                <Chip
                  key={label}
                  label={`${label} (${count})`}
                  onClick={() => setWatchlistCategory(label)}
                  sx={{
                    fontWeight: 700,
                    borderRadius: 999,
                    bgcolor: watchlistCategory === label ? GOLD_INK : 'rgba(182,138,55,0.08)',
                    color: watchlistCategory === label ? '#fff' : GOLD_DEEP,
                    '&:hover': { bgcolor: watchlistCategory === label ? GOLD_INK : 'rgba(182,138,55,0.14)' },
                  }}
                />
              ))}
            </Box>

            {/* List rows */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              {filteredWatchlist.map((item) => {
                const p = getWatchlistProperty(item);
                const id = getWatchlistPropertyId(item);
                const status = getWatchlistStatus(item);
                const isEnded = status === 'ended';
                const title = p.title || p.location?.address?.streetAddress || p.address || 'Off-Market Property';
                const beds = p.bedrooms ?? p.rooms;
                const baths = p.bathrooms;
                const area = p.area;
                const condition = p.condition;
                const sellerId = typeof p.user === 'object' ? p.user?._id : p.user;
                const sellerName = p.sellerName || (typeof p.user === 'object' ? p.user?.name : null) || 'Seller';
                const img = p.images?.[p.mainPhotoIndex || 0] || p.images?.[0] || p.image || 'https://via.placeholder.com/300';
                const specs = [
                  condition,
                  beds != null ? `${beds} Bed` : null,
                  baths != null ? `${baths} Bath` : null,
                  area ? `${Number(area).toLocaleString()} sqft` : null,
                ].filter(Boolean).join(' · ');

                return (
                  <Box
                    key={item._id || id}
                    onClick={() => id && navigate(`/property/${id}`)}
                    sx={{
                      display: 'flex',
                      flexWrap: { xs: 'wrap', md: 'nowrap' },
                      gap: { xs: 1.5, md: 2.5 },
                      alignItems: 'flex-start',
                      px: { xs: 2, md: 2.5 },
                      py: 2.5,
                      cursor: 'pointer',
                      borderBottom: '1px solid rgba(182,138,55,0.1)',
                      transition: 'background-color 0.15s ease',
                      '&:hover': { bgcolor: 'rgba(182,138,55,0.04)' },
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={selectedWatchlistIds.includes(id)}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleWatchlistSelect(id)}
                      sx={{ mt: 0.5, color: GOLD, '&.Mui-checked': { color: GOLD } }}
                    />

                    <Box
                      component="img"
                      src={img}
                      alt={title}
                      sx={{
                        width: { xs: 88, sm: 132, md: 148 },
                        height: { xs: 88, sm: 132, md: 148 },
                        borderRadius: 2,
                        objectFit: 'cover',
                        flexShrink: 0,
                        bgcolor: '#F4F5F7',
                      }}
                    />

                    <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: { xs: '0.95rem', md: '1.05rem' },
                          color: GOLD_DEEP,
                          lineHeight: 1.35,
                          mb: 0.75,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {title}
                      </Typography>

                      {isEnded && (
                        <Chip
                          label="ENDED"
                          size="small"
                          sx={{
                            mb: 1,
                            height: 22,
                            fontSize: '0.65rem',
                            fontWeight: 800,
                            letterSpacing: '0.06em',
                            color: '#B42318',
                            bgcolor: 'transparent',
                            border: '1.5px solid #B42318',
                            borderRadius: 999,
                          }}
                        />
                      )}

                      {specs && (
                        <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mb: 1 }}>
                          {specs}
                        </Typography>
                      )}

                      <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: INK_HEADING, letterSpacing: '-0.02em' }}>
                        ${Number(p.price || 0).toLocaleString()}
                      </Typography>

                      {(p.city || p.state || p.location?.address?.city) && (
                        <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED, mt: 0.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <MapPinIcon size={12} />
                          {[p.location?.address?.city || p.city, p.location?.address?.state || p.state].filter(Boolean).join(', ')}
                        </Typography>
                      )}

                      <Typography
                        onClick={(e) => {
                          e.stopPropagation();
                          if (sellerId) navigate(`/user-properties/${sellerId}`);
                        }}
                        sx={{
                          mt: 1,
                          fontSize: '0.82rem',
                          color: GOLD_DEEP,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {sellerName}
                      </Typography>
                    </Box>

                    <Box
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'row', md: 'column' },
                        flexWrap: { xs: 'wrap', md: 'nowrap' },
                        gap: 1,
                        width: { xs: '100%', md: 'auto' },
                        minWidth: { md: 168 },
                        flexShrink: 0,
                        pl: { xs: 5, md: 0 },
                      }}
                    >
                      <Button
                        variant="contained"
                        onClick={() => id && navigate(`/property/${id}`)}
                        sx={{
                          ...goldButtonSx,
                          borderRadius: 2,
                          fontSize: '0.8rem',
                          py: 0.9,
                          px: 1.5,
                          flex: { xs: '1 1 auto', md: 'none' },
                          boxShadow: 'none',
                          '&:hover': { ...goldButtonSx['&:hover'], boxShadow: 'none', transform: 'none' },
                        }}
                      >
                        View Deal
                      </Button>
                      {sellerId && (
                        <Button
                          variant="outlined"
                          onClick={() => navigate(`/user-properties/${sellerId}`)}
                          sx={{ ...outlineBtnSx, flex: { xs: '1 1 auto', md: 'none' } }}
                        >
                          Seller&apos;s listings
                        </Button>
                      )}
                      <Button
                        variant="outlined"
                        endIcon={<ChevronDownIcon size={14} />}
                        onClick={(e) => setWatchlistMenu({ anchor: e.currentTarget, propertyId: id })}
                        sx={{ ...outlineBtnSx, flex: { xs: '1 1 auto', md: 'none' } }}
                      >
                        More actions
                      </Button>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            <Menu
              anchorEl={watchlistMenu.anchor}
              open={Boolean(watchlistMenu.anchor)}
              onClose={() => setWatchlistMenu({ anchor: null, propertyId: null })}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem
                disabled={watchlistRemoving}
                onClick={() => handleRemoveFromWatchlist(watchlistMenu.propertyId)}
                sx={{ color: '#B42318', fontWeight: 600, fontSize: '0.875rem' }}
              >
                Remove from watchlist
              </MenuItem>
            </Menu>
          </Paper>
        )}
      </Box>
    );
  };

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
                <Paper
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/property/${p.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/property/${p.id}`);
                    }
                  }}
                  sx={{
                    p: 2,
                    display: 'flex',
                    gap: 2,
                    alignItems: 'center',
                    borderRadius: 2,
                    border: '1px solid rgba(0,0,0,0.06)',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                    '&:hover': {
                      borderColor: 'rgba(182,138,55,0.35)',
                      boxShadow: '0 2px 10px rgba(182,138,55,0.08)',
                    },
                  }}
                >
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
                  <Box sx={{ color: '#B68A37', display: 'flex', alignItems: 'center', p: 0.75 }}>
                    <ExternalLinkIcon size={16} />
                  </Box>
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
    const isVip = String(sub?.plan || sub?.name || sub?.tier || '').toLowerCase().includes('vip');
    const buyerLeads = stats.buyerLeadsCount || 0;
    const inboxLeads = chats.length;
    const { emailsSent, opens, clicks, matched, messages, openRate, ctr } = leadCampaignStats;
    const hasCampaignData = emailsSent > 0 || opens > 0 || clicks > 0 || buyerLeads > 0;

    const MetricCard = ({ icon: Icon, label, value, accent = GOLD }) => (
      <Box sx={{
        p: 2.25,
        borderRadius: 2.5,
        bgcolor: '#fff',
        border: '1px solid rgba(182,138,55,0.14)',
        boxShadow: '0 2px 12px rgba(123,90,31,0.04)',
        height: '100%',
      }}>
        <Box sx={{
          width: 36, height: 36, borderRadius: 1.75, mb: 1.5,
          display: 'grid', placeItems: 'center',
          bgcolor: 'rgba(182,138,55,0.1)', color: accent,
        }}>
          <Icon size={17} strokeWidth={2.2} />
        </Box>
        <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: INK_MUTED, mb: 0.4 }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.55rem', color: INK_HEADING, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
          {value}
        </Typography>
      </Box>
    );

    const RateRow = ({ label, value, pct, color }) => (
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.85 }}>
          <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: INK_BODY }}>{label}</Typography>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, color }}>{value}</Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Number(pct) || 0)}
          sx={{
            height: 7,
            borderRadius: 999,
            bgcolor: 'rgba(182,138,55,0.1)',
            '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 999 },
          }}
        />
      </Box>
    );

    return (
      <Box sx={{ mt: 3 }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
          mb: 2.75,
        }}>
          <Box>
            <Typography sx={{ ...sectionEyebrowSx, color: GOLD, mb: 0.5 }}>Lead Intelligence</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.35rem', md: '1.55rem' }, color: INK_HEADING, letterSpacing: '-0.02em' }}>
              Buyer Leads & Campaign Reach
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: '0.9rem', color: INK_MUTED, maxWidth: 520 }}>
              Track how buyers engage with your blasts, then follow up from your private buyer list.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/user/my-buyers')}
              sx={{ ...goldOutlineButtonSx, borderRadius: 2, px: 2 }}
            >
              My Buyers{privateBuyerCount ? ` (${privateBuyerCount})` : ''}
            </Button>
            <Button
              variant="contained"
              endIcon={<ArrowRightIcon size={15} />}
              onClick={() => navigate('/user/buyer-activity')}
              sx={{ ...goldButtonSx, borderRadius: 2, px: 2.25, py: 1 }}
            >
              Buyer Activity
            </Button>
          </Box>
        </Box>

        {exposureLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: GOLD }} />
          </Box>
        ) : (
          <>
            {/* KPI strip */}
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={6} md={3}>
                <MetricCard icon={UsersIcon} label="Buyer Leads" value={(buyerLeads || matched || 0).toLocaleString()} />
              </Grid>
              <Grid item xs={6} md={3}>
                <MetricCard icon={SendIcon} label="Emails Sent" value={emailsSent.toLocaleString()} />
              </Grid>
              <Grid item xs={6} md={3}>
                <MetricCard icon={MailOpenIcon} label="Open Rate" value={`${openRate}%`} accent="#2E9E5B" />
              </Grid>
              <Grid item xs={6} md={3}>
                <MetricCard icon={MousePointerClickIcon} label="Click Rate" value={`${ctr}%`} />
              </Grid>
            </Grid>

            <Grid container spacing={2.5}>
              {/* Email channel */}
              <Grid item xs={12} md={7}>
                <Paper sx={{ ...goldCard, p: { xs: 2.5, md: 3 }, height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Box sx={{
                        width: 40, height: 40, borderRadius: 2,
                        display: 'grid', placeItems: 'center',
                        background: 'linear-gradient(135deg, rgba(182,138,55,0.16), rgba(239,213,138,0.28))',
                        color: GOLD_DEEP,
                      }}>
                        <MailIcon size={18} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: INK_HEADING }}>Email Campaigns</Typography>
                        <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED }}>Marketing blast performance across your listings</Typography>
                      </Box>
                    </Box>
                    <Chip
                      size="small"
                      label={hasCampaignData ? 'Active' : 'No blasts yet'}
                      sx={{
                        fontWeight: 700,
                        bgcolor: hasCampaignData ? 'rgba(46,158,91,0.12)' : 'rgba(182,138,55,0.1)',
                        color: hasCampaignData ? '#1F5A30' : GOLD_DEEP,
                      }}
                    />
                  </Box>

                  {emailsSent === 0 ? (
                    <Box sx={{
                      py: 3.5, px: 2, textAlign: 'center', borderRadius: 2.5,
                      bgcolor: 'rgba(182,138,55,0.04)', border: '1px dashed rgba(182,138,55,0.25)',
                    }}>
                      <SendIcon size={28} color={GOLD} style={{ marginBottom: 10, opacity: 0.85 }} />
                      <Typography sx={{ fontWeight: 700, color: INK_HEADING, mb: 0.5 }}>No email blasts sent yet</Typography>
                      <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED, mb: 2, maxWidth: 340, mx: 'auto' }}>
                        Send a deal to matched buyers from My Properties to start tracking opens and clicks here.
                      </Typography>
                      <Button
                        onClick={() => navigate('/user/properties')}
                        sx={{ ...goldOutlineButtonSx, borderRadius: 2 }}
                      >
                        Go to My Properties
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
                      <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' },
                        gap: 1.5,
                      }}>
                        {[
                          { label: 'Emails sent', value: emailsSent.toLocaleString() },
                          { label: 'Opens', value: opens.toLocaleString() },
                          { label: 'Clicks', value: clicks.toLocaleString() },
                        ].map((item) => (
                          <Box key={item.label} sx={{
                            p: 1.75, borderRadius: 2,
                            bgcolor: PAGE_BG, border: '1px solid rgba(182,138,55,0.1)',
                          }}>
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: INK_MUTED }}>
                              {item.label}
                            </Typography>
                            <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: INK_HEADING, mt: 0.35 }}>
                              {item.value}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      <RateRow label="Open rate" value={`${openRate}%`} pct={openRate} color="#2E9E5B" />
                      <RateRow label="Click-through rate" value={`${ctr}%`} pct={ctr} color={GOLD} />
                    </Box>
                  )}
                </Paper>
              </Grid>

              {/* SMS channel */}
              <Grid item xs={12} md={5}>
                <Paper sx={{
                  ...goldCard,
                  p: { xs: 2.5, md: 3 },
                  height: '100%',
                  position: 'relative',
                  overflow: 'hidden',
                  background: isVip
                    ? '#fff'
                    : 'linear-gradient(160deg, #1B1408 0%, #2A2110 55%, #3A2F16 100%)',
                  border: isVip ? '1px solid rgba(182,138,55,0.15)' : '1px solid rgba(239,213,138,0.28)',
                }}>
                  {!isVip && (
                    <Box sx={{
                      position: 'absolute', top: -40, right: -30,
                      width: 160, height: 160, borderRadius: '50%',
                      background: 'radial-gradient(circle, rgba(239,213,138,0.22) 0%, transparent 70%)',
                      pointerEvents: 'none',
                    }} />
                  )}

                  <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Box sx={{
                        width: 40, height: 40, borderRadius: 2,
                        display: 'grid', placeItems: 'center',
                        bgcolor: isVip ? 'rgba(182,138,55,0.12)' : 'rgba(239,213,138,0.14)',
                        color: isVip ? GOLD_DEEP : GOLD_HIGHLIGHT,
                      }}>
                        <PhoneIcon size={18} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: isVip ? INK_HEADING : '#fff' }}>
                          SMS Campaigns
                        </Typography>
                        <Typography sx={{ fontSize: '0.78rem', color: isVip ? INK_MUTED : 'rgba(247,243,233,0.65)' }}>
                          Text blast engagement
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      size="small"
                      icon={<CrownIcon size={12} />}
                      label="VIP"
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.68rem',
                        bgcolor: 'rgba(239,213,138,0.25)',
                        color: isVip ? GOLD_DEEP : GOLD_HIGHLIGHT,
                        '& .MuiChip-icon': { color: 'inherit' },
                      }}
                    />
                  </Box>

                  {isVip ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                      <RateRow label="SMS sent" value="—" pct={0} color={GOLD} />
                      <RateRow label="Click rate" value="—" pct={0} color="#2E9E5B" />
                      <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>
                        SMS analytics appear here once you launch a text blast from your listings.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ position: 'relative', pt: 1 }}>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: '#fff', mb: 0.75, letterSpacing: '-0.02em' }}>
                        Unlock SMS blast analytics
                      </Typography>
                      <Typography sx={{ fontSize: '0.88rem', color: 'rgba(247,243,233,0.72)', mb: 2.5, lineHeight: 1.55 }}>
                        Upgrade to VIP to launch text campaigns and see delivery, clicks, and buyer engagement in one place.
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2.5 }}>
                        {['Instant text alerts to matched buyers', 'SMS open & click tracking', 'Priority campaign placement'].map((line) => (
                          <Box key={line} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CheckCircle2Icon size={15} color={GOLD_HIGHLIGHT} />
                            <Typography sx={{ fontSize: '0.82rem', color: 'rgba(247,243,233,0.88)', fontWeight: 500 }}>
                              {line}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      <Button
                        fullWidth
                        startIcon={<CrownIcon size={15} />}
                        onClick={() => navigate('/user/subscription')}
                        sx={{ ...goldButtonSx, borderRadius: 2, py: 1.15 }}
                      >
                        Upgrade to VIP
                      </Button>
                    </Box>
                  )}
                </Paper>
              </Grid>

              {/* Pipeline shortcuts */}
              <Grid item xs={12}>
                <Paper sx={{
                  ...goldCard,
                  p: { xs: 2, md: 2.5 },
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
                  gap: 1.5,
                }}>
                  {[
                    {
                      icon: MessageSquareIcon,
                      title: 'Inbox conversations',
                      value: inboxLeads,
                      hint: unreadMessagesCount ? `${unreadMessagesCount} unread` : 'Open buyer chats',
                      to: '/user/inbox',
                    },
                    {
                      icon: UsersIcon,
                      title: 'Private buyer list',
                      value: privateBuyerCount,
                      hint: 'Upload or manage buyers',
                      to: '/user/my-buyers',
                    },
                    {
                      icon: BarChart2Icon,
                      title: 'Buyer activity',
                      value: messages,
                      hint: 'Views, opens & engagement',
                      to: '/user/buyer-activity',
                    },
                  ].map((item) => (
                    <Box
                      key={item.title}
                      onClick={() => navigate(item.to)}
                      sx={{
                        p: 2,
                        borderRadius: 2.25,
                        cursor: 'pointer',
                        border: '1px solid rgba(182,138,55,0.12)',
                        bgcolor: PAGE_BG,
                        transition: 'border-color 0.15s ease, transform 0.15s ease',
                        '&:hover': {
                          borderColor: 'rgba(182,138,55,0.4)',
                          transform: 'translateY(-1px)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{
                          width: 32, height: 32, borderRadius: 1.5,
                          display: 'grid', placeItems: 'center',
                          bgcolor: 'rgba(182,138,55,0.12)', color: GOLD_DEEP,
                        }}>
                          <item.icon size={15} />
                        </Box>
                        <ArrowRightIcon size={15} color={GOLD} />
                      </Box>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: INK_HEADING, letterSpacing: '-0.02em' }}>
                        {item.value.toLocaleString()}
                      </Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.86rem', color: INK_HEADING, mt: 0.15 }}>
                        {item.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: INK_MUTED, mt: 0.25 }}>
                        {item.hint}
                      </Typography>
                    </Box>
                  ))}
                </Paper>
              </Grid>
            </Grid>
          </>
        )}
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
    const planName = sub?.name || 'Basic';
    const limit = sub?.monthlyDealLimit;
    const currentPosted = sub?.dealsPostedThisPeriod || 0;
    const isUnlimited = limit === null || limit === undefined;
    const usagePct = !isUnlimited && limit > 0
      ? Math.min(100, Math.round((currentPosted / limit) * 100))
      : 0;
    const isVip = String(planName).toLowerCase().includes('vip');
    const isPremium = String(planName).toLowerCase().includes('premium');

    return (
      <Box sx={{ mt: 3 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography sx={{ ...sectionEyebrowSx, color: GOLD, mb: 0.5 }}>Billing</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.35rem', md: '1.55rem' }, color: INK_HEADING, letterSpacing: '-0.02em' }}>
            Your Subscription
          </Typography>
        </Box>

        <Paper sx={{
          ...goldCard,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'stretch',
        }}>
          {/* Plan summary — left */}
          <Box sx={{
            flex: 1,
            p: { xs: 2.75, md: 3.5 },
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            borderRight: { md: '1px solid rgba(182,138,55,0.12)' },
            borderBottom: { xs: '1px solid rgba(182,138,55,0.12)', md: 'none' },
          }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 48, height: 48, borderRadius: 2.25,
                  display: 'grid', placeItems: 'center',
                  background: 'linear-gradient(135deg, #1B1408 0%, #3A2F16 100%)',
                  color: GOLD_HIGHLIGHT,
                  boxShadow: '0 8px 20px rgba(27,20,8,0.25)',
                }}>
                  <CrownIcon size={22} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: INK_MUTED }}>
                    Active tier
                  </Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.75rem', color: INK_HEADING, letterSpacing: '-0.03em', lineHeight: 1.15 }}>
                    {planName}
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={String(planName).toUpperCase()}
                sx={{
                  fontWeight: 800,
                  fontSize: '0.68rem',
                  letterSpacing: '0.06em',
                  bgcolor: isVip || isPremium ? 'rgba(239,213,138,0.45)' : 'rgba(182,138,55,0.12)',
                  color: GOLD_DEEP,
                }}
              />
            </Box>

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1.5,
            }}>
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: PAGE_BG, border: '1px solid rgba(182,138,55,0.1)' }}>
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: INK_MUTED, mb: 0.5 }}>
                  Billing period
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
                  Monthly
                </Typography>
              </Box>
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: PAGE_BG, border: '1px solid rgba(182,138,55,0.1)' }}>
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: INK_MUTED, mb: 0.5 }}>
                  Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#2E9E5B' }} />
                  <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
                    Active
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Usage */}
            <Box sx={{
              p: 2.25,
              borderRadius: 2.25,
              border: '1px solid rgba(182,138,55,0.14)',
              bgcolor: '#fff',
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1.25 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: INK_HEADING }}>
                  Deal posting this period
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: GOLD_DEEP }}>
                  {currentPosted} / {isUnlimited ? '∞' : limit}
                </Typography>
              </Box>
              {!isUnlimited && limit > 0 ? (
                <>
                  <LinearProgress
                    variant="determinate"
                    value={usagePct}
                    sx={{
                      height: 8,
                      borderRadius: 999,
                      bgcolor: 'rgba(182,138,55,0.12)',
                      '& .MuiLinearProgress-bar': { bgcolor: GOLD, borderRadius: 999 },
                    }}
                  />
                  <Typography sx={{ mt: 1, fontSize: '0.78rem', color: INK_MUTED }}>
                    {Math.max(0, limit - currentPosted)} deal{limit - currentPosted === 1 ? '' : 's'} remaining this month
                  </Typography>
                </>
              ) : (
                <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED }}>
                  Unlimited deal posting on your plan.
                </Typography>
              )}
            </Box>
          </Box>

          {/* Actions — right rail */}
          <Box sx={{
            width: { xs: '100%', md: 280 },
            flexShrink: 0,
            p: { xs: 2.75, md: 3.5 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 2.5,
            background: 'linear-gradient(165deg, #1B1408 0%, #2A2110 50%, #3A2F16 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <Box sx={{
              position: 'absolute', top: -36, right: -28,
              width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(239,213,138,0.22) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />

            <Box sx={{ position: 'relative' }}>
              <Typography sx={{
                fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em',
                textTransform: 'uppercase', color: GOLD_HIGHLIGHT, mb: 1,
              }}>
                Manage plan
              </Typography>
              <Typography sx={{
                fontWeight: 800, fontSize: '1.15rem', color: '#fff',
                letterSpacing: '-0.02em', lineHeight: 1.3, mb: 0.75,
              }}>
                {isVip ? 'Your VIP plan is active' : isPremium ? 'You\'re on Premium' : 'Need more deal capacity?'}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: 'rgba(247,243,233,0.68)', lineHeight: 1.5 }}>
                {isVip || isPremium
                  ? 'Update billing, invoices, or change tiers anytime from the billing portal.'
                  : 'Upgrade for more monthly posts, matched-buyer blasts, and SMS campaigns.'}
              </Typography>
            </Box>

            <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowRightIcon size={15} />}
                onClick={() => navigate('/user/subscription')}
                sx={{ ...goldButtonSx, borderRadius: 2, py: 1.2 }}
              >
                Manage Subscription
              </Button>
              {!isVip && !isPremium && (
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<CrownIcon size={14} />}
                  onClick={() => navigate('/user/subscription')}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 2,
                    py: 1,
                    color: GOLD_HIGHLIGHT,
                    borderColor: 'rgba(239,213,138,0.35)',
                    '&:hover': {
                      borderColor: GOLD_HIGHLIGHT,
                      bgcolor: 'rgba(239,213,138,0.08)',
                    },
                  }}
                >
                  View upgrade plans
                </Button>
              )}
            </Box>
          </Box>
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
                    {photoUploading && (
                      <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(15,16,17,0.55)' }}>
                        <CircularProgress size={34} sx={{ color: GOLD_HIGHLIGHT }} />
                      </Box>
                    )}
                    <IconButton
                      component="label"
                      aria-label="Change profile photo"
                      disabled={photoUploading}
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