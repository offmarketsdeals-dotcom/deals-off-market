import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  CircularProgress,
  Button,
  Divider,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, X, MapPin, Heart, MessageSquare, Mail, Smartphone, Clock, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import ApiService from '../../api/api_service';
import { useSmsCost, SmsCostNote } from './SmsCost';

const INK = '#161616';
const INK_MUTED = '#7C786E';
const GOLD_DEEP = '#7B5A1F';

const timeAgo = (t) => {
  if (!t) return '—';
  const mins = Math.floor((Date.now() - new Date(t).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const Chip = ({ children, tone = 'neutral' }) => {
  const tones = {
    neutral: { bg: 'rgba(0,0,0,0.05)', fg: INK_MUTED },
    green: { bg: 'rgba(46,158,91,0.12)', fg: '#1F6B3A' },
    blue: { bg: 'rgba(47,111,179,0.12)', fg: '#2F6FB3' },
    gold: { bg: 'rgba(217,180,95,0.18)', fg: GOLD_DEEP },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.4,
        px: 0.75,
        py: 0.25,
        borderRadius: '6px',
        bgcolor: t.bg,
        color: t.fg,
        fontSize: '0.68rem',
        fontWeight: 700,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </Box>
  );
};

const useViewers = (propertyId, enabled) =>
  useQuery({
    queryKey: ['property-viewers', propertyId],
    queryFn: () => ApiService.getPropertyViewers(propertyId),
    enabled: enabled && !!propertyId,
    staleTime: 30_000,
    retry: false,
  });

// The viewer rows with their Message / Send Email / Send SMS actions. Used by
// the dialog below and by the property's analytics report.
export const PropertyViewersList = ({ propertyId, propertyTitle, enabled = true, maxHeight = '60vh' }) => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useViewers(propertyId, enabled);
  const viewers = data?.data?.viewers || [];
  const totalViews = data?.data?.totalViews ?? null;

  const [emailTo, setEmailTo] = React.useState(null);
  const [emailText, setEmailText] = React.useState('');
  const [emailSending, setEmailSending] = React.useState(false);
  const [channel, setChannel] = React.useState('email');
  const isSms = channel === 'sms';
  const queryClient = useQueryClient();
  const sms = useSmsCost(isSms && !!emailTo, propertyTitle, emailText);

  const compose = (userId, next) => {
    setEmailTo(emailTo === userId && channel === next ? null : userId);
    setChannel(next);
    setEmailText('');
  };

  const handleSendEmail = async (userId) => {
    if (!userId || emailSending) return;
    setEmailSending(true);
    try {
      if (isSms) await ApiService.textPropertyViewer(propertyId, userId, emailText.trim());
      else await ApiService.emailPropertyViewer(propertyId, userId, emailText.trim());
      toast.success(isSms ? 'Text sent' : 'Email sent');
      if (isSms) queryClient.invalidateQueries({ queryKey: ['sms-credits'] });
      setEmailTo(null);
      setEmailText('');
    } catch (e) {
      toast.error(e?.message || 'Could not send the message');
    } finally {
      setEmailSending(false);
    }
  };

  const handleMessage = async (userId) => {
    if (!userId) return;
    try {
      const res = await ApiService.getChatId(userId, propertyId);
      const chatId = res?.data?._id || res?.data?.chatId || res?.data;
      if (chatId) navigate(`/user/inbox?chatId=${chatId}`);
      else navigate('/user/inbox');
    } catch (e) {
      toast.error(e?.message || 'Could not open chat');
    }
  };

  return (
    <>
        {isLoading && (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress size={28} sx={{ color: GOLD_DEEP }} />
          </Box>
        )}

        {isError && (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            {error?.upgrade && typeof error.registeredViewers === 'number' && (
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mb: 2 }}>
                {[[error.totalViews, 'total views'], [error.registeredViewers, `registered buyer${error.registeredViewers === 1 ? '' : 's'} viewed`]].map(([n, label]) => (
                  <Box key={label}>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', color: INK, lineHeight: 1.1 }}>{Number(n || 0).toLocaleString('en-US')}</Typography>
                    <Typography sx={{ fontSize: '0.76rem', color: INK_MUTED }}>{label}</Typography>
                  </Box>
                ))}
              </Box>
            )}
            <Typography sx={{ fontWeight: 700, color: INK, mb: 0.5 }}>
              {error?.upgrade ? 'Their names and contact details are a VIP feature' : 'Could not load viewers'}
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED, mb: 2 }}>
              {error?.upgrade
                ? 'VIP members see which buyers viewed, get the contact details of those who agreed to share them, and can email or text those who allow it.'
                : error?.message || 'Please try again in a moment.'}
            </Typography>
            {error?.upgrade && (
              <Button
                onClick={() => navigate('/user/subscription')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  color: '#1B1408',
                  background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                  borderRadius: '9px',
                  px: 2,
                  border: '1px solid rgba(184,139,56,0.7)',
                }}
              >
                Upgrade to VIP to See Who Viewed Your Property
              </Button>
            )}
          </Box>
        )}

        {!isLoading && !isError && viewers.length === 0 && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                mx: 'auto',
                mb: 1.5,
                borderRadius: '12px',
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(47,111,179,0.1)',
                color: '#2F6FB3',
              }}
            >
              <UserRound size={22} />
            </Box>
            <Typography sx={{ fontWeight: 800, color: INK, mb: 0.4 }}>No identified viewers yet</Typography>
            <Typography sx={{ fontSize: '0.84rem', color: INK_MUTED, maxWidth: 340, mx: 'auto' }}>
              {typeof totalViews === 'number' && totalViews > 0
                ? `${totalViews.toLocaleString('en-US')} total views so far — most were anonymous. Logged-in buyers who view, save, or message will appear here.`
                : 'When buyers open, save, or message about this listing, they will show up here.'}
            </Typography>
          </Box>
        )}

        {!isLoading && !isError && viewers.length > 0 && (
          <Box sx={{ maxHeight, overflowY: 'auto' }}>
            {viewers.map((v, i) => (
              <Box key={v.id || i}>
                {i > 0 && <Divider />}
                <Box sx={{ px: 2.5, py: 1.75, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                  {v.imgUrl ? (
                    <Box
                      component="img"
                      src={v.imgUrl}
                      alt=""
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        flexShrink: 0,
                        border: '1px solid rgba(0,0,0,0.08)',
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'rgba(182,138,55,0.14)',
                        color: GOLD_DEEP,
                        fontWeight: 800,
                        fontSize: '0.95rem',
                      }}
                    >
                      {(v.name || '?').charAt(0).toUpperCase()}
                    </Box>
                  )}

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '0.92rem', color: INK, lineHeight: 1.2 }}>
                      {v.name}
                    </Typography>
                    {(v.email || v.phone) ? (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25, mt: 0.25, fontSize: '0.78rem', wordBreak: 'break-word' }}>
                        {v.email && <Box component="a" href={`mailto:${v.email}`} sx={{ color: GOLD_DEEP, fontWeight: 700 }}>{v.email}</Box>}
                        {v.phone && <Box component="a" href={`tel:${v.phone}`} sx={{ color: GOLD_DEEP, fontWeight: 700 }}>{v.phone}</Box>}
                      </Box>
                    ) : v.userId && (
                      <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, mt: 0.15 }}>
                        Reach this buyer with the buttons below.
                      </Typography>
                    )}
                    {v.isPrivate && (
                      <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, mt: 0.15 }}>
                        This buyer chose to keep their profile private.
                      </Typography>
                    )}

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mt: 0.85 }}>
                      <Chip tone="blue">
                        <Eye size={11} /> {v.viewCount} visit{v.viewCount === 1 ? '' : 's'}
                      </Chip>
                      <Chip>
                        <Clock size={11} /> {timeAgo(v.lastViewedAt)}
                      </Chip>
                      {v.location && (
                        <Chip>
                          <MapPin size={11} /> {v.location}
                        </Chip>
                      )}
                      {v.saved && (
                        <Chip tone="green">
                          <Heart size={11} /> Saved
                        </Chip>
                      )}
                      {v.buyBoxCompleted && <Chip tone="gold">Buy Box</Chip>}
                      {v.contacted && (
                        <Chip tone="green">
                          <MessageSquare size={11} /> Messaged
                        </Chip>
                      )}
                    </Box>

                    {v.userId && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.1 }}>
                        <Button
                          size="small"
                          onClick={() => handleMessage(v.userId)}
                          startIcon={<MessageSquare size={13} />}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            color: GOLD_DEEP,
                            border: '1px solid rgba(182,138,55,0.4)',
                            borderRadius: '7px',
                            px: 1,
                            py: 0.25,
                            minHeight: 28,
                            bgcolor: '#fff',
                            '&:hover': { bgcolor: 'rgba(217,180,95,0.12)' },
                          }}
                        >
                          Message
                        </Button>
                        {v.contactable && (
                          <Button
                            size="small"
                            onClick={() => compose(v.userId, 'email')}
                            startIcon={<Mail size={13} />}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              color: INK_MUTED,
                              border: '1px solid rgba(0,0,0,0.1)',
                              borderRadius: '7px',
                              px: 1,
                              py: 0.25,
                              minHeight: 28,
                              bgcolor: '#fff',
                              '&:hover': { bgcolor: 'rgba(0,0,0,0.03)', color: INK },
                            }}
                          >
                            Send Email
                          </Button>
                        )}
                        {v.smsAllowed && (
                          <Button
                            size="small"
                            onClick={() => compose(v.userId, 'sms')}
                            startIcon={<Smartphone size={13} />}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              color: INK_MUTED,
                              border: '1px solid rgba(0,0,0,0.1)',
                              borderRadius: '7px',
                              px: 1,
                              py: 0.25,
                              minHeight: 28,
                              bgcolor: '#fff',
                              '&:hover': { bgcolor: 'rgba(0,0,0,0.03)', color: INK },
                            }}
                          >
                            Send SMS
                          </Button>
                        )}
                      </Box>
                    )}

                    {emailTo && emailTo === v.userId && (
                      <Box sx={{ mt: 1.25 }}>
                        <Box
                          component="textarea"
                          value={emailText}
                          onChange={(e) => setEmailText(e.target.value)}
                          maxLength={isSms ? 300 : 2000}
                          rows={3}
                          placeholder={isSms
                            ? 'Write a short text (300 characters). It is sent from DealsOffMarket and your number stays private.'
                            : 'Write your message. It is sent from DealsOffMarket and your contact details stay private.'}
                          sx={{
                            width: '100%',
                            boxSizing: 'border-box',
                            p: 1,
                            fontFamily: 'inherit',
                            fontSize: '0.8rem',
                            border: '1px solid rgba(0,0,0,0.15)',
                            borderRadius: '8px',
                            resize: 'vertical',
                          }}
                        />
                        {isSms && <SmsCostNote {...sms} />}
                        <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75 }}>
                          <Button
                            size="small"
                            disabled={emailSending || emailText.trim().length < 2 || (isSms && sms.short)}
                            onClick={() => handleSendEmail(v.userId)}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              color: '#161616',
                              background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                              borderRadius: '7px',
                              px: 1.5,
                              minHeight: 28,
                              '&:hover': { bgcolor: '#6a4d1a' },
                            }}
                          >
                            {emailSending ? 'Sending…' : isSms ? 'Send text' : 'Send email'}
                          </Button>
                          <Button
                            size="small"
                            onClick={() => setEmailTo(null)}
                            sx={{ textTransform: 'none', fontSize: '0.72rem', color: INK_MUTED, minHeight: 28 }}
                          >
                            Cancel
                          </Button>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        )}
    </>
  );
};

const PropertyViewersDialog = ({ open, onClose, property }) => {
  const propertyId = property?._id;
  const title =
    property?.title ||
    property?.location?.address?.streetAddress ||
    'this property';

  const { data, isLoading, isError } = useViewers(propertyId, open);
  const viewers = data?.data?.viewers || [];
  const totalViews = data?.data?.totalViews ?? null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '16px',
          border: '1px solid rgba(182,138,55,0.22)',
          boxShadow: '0 28px 56px -24px rgba(20,18,10,0.45)',
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.25,
          pr: 1,
          py: 2,
          px: 2.5,
          bgcolor: '#FBF8F1',
          borderBottom: '1px solid rgba(0,0,0,0.06)',
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '11px',
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'rgba(47,111,179,0.12)',
            color: '#2F6FB3',
            flexShrink: 0,
          }}
        >
          <Eye size={20} strokeWidth={2.3} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: INK, lineHeight: 1.25 }}>
            Who Viewed This Property
          </Typography>
          <Typography
            sx={{
              fontSize: '0.78rem',
              color: INK_MUTED,
              mt: 0.25,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
            {!isLoading && !isError && (
              <>
                {' '}· {viewers.filter((v) => v.userId).length} identified
                {typeof totalViews === 'number' ? ` · ${totalViews.toLocaleString('en-US')} total views` : ''}
              </>
            )}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" sx={{ color: INK_MUTED }}>
          <X size={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <PropertyViewersList propertyId={propertyId} propertyTitle={property?.title} enabled={open} />
      </DialogContent>
    </Dialog>
  );
};

export default PropertyViewersDialog;
