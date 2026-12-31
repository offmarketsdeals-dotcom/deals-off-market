import React, { useEffect, useState } from 'react';
import { cleanPhone } from '../../utils/contactValidation';
import { Box, Typography, Button, InputBase, CircularProgress, IconButton, Avatar, Switch } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import LanguageIcon from '@mui/icons-material/Language';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import FacebookIcon from '@mui/icons-material/Facebook';
import AddIcon from '@mui/icons-material/Add';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import useViewMode from '../../hooks/useViewMode';
import { useIsSeller } from '../../layouts/TopNavLayout';
import { uploadImage } from '../../utils/upload';
import { D, cardSx, goldBtnSx, outlineBtnSx } from '../../theme/design';

// Fills the rest of its column, so the two columns share one bottom edge.
const lastCardSx = { flex: 1, display: 'flex', flexDirection: 'column' };
const Card = ({ title, sub, children, sx }) => (
  <Box sx={{ ...cardSx, p: 3, ...sx }}>
    <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>{title}</Typography>
    <Typography sx={{ color: D.muted, fontSize: '0.85rem', mb: 2 }}>{sub}</Typography>
    {children}
  </Box>
);
const Label = ({ children, req }) => (
  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, mb: 0.5, mt: 1.5 }}>{children}{req && <Box component="span" sx={{ color: '#C0392B' }}> *</Box>}</Typography>
);
const Field = ({ icon, value, onChange, placeholder, type = 'text', end, multiline, rows, readOnly }) => (
  <Box sx={{ display: 'flex', alignItems: multiline ? 'flex-start' : 'center', gap: 1, px: 1.5, py: multiline ? 1 : 0, minHeight: multiline ? 0 : 38, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', '&:focus-within': { borderColor: D.gold } }}>
    {icon && <Box sx={{ color: D.muted, display: 'grid' }}>{icon}</Box>}
    <InputBase fullWidth value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} type={type} multiline={multiline} rows={rows} readOnly={readOnly} sx={{ fontSize: '0.9rem' }} />
    {end}
  </Box>
);
const Shortcut = ({ label, value, link, bg, bd, to }) => (
  <Box component={Link} to={to} sx={{ textDecoration: 'none', color: D.ink, bgcolor: bg, border: `1px solid ${bd}`, borderRadius: '10px', px: 2, py: 1.25, display: 'block' }}>
    <Typography sx={{ fontSize: '0.75rem', color: D.muted }}>{label}</Typography>
    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{value}</Typography>
    <Typography sx={{ fontSize: '0.75rem', color: D.goldDark, fontWeight: 600 }}>{link} →</Typography>
  </Box>
);
const SellerShortcut = ({ title, link, bg, bd, color, to }) => (
  <Box component={Link} to={to} sx={{ textDecoration: 'none', bgcolor: bg, border: `1px solid ${bd}`, borderRadius: '8px', px: 1.75, py: 1, display: 'block' }}>
    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color }}>{title} →</Typography>
    <Typography sx={{ fontSize: '0.74rem', color: D.muted }}>{link}</Typography>
  </Box>
);
const Chip2 = ({ children, onDelete }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1.25, py: 0.4, border: `1px solid ${D.line}`, borderRadius: '8px', bgcolor: D.bg, fontSize: '0.8rem' }}>
    {children}{onDelete && <Box component="span" onClick={onDelete} sx={{ cursor: 'pointer', color: D.muted, ml: 0.5 }}>×</Box>}
  </Box>
);

const MyProfile = () => {
  document.title = 'My Profile | DealsOffMarket';
  const navigate = useNavigate();
  const { user, dispatch } = useApp();
  const isSeller = useIsSeller();
  const [mode] = useViewMode(isSeller || user?.signupRole === 'seller' ? 'seller' : 'buyer');
  const seller = mode === 'seller';

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [company, setCompany] = useState(user?.companyName || '');
  const [bio, setBio] = useState(user?.aboutMe || '');
  const [facebook, setFacebook] = useState(user?.facebook || '');
  const [linkedin, setLinkedin] = useState(user?.linkedin || '');
  const [website, setWebsite] = useState(user?.website || '');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [show, setShow] = useState({ o: false, n: false });
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || ''); setPhone(user.phone || ''); setCompany(user.companyName || ''); setBio(user.aboutMe || '');
    setFacebook(user.facebook || ''); setLinkedin(user.linkedin || ''); setWebsite(user.website || '');
  }, [user]);

  const { data: wl } = useQuery({ queryKey: ['my-watchlist'], queryFn: () => ApiService.getMyWatchlist(), staleTime: 30_000 });
  const { data: bb, isLoading: bbLoading } = useQuery({ queryKey: ['my-buybox'], queryFn: () => ApiService.getMyBoxBuy(), staleTime: 30_000 });
  const { data: stats } = useQuery({ queryKey: ['property-stats'], queryFn: () => ApiService.getPropertyStats(), staleTime: 30_000 });
  const { data: bc } = useQuery({ queryKey: ['my-buyer-count'], queryFn: () => ApiService.getBuyerCount(), enabled: isSeller, staleTime: 30_000 });
  const { data: sub } = useQuery({ queryKey: ['my-subscription'], queryFn: () => ApiService.getMySubscription(), staleTime: 60_000 });
  const { data: offerData } = useQuery({ queryKey: ['profile-offers-sent'], queryFn: () => ApiService.getActivityHub({ mode: 'buyer', range: 'all', limit: 1 }), staleTime: 30_000 });

  const watchCount = (wl?.data || []).length;
  const buyboxRaw = bb?.data || null;
  const buybox = buyboxRaw && ((buyboxRaw.locations || []).length > 0) ? buyboxRaw : null;
  const markets = (buybox?.locations || []).map((l) => [l.address?.city, l.address?.state].filter(Boolean).join(', ')).filter(Boolean);
  const propCount = stats?.data?.totalProperties || 0;
  const buyers = bc?.data?.count ?? 0;
  const plan = sub?.data?.current;
  const vip = /vip/i.test(String(plan?.plan || plan?.name || plan?.tier || ''));
  const offersSent = offerData?.data?.stats?.offers ?? 0;
  const since = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null;
  const initials = (user?.name || '?').split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('');

  const saveProfile = async () => {
    if (!name.trim() || !phone.trim()) { toast.error('Name and phone are required'); return; }
    setSaving(true);
    try {
      const res = await ApiService.updateProfile({ name: name.trim(), phone, aboutMe: bio, companyName: company, facebook, linkedin, website });
      if (res?.data) dispatch({ type: 'SET_USER', payload: res.data });
      toast.success('Profile updated');
    } catch (e) { toast.error(e?.message || 'Failed to update profile'); } finally { setSaving(false); }
  };
  const savePw = async () => {
    if (!oldPw || !newPw) { toast.error('Please fill both password fields'); return; }
    setPwSaving(true);
    try { await ApiService.updatePassword({ currentPassword: oldPw, newPassword: newPw }); toast.success('Password updated'); setOldPw(''); setNewPw(''); }
    catch (e) { toast.error(e?.message || 'Failed to update password'); } finally { setPwSaving(false); }
  };
  const onPhoto = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(f.type) || f.size > 5 * 1024 * 1024) { toast.error('Choose a PNG/JPG/WebP/GIF under 5 MB'); return; }
    setPhotoBusy(true);
    try {
      const url = await uploadImage(f);
      const res = await ApiService.updateProfile({ imgUrl: url });
      if (res?.data) dispatch({ type: 'SET_USER', payload: res.data });
      toast.success('Profile photo updated');
    } catch (err) { toast.error(err?.message || 'Could not update photo'); } finally { setPhotoBusy(false); }
  };

  const setPrivacy = async (hideFromSellers) => {
    try {
      const res = await ApiService.updateProfile({ hideFromSellers });
      if (res?.data) dispatch({ type: 'SET_USER', payload: res.data });
      toast.success(hideFromSellers ? 'Your profile is now private' : 'Sellers can see you again');
    } catch (e) { toast.error(e?.message || 'Could not save the privacy setting'); }
  };
  const privacyRow = (
    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, p: 1.5, border: `1px solid ${D.line}`, borderRadius: '10px' }}>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>Keep my profile private</Typography>
        <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>Sellers won't see your name when you view or save their property. If you message a seller, they will see it.</Typography>
      </Box>
      <Switch checked={Boolean(user?.hideFromSellers)} onChange={(e) => setPrivacy(e.target.checked)} inputProps={{ 'aria-label': 'Keep my profile private' }} />
    </Box>
  );

  // Both are off until the person turns them on.
  const setSharing = async (field, value, done) => {
    try {
      const res = await ApiService.updateProfile({ [field]: value });
      if (res?.data) dispatch({ type: 'SET_USER', payload: res.data });
      toast.success(done);
    } catch (e) { toast.error(e?.message || 'Could not save the setting'); }
  };
  const toggleRow = (title, text, checked, onChange, disabled) => (
    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, p: 1.5, border: `1px solid ${D.line}`, borderRadius: '10px' }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>{title}</Typography>
        <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{text}</Typography>
      </Box>
      <Switch checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} inputProps={{ 'aria-label': title }} />
    </Box>
  );
  const shareRow = toggleRow(
    'Share my profile with sellers',
    user?.hideFromSellers
      ? 'Your profile is set to private, so sellers cannot see who you are even if this is on. Turn off "Keep my profile private" for this to apply.'
      : 'When on, VIP sellers can see your name, email address and phone number when you view their property, and can contact you. Messages sent through DealsOffMarket still follow your email alert and text message settings.',
    user?.shareProfileWithSellers === true,
    (v) => setSharing('shareProfileWithSellers', v, v ? 'VIP sellers can now see your name, email and phone' : 'Sellers can no longer see who you are'),
  );
  const smsRow = toggleRow(
    'Marketing text messages',
    user?.phone
      ? 'I agree to receive marketing text messages from DealsOffMarket, including property messages sent through it by sellers, at my profile phone number. Message and data rates may apply. Message frequency varies. Reply STOP to opt out. Consent is not a condition of purchase.'
      : 'Add a phone number to your profile to turn this on.',
    user?.smsMarketingConsent === true,
    (v) => setSharing('smsMarketingConsent', v, v ? 'Text messages turned on' : 'Text messages turned off'),
    !user?.phone && user?.smsMarketingConsent !== true,
  );

  const pwEye = (k) => (
    <IconButton size="small" onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}>{show[k] ? <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} /> : <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />}</IconButton>
  );

  const personal = (
    <Card title="Personal Details" sub="Your name, phone, and login email address">
      <Box sx={{ display: 'grid', gridTemplateColumns: seller ? '1fr' : { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}>
        <Box><Label req>Full Name</Label><Field value={name} onChange={setName} /></Box>
        <Box><Label req>Phone Number</Label><Field icon={<PhoneOutlinedIcon sx={{ fontSize: 18 }} />} value={phone} onChange={(v) => setPhone(cleanPhone(v))} type="tel" /></Box>
      </Box>
      <Label req>Email Address</Label><Field icon={<MailOutlineIcon sx={{ fontSize: 18 }} />} value={user?.email || ''} readOnly />
      {seller && (<><Label>Company / Business Name</Label><Field value={company} onChange={setCompany} placeholder="Your company or business name" /></>)}
    </Card>
  );
  const sharing = (
    <Card title="Privacy & Messages" sub="Your choices when you browse other sellers' properties">
      <Box sx={{ mt: -2 }}>{privacyRow}{shareRow}{smsRow}</Box>
    </Card>
  );
  const security = (
    <Card title="Security & Password" sub="Update your login password and security settings" sx={lastCardSx}>
      <Box>
        <Box><Label>Current Password</Label><Field type={show.o ? 'text' : 'password'} value={oldPw} onChange={setOldPw} end={pwEye('o')} /></Box>
        <Box><Label>New Password</Label><Field type={show.n ? 'text' : 'password'} value={newPw} onChange={setNewPw} end={pwEye('n')} /></Box>
      </Box>
      <Box sx={{ textAlign: 'right', mt: 'auto', pt: 2 }}><Button onClick={savePw} disabled={pwSaving} sx={{ ...outlineBtnSx }}>{pwSaving ? 'Updating…' : 'Update Password'}</Button></Box>
    </Card>
  );
  const websiteField = <Box><Label>Website / Portfolio</Label><Field icon={<LanguageIcon sx={{ fontSize: 18 }} />} value={website} onChange={setWebsite} placeholder="https://" /></Box>;
  const facebookField = <Box><Label>Facebook</Label><Field icon={<FacebookIcon sx={{ fontSize: 18 }} />} value={facebook} onChange={setFacebook} placeholder="facebook.com/yourpage" /></Box>;
  const linkedinField = <Box><Label>LinkedIn</Label><Field icon={<LinkedInIcon sx={{ fontSize: 18 }} />} value={linkedin} onChange={setLinkedin} placeholder="linkedin.com/in/yourname" /></Box>;

  const saveRow = <Box sx={{ textAlign: 'right', mt: 'auto', pt: 2 }}><Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={saveProfile} disabled={saving} sx={goldBtnSx}>{saving ? 'Saving…' : 'Save Profile Changes'}</Button></Box>;

  return (
    <Box sx={{ maxWidth: 1300, mx: 'auto' }}>
      <Typography sx={{ fontSize: '0.8rem', color: D.muted, mb: 1.5 }}>Home &nbsp;/&nbsp; Settings &nbsp;/&nbsp; <b style={{ color: D.ink }}>My Profile</b></Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: '1.75rem', fontWeight: 700 }}>My Profile</Typography>
          <Typography sx={{ color: D.muted }}>{seller ? 'Manage your investor account, seller bio, and platform preferences.' : 'Manage your investor account, buyer preferences, and platform security.'}</Typography>
        </Box>
        {seller && <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} startIcon={<AddIcon sx={{ fontSize: 18 }} />} onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>Post a Property</Button>}
      </Box>

      <Box sx={{ ...cardSx, p: 3, mb: 2.5, display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center', flexWrap: { xs: 'wrap', md: 'nowrap' }, flex: '1 1 420px', minWidth: 0 }}>
          <Box component="label" sx={{ cursor: 'pointer', position: 'relative' }} title="Change photo">
            <Avatar src={user?.imgUrl} sx={{ width: seller ? 64 : 84, height: seller ? 64 : 84, bgcolor: D.goldSoft, color: D.goldDark, fontWeight: 700, fontSize: '1.5rem', border: `2px solid ${D.gold}` }}>{initials}</Avatar>
            {photoBusy && <CircularProgress size={20} sx={{ position: 'absolute', top: 'calc(50% - 10px)', left: 'calc(50% - 10px)', color: D.gold }} />}
            <input type="file" accept="image/*" hidden onChange={onPhoto} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 700, fontSize: '1.3rem' }}>{user?.name}</Typography>
              {vip && <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600, bgcolor: D.green, color: D.greenInk }}>✓ VIP Verified</Box>}
              <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600, bgcolor: seller ? D.amber : D.blue, color: seller ? D.amberInk : D.blueInk }}>{seller ? 'Seller & Wholesaler' : 'Buyer Profile'}</Box>
            </Box>
            {!seller && <Typography sx={{ color: D.muted, fontSize: '0.88rem', mb: 0.5 }}>Active Off-Market Buyer • Investor</Typography>}
            <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', color: D.muted, fontSize: '0.82rem' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><MailOutlineIcon sx={{ fontSize: 16 }} />{user?.email}</Box>
              {user?.phone && <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><PhoneOutlinedIcon sx={{ fontSize: 16 }} />{user.phone}</Box>}
              {since && <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} />Member since {since}</Box>}
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', flex: { xs: '1 1 100%', md: '0 0 auto' }, ml: { md: 'auto' }, minWidth: 0, '& > a': { flex: { xs: '1 1 0', md: '0 0 auto' }, minWidth: { xs: 0, md: 140 } } }}>
          {seller ? (
            <>
              <SellerShortcut title={`My Properties: ${propCount}`} link={`View ${propCount} listing${propCount === 1 ? '' : 's'}`} bg={D.blue} bd="#C9DBF3" color={D.blueInk} to="/user/properties" />
              <SellerShortcut title={`Private Buyers: ${buyers}`} link={`Manage ${buyers} private buyer${buyers === 1 ? '' : 's'}`} bg={D.green} bd="#BFE0CF" color={D.greenInk} to="/user/my-buyers" />
              <SellerShortcut title={`VIP Plan: ${vip ? 'Active' : 'Not active'}`} link="Manage subscription" bg={D.amber} bd="#EBD9A8" color={D.amberInk} to="/user/subscription" />
            </>
          ) : (
            <>
              <Shortcut label="Watchlist" value={`${watchCount} Saved Deal${watchCount === 1 ? '' : 's'}`} link="View Watchlist" bg={D.blue} bd="#C9DBF3" to="/user/watchlist" />
              <Shortcut label="Offers Sent" value={`${offersSent} Sent`} link="View Offers" bg={D.green} bd="#BFE0CF" to="/user/inbox" />
              <Shortcut label="Buy Box" value={markets.length ? markets.slice(0, 2).join(' & ') : 'Not set up'} link={buybox ? 'Edit Buy Box' : 'Set Up Buy Box'} bg={D.amber} bd="#EBD9A8" to="/user/buy-box" />
            </>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5, alignItems: 'stretch' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>{personal}{seller && sharing}{security}</Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {seller ? (
            <>
              <Card title="Seller & Wholesaler Bio" sub="Public details visible to verified buyers on the platform">
                <Label>About Me / Bio</Label>
                <Field multiline rows={3} value={bio} onChange={setBio} placeholder="Tell buyers who you are and what you sell." />
                {[['Primary Markets', markets.join(' • ')], ['Investment Focus', [].concat(buyboxRaw?.propertyType || []).join(', ')]].map(([k, v]) => (
                  <Box key={k}>
                    <Label>{k}</Label>
                    <Typography sx={{ fontSize: '0.85rem', color: D.muted }}>
                      {v || <Box component={Link} to="/user/buy-box" sx={{ color: D.goldDark, fontWeight: 600, textDecoration: 'none' }}>Add in your Buy Box</Box>}
                    </Typography>
                  </Box>
                ))}
              </Card>
              <Card title="Contact & Social Links" sub="Connect with buyers across external platforms" sx={lastCardSx}>
                {websiteField}
                {linkedinField}
                {facebookField}
                {saveRow}
              </Card>
            </>
          ) : (
            <Card title="Buyer Preferences & Bio" sub="How sellers and matching partners see you" sx={lastCardSx}>
              <Label>Target Markets</Label>
              {bbLoading ? <CircularProgress size={18} sx={{ color: D.gold }} /> : (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                  {markets.map((m) => <Chip2 key={m}>{m}</Chip2>)}
                  {buybox && <Box component={Link} to="/user/buy-box" sx={{ textDecoration: 'none', color: D.goldDark, fontWeight: 600, fontSize: '0.8rem', border: `1px dashed ${D.gold}`, borderRadius: '8px', px: 1.25, py: 0.4 }}>+ Edit Buy Box</Box>}
                </Box>
              )}
              {!buybox && !bbLoading && (
                <Box sx={{ mt: 2, p: 2, bgcolor: D.goldSoft, border: `1px solid ${D.line}`, borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Box><Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Add your Buy Box</Typography><Typography sx={{ fontSize: '0.78rem', color: D.muted }}>Tell sellers what you buy to get matched with deals.</Typography></Box>
                  <Button size="small" onClick={() => navigate('/user/buy-box')} sx={goldBtnSx}>Add Buy Box</Button>
                </Box>
              )}
              <Label>About Me / Bio</Label>
              <Field multiline rows={4} value={bio} onChange={setBio} placeholder="Describe what you buy and how you close." />
              {websiteField}
              {linkedinField}
              {facebookField}
              {privacyRow}
              {shareRow}
              {smsRow}
              {saveRow}
            </Card>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default MyProfile;
