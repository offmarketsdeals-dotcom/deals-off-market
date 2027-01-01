import React, { useMemo, useState } from 'react';
import {
  Box, Typography, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Checkbox, FormControlLabel, Tabs, Tab,
} from '@mui/material';
import { Mail, Smartphone, Plus, Send, Trash2 } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ApiService from '../../api/api_service';
import { D, cardSx, goldBtnSx, outlineBtnSx } from '../../theme/design';

const SMS_MAX = 300;
const EMAIL_MAX = 5000;

// Why a contact is left out, in the server's own categories.
const REASONS = {
  unsubscribed: 'Unsubscribed from your emails',
  noPhone: 'No phone number',
  invalidPhone: 'Phone number cannot receive texts',
  optedOut: 'Opted out of texts',
  noSmsConsent: 'No SMS consent recorded',
  duplicate: 'Duplicate contact',
  recentlyContacted: 'Already sent a campaign in the last 24 hours',
  removed: 'Removed from your list',
  noCredits: 'Not enough SMS credits',
};

const when = (t) => (t ? new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const num = (n) => Number(n || 0).toLocaleString('en-US');
const pct = (n) => (n === null || n === undefined ? '—' : `${n}%`);

const statList = (channel, s = {}) =>
  channel === 'email'
    ? [['Recipients', num(s.recipients)], ['Sent', num(s.sent)], ['Failed', num(s.failed)], ['Skipped', num(s.skipped)], ['Waiting', num(s.queued)],
      ['Opens', num(s.opens)], ['Clicks', num(s.clicks)], ['Unsubscribes', num(s.unsubscribes)], ['Open rate', pct(s.openRate)], ['Click rate', pct(s.clickRate)]]
    : [['Recipients', num(s.recipients)], ['Sent', num(s.sent)], ['Failed', num(s.failed)], ['Skipped', num(s.skipped)], ['Waiting', num(s.queued)],
      ['Delivered', num(s.delivered)], ['Replies', num(s.replies)], ['Opt-outs', num(s.optOuts)], ['Delivery rate', pct(s.deliveryRate)], ['Reply rate', pct(s.replyRate)]];

const Stats = ({ channel, stats }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(5, minmax(0,1fr))' }, gap: 1 }}>
    {statList(channel, stats).map(([label, value]) => (
      <Box key={label} sx={{ p: 1, border: `1px solid ${D.line}`, borderRadius: '8px', bgcolor: '#fff' }}>
        <Typography sx={{ fontSize: '1.05rem', fontWeight: 800, color: D.ink, lineHeight: 1.2 }}>{value}</Typography>
        <Typography sx={{ fontSize: '0.7rem', color: D.muted }}>{label}</Typography>
      </Box>
    ))}
  </Box>
);

const Pill = ({ children, bg = '#F1EEE7', color = D.muted }) => (
  <Box component="span" sx={{ px: 0.9, py: 0.2, borderRadius: '6px', fontSize: '0.7rem', fontWeight: 700, bgcolor: bg, color, whiteSpace: 'nowrap' }}>{children}</Box>
);
const STATUS = {
  draft: ['Draft', '#F1EEE7', D.muted],
  sending: ['Sending', D.amber, D.amberInk],
  sent: ['Sent', D.green, D.greenInk],
};

// Sends, and keeps going while each call makes progress. Texts outside sending
// hours stay queued ("deferred") and need another send later.
const sendAll = async (id) => {
  let previous = Infinity;
  let result = {};
  for (let i = 0; i < 8; i += 1) {
    const res = await ApiService.sendCampaign(id);
    result = res?.data || {};
    if (result.status !== 'sending') break;
    if (!(result.remaining > (result.deferred || 0)) || result.remaining >= previous) break;
    previous = result.remaining;
  }
  return result;
};

const reportSend = (result) => {
  if (result.status === 'sent') {
    toast.success(`Campaign finished. ${num(result.stats?.sent)} sent.`, { duration: 6000 });
  } else if (result.deferred > 0) {
    toast(`${num(result.deferred)} texts are waiting for sending hours (11am to 9pm Eastern). Press "Continue sending" then.`, { duration: 9000 });
  } else {
    toast(`${num(result.remaining)} are still waiting. Press "Continue sending".`, { duration: 7000 });
  }
};

const Audience = ({ preview }) => (
  <Box role="status" sx={{ p: 1.5, border: `1px solid ${D.line}`, borderRadius: '10px', bgcolor: D.goldSoft }}>
    <Typography sx={{ fontWeight: 800, fontSize: '0.92rem' }}>
      {num(preview.eligible)} of {num(preview.matched)} contacts will receive this
    </Typography>
    {Object.entries(preview.excluded || {}).map(([key, count]) => (
      <Typography key={key} sx={{ fontSize: '0.8rem', color: D.muted }}>{num(count)} left out: {REASONS[key] || key}</Typography>
    ))}
  </Box>
);

// The seller's SMS balance and the packages that add to it.
// `saved`: the seller can no longer send, but their credits are still theirs.
const SmsCredits = ({ saved, vip, canBuy = true }) => {
  const [busy, setBusy] = useState('');
  const { data } = useQuery({
    queryKey: ['sms-credits'],
    queryFn: () => ApiService.getSmsCredits(),
    // Coming back from the checkout, ask again until the payment shows.
    refetchInterval: window.location.search.includes('sms=paid') ? 10000 : false,
  });
  const credits = data?.data;
  if (!credits) return null;
  if (saved) {
    if (!(credits.balance > 0)) return null;
    return (
      <Box sx={{ ...cardSx, p: 2, mb: 2.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>{num(credits.balance)} SMS credits saved</Typography>
        <Typography sx={{ fontSize: '0.8rem', color: D.muted }}>Free credits never expire. Upgrade to VIP to send texts with them.</Typography>
      </Box>
    );
  }

  const buy = async (pack) => {
    setBusy(pack);
    try {
      const res = await ApiService.buySmsCredits(pack);
      if (res?.data?.url) window.location.assign(res.data.url);
    } catch (e) {
      toast.error(e?.message || 'Could not open the checkout', { duration: 6000 });
      setBusy('');
    }
  };

  return (
    <Box sx={{ ...cardSx, p: 2, mb: 2.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Box sx={{ minWidth: 0, flex: '1 1 240px' }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>
          {credits.unlimited ? 'SMS credits: not limited for admin accounts' : `${num(credits.balance)} SMS credits`}
        </Typography>
        {!credits.unlimited && (
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: D.ink }}>
            {num(credits.usable ?? credits.balance)} you can use now · {num(credits.paid)} of them bought by you
          </Typography>
        )}
        <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>
          1 credit is one text of up to 160 characters; longer texts use more. {vip || !canBuy ? '' : `The launch promotion gives ${credits.welcome} free credits once. `}VIP adds {credits.monthly} every month. Unused credits never expire.
        </Typography>
      </Box>
      {canBuy && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {credits.packs.map((p) => (
          <Button key={p.key} size="small" disabled={!!busy || !p.available} onClick={() => buy(p.key)} sx={outlineBtnSx}>
            {busy === p.key ? 'Opening…' : `${num(p.credits)} for $${p.price}`}
          </Button>
        ))}
      </Box>}
      {canBuy && credits.packs.every((p) => !p.available) && (
        <Typography sx={{ fontSize: '0.76rem', color: D.muted, width: '100%' }}>Buying credits is not available yet.</Typography>
      )}
    </Box>
  );
};

const emptyForm = { name: '', subject: '', message: '', propertyId: '', who: 'all', tags: '', buyerIds: [] };

const Composer = ({ channel, canBuy, onClose, onDone }) => {
  const isSms = channel === 'sms';
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState('');
  const [search, setSearch] = useState('');

  const { data: propData } = useQuery({ queryKey: ['my-properties-active', 'campaign-picker'], queryFn: () => ApiService.getAllMyProperties() });
  const properties = (propData?.data || []).filter((p) => p.propertyStatus !== 'sold' && !['rejected', 'paused', 'pending'].includes(p.adminStatus));
  const { data: buyerData, isLoading: buyersLoading } = useQuery({
    queryKey: ['my-buyers', 'campaign-picker', search],
    queryFn: () => ApiService.getMyBuyers({ page: 1, limit: 100, q: search }),
    enabled: form.who === 'selected',
  });
  const buyers = buyerData?.data || [];

  // Any change to who receives it makes an earlier preview out of date.
  const set = (field, value, affectsAudience) => {
    setForm((f) => ({ ...f, [field]: value }));
    setConfirming(false);
    // The credits a text takes depend on the message and the property link too.
    if (affectsAudience || (isSms && (field === 'message' || field === 'propertyId'))) setPreview(null);
  };

  const audiencePayload = () => ({
    channel,
    ...(form.who === 'tags' ? { tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) } : {}),
    ...(form.who === 'selected' ? { buyerIds: form.buyerIds } : {}),
  });

  const audienceError = () => {
    if (form.who === 'tags' && !form.tags.split(',').some((t) => t.trim())) return 'Enter at least one tag';
    if (form.who === 'selected' && !form.buyerIds.length) return 'Choose at least one buyer';
    return null;
  };

  const formError = () => {
    if (!form.name.trim()) return 'Give the campaign a name';
    if (!isSms && !form.subject.trim()) return 'Add an email subject';
    if (!form.message.trim()) return 'Write your message';
    return audienceError();
  };

  const check = async () => {
    const problem = audienceError();
    if (problem) { toast.error(problem); return; }
    setBusy('check');
    try {
      const res = await ApiService.getCampaignAudience({ ...audiencePayload(), message: form.message.trim(), propertyId: form.propertyId || undefined });
      setPreview(res?.data || null);
    } catch (e) {
      toast.error(e?.message || 'Could not check the audience');
    } finally {
      setBusy('');
    }
  };

  const short = isSms && preview && preview.creditsNeeded > preview.balance;

  const submit = async (andSend) => {
    const problem = formError();
    if (problem) { toast.error(problem); return; }
    setBusy(andSend ? 'send' : 'draft');
    let created = null;
    try {
      const res = await ApiService.createCampaign({
        ...audiencePayload(),
        name: form.name.trim(),
        subject: isSms ? undefined : form.subject.trim(),
        message: form.message.trim(),
        propertyId: form.propertyId || undefined,
      });
      created = res?.data;
      if (andSend) reportSend(await sendAll(created._id));
      else toast.success('Draft saved');
      onDone();
    } catch (e) {
      toast.error(e?.message || 'Could not save the campaign', { duration: 6000 });
      // Saved but not sent: it is in the list as a draft.
      if (created) onDone();
    } finally {
      setBusy('');
    }
  };

  const toggleBuyer = (id) =>
    set('buyerIds', form.buyerIds.includes(id) ? form.buyerIds.filter((x) => x !== id) : [...form.buyerIds, id], true);

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '14px', m: { xs: 1.5, sm: 4 }, width: { xs: 'calc(100% - 24px)', sm: '100%' } } }}>
      <DialogTitle sx={{ fontWeight: 800 }}>{isSms ? 'New SMS campaign' : 'New email campaign'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField size="small" label="Campaign name" value={form.name} onChange={(e) => set('name', e.target.value)} inputProps={{ maxLength: 140 }} helperText="Only you see this." />
          {!isSms && <TextField size="small" label="Subject" value={form.subject} onChange={(e) => set('subject', e.target.value)} inputProps={{ maxLength: 150 }} />}
          <TextField
            label="Message"
            value={form.message}
            onChange={(e) => set('message', e.target.value)}
            multiline
            minRows={isSms ? 3 : 6}
            inputProps={{ maxLength: isSms ? SMS_MAX : EMAIL_MAX }}
            helperText={`${form.message.length}/${isSms ? SMS_MAX : EMAIL_MAX}. Use {{first_name}} or {{name}} to personalise.${isSms ? ' Your name and "Reply STOP to opt out" are added automatically.' : ' Your name and an unsubscribe link are added automatically.'}`}
          />
          <TextField select size="small" label="Include a property link (optional)" value={form.propertyId} onChange={(e) => set('propertyId', e.target.value)}>
            <MenuItem value="">No property</MenuItem>
            {properties.map((p) => <MenuItem key={p._id} value={p._id} sx={{ whiteSpace: 'normal' }}>{p.title || p.location?.address?.streetAddress || 'Untitled property'}</MenuItem>)}
          </TextField>
          <TextField select size="small" label="Send to" value={form.who} onChange={(e) => set('who', e.target.value, true)}>
            <MenuItem value="all">Everyone on my buyer list</MenuItem>
            <MenuItem value="tags">Buyers with certain tags</MenuItem>
            <MenuItem value="selected">Buyers I choose</MenuItem>
          </TextField>
          {form.who === 'tags' && (
            <TextField size="small" label="Tags" value={form.tags} onChange={(e) => set('tags', e.target.value, true)} helperText="Separate tags with commas. A buyer with any of them is included." />
          )}
          {form.who === 'selected' && (
            <Box>
              <TextField size="small" fullWidth label="Search your buyers" value={search} onChange={(e) => setSearch(e.target.value)} />
              <Box sx={{ mt: 1, maxHeight: 200, overflowY: 'auto', border: `1px solid ${D.line}`, borderRadius: '8px', px: 1.5, py: 0.5 }}>
                {buyersLoading && <CircularProgress size={18} sx={{ color: D.gold }} />}
                {!buyersLoading && buyers.length === 0 && <Typography sx={{ fontSize: '0.82rem', color: D.muted, py: 1 }}>No buyers found.</Typography>}
                {buyers.map((b) => (
                  <FormControlLabel
                    key={b._id}
                    sx={{ display: 'flex', m: 0, minWidth: 0 }}
                    control={<Checkbox size="small" checked={form.buyerIds.includes(b._id)} onChange={() => toggleBuyer(b._id)} />}
                    label={<Typography sx={{ fontSize: '0.84rem', wordBreak: 'break-word' }}>{b.name || b.email} {b.name && <Box component="span" sx={{ color: D.muted }}>({b.email})</Box>}</Typography>}
                  />
                ))}
              </Box>
              <Typography sx={{ fontSize: '0.76rem', color: D.muted, mt: 0.5 }}>{num(form.buyerIds.length)} chosen</Typography>
            </Box>
          )}
          {isSms && (
            <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>
              Texts go only to buyers with SMS consent, to US numbers, between 11am and 9pm Eastern time. Outside those hours they wait until you continue the send.
            </Typography>
          )}
          {preview && <Audience preview={preview} />}
          {isSms && preview && (
            <Typography role={short ? 'alert' : undefined} sx={{ fontSize: '0.84rem', fontWeight: 700, color: short ? D.redInk : D.ink }}>
              This send uses {num(preview.creditsNeeded)} SMS credits. You have {num(preview.balance)} to use.{short ? (canBuy ? ' Buy more on the Campaigns page, or choose fewer buyers.' : ' Choose fewer buyers, or upgrade to VIP.') : ''}
            </Typography>
          )}
          {confirming && preview && (
            <Typography role="alert" sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
              This sends to {num(preview.eligible)} {preview.eligible === 1 ? 'contact' : 'contacts'} now and cannot be undone.
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, flexWrap: 'wrap', gap: 1, '& > :not(style) ~ :not(style)': { ml: 0 } }}>
        <Button onClick={onClose} disabled={!!busy} sx={{ textTransform: 'none', color: D.muted }}>Cancel</Button>
        <Button onClick={() => submit(false)} disabled={!!busy} sx={outlineBtnSx}>{busy === 'draft' ? 'Saving…' : 'Save draft'}</Button>
        <Button onClick={check} disabled={!!busy} sx={outlineBtnSx}>{busy === 'check' ? 'Checking…' : 'Preview audience'}</Button>
        {preview && (
          <Button onClick={() => (confirming ? submit(true) : setConfirming(true))} disabled={!!busy || !preview.eligible || short} sx={goldBtnSx}>
            {busy === 'send' ? 'Sending…' : confirming ? 'Confirm send' : `Send to ${num(preview.eligible)}`}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const Detail = ({ id, onClose }) => {
  const { data, isLoading, error } = useQuery({ queryKey: ['seller-campaign', id], queryFn: () => ApiService.getCampaign(id) });
  const { campaign, stats, recipients = [] } = data?.data || {};
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" PaperProps={{ sx: { borderRadius: '14px', m: { xs: 1.5, sm: 4 }, width: { xs: 'calc(100% - 24px)', sm: '100%' } } }}>
      <DialogTitle sx={{ fontWeight: 800, wordBreak: 'break-word' }}>{campaign?.name || 'Campaign'}</DialogTitle>
      <DialogContent>
        {isLoading && <CircularProgress size={24} sx={{ color: D.gold }} />}
        {error && <Typography color="error">{error.message || 'Could not load the campaign.'}</Typography>}
        {campaign && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Stats channel={campaign.channel} stats={stats} />
            <Box sx={{ p: 1.5, border: `1px solid ${D.line}`, borderRadius: '10px' }}>
              {campaign.subject && <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', mb: 0.5 }}>{campaign.subject}</Typography>}
              <Typography sx={{ fontSize: '0.86rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{campaign.message}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '0.92rem', mb: 0.5 }}>Recipients</Typography>
              {recipients.length === 0 && <Typography sx={{ fontSize: '0.84rem', color: D.muted }}>Recipients are listed once the campaign is sent.</Typography>}
              <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
                {recipients.map((r) => (
                  <Box key={`${r.buyerId}-${r.address}`} sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 0.5, py: 0.9, borderTop: `1px solid ${D.line}` }}>
                    <Box sx={{ minWidth: 0, flex: '1 1 200px' }}>
                      <Typography sx={{ fontSize: '0.86rem', fontWeight: 700, wordBreak: 'break-word' }}>{r.name || r.address || 'Unnamed contact'}</Typography>
                      {r.name && r.address && <Typography sx={{ fontSize: '0.76rem', color: D.muted, wordBreak: 'break-word' }}>{r.address}</Typography>}
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'capitalize' }}>{r.status}</Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: D.muted }}>
                        {r.skipReason ? REASONS[r.skipReason] || r.skipReason : r.error || [r.openedAt && 'Opened', r.clickedAt && 'Clicked'].filter(Boolean).join(' · ')}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: D.muted }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

const CampaignList = ({ onOpen, smsOnly }) => {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const { data, isLoading, error } = useQuery({ queryKey: ['seller-campaigns'], queryFn: () => ApiService.getCampaigns() });
  const campaigns = data?.data || [];
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['seller-campaigns'] });
    queryClient.invalidateQueries({ queryKey: ['seller-campaign'] });
  };

  // The credit cost of a saved text campaign, shown before it is sent.
  const sms = confirm?.type === 'send' && confirm.campaign.channel === 'sms' ? confirm.campaign : null;
  const cost = useQuery({
    queryKey: ['campaign-cost', sms?._id],
    queryFn: () => ApiService.getCampaignAudience({ channel: 'sms', buyerIds: sms.buyerIds, tags: sms.tags, message: sms.message, propertyId: sms.property }),
    enabled: !!sms,
    staleTime: 0,
  });
  const needed = cost.data?.data?.creditsNeeded;
  const usable = cost.data?.data?.balance;
  // A part-sent campaign costs less than the whole list, so only a draft is blocked.
  const short = !!sms && sms.status === 'draft' && needed > usable;
  const waiting = !!sms && (cost.isFetching || needed === undefined);

  const run = async () => {
    const { type, campaign } = confirm;
    setConfirm(null);
    setBusyId(campaign._id);
    try {
      if (type === 'delete') {
        await ApiService.deleteCampaign(campaign._id);
        toast.success('Draft deleted');
      } else {
        reportSend(await sendAll(campaign._id));
      }
    } catch (e) {
      toast.error(e?.message || 'Something went wrong', { duration: 6000 });
    } finally {
      setBusyId(null);
      refresh();
      queryClient.invalidateQueries({ queryKey: ['sms-credits'] });
    }
  };

  if (isLoading) return <Box sx={{ py: 5, textAlign: 'center' }}><CircularProgress sx={{ color: D.gold }} /></Box>;
  if (error) return <Typography color="error">{error.message || 'Could not load your campaigns.'}</Typography>;
  if (!campaigns.length) {
    return (
      <Box sx={{ ...cardSx, p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 700 }}>No campaigns yet</Typography>
        <Typography sx={{ fontSize: '0.86rem', color: D.muted }}>
          Send an email or a text to the buyers on your <Box component={Link} to="/user/my-buyers" sx={{ color: D.goldDark, fontWeight: 700 }}>private list</Box>.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {campaigns.map((c) => {
        const s = c.stats || {};
        // Finished with nobody reached: do not call it "Sent".
        const nobody = c.status === 'sent' && !s.sent;
        const [label, bg, color] = nobody ? ['Not sent', 'rgba(192,57,43,0.1)', D.redInk] : STATUS[c.status] || STATUS.draft;
        const busy = busyId === c._id;
        const why = [
          ...Object.entries(s.skipReasons || {}).map(([r, n]) => `${REASONS[r] || r} (${num(n)})`),
          ...(s.failed ? [`${(s.failReasons || []).join(', ') || 'Failed to send'} (${num(s.failed)})`] : []),
        ].join(' · ');
        // Stopped part-way: say why it is still waiting, not only in the passing pop-up.
        const waiting = c.status === 'sending' && s.queued > 0
          ? c.channel === 'sms'
            ? `${num(s.queued)} not sent yet. Texts only go out 11am to 9pm US Eastern time: press "Continue sending" then.`
            : `${num(s.queued)} not sent yet. Press "Continue sending".`
          : '';
        return (
          <Box key={c._id} sx={{ ...cardSx, p: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            <Box sx={{ minWidth: 0, flex: '1 1 260px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                {c.channel === 'sms' ? <Smartphone size={15} color={D.goldDark} /> : <Mail size={15} color={D.goldDark} />}
                <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', wordBreak: 'break-word' }}>{c.name}</Typography>
                <Pill bg={bg} color={color}>{label}</Pill>
              </Box>
              <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>
                {c.channel === 'sms' ? 'SMS' : 'Email'} · {c.sentAt ? `${nobody ? 'Tried' : 'Sent'} ${when(c.sentAt)}` : `Created ${when(c.createdAt)}`}
              </Typography>
              {c.status !== 'draft' && (
                <Typography sx={{ fontSize: '0.8rem', color: D.ink, mt: 0.25 }}>
                  {num(s.sent)} sent of {num(s.recipients)}
                  {c.channel === 'email' ? ` · ${pct(s.openRate)} opened · ${pct(s.clickRate)} clicked` : ` · ${num(s.delivered)} delivered · ${num(s.replies)} replies`}
                </Typography>
              )}
              {waiting && (
                <Typography sx={{ fontSize: '0.78rem', color: D.goldDark, fontWeight: 700, mt: 0.25 }}>{waiting}</Typography>
              )}
              {why && (
                <Typography sx={{ fontSize: '0.78rem', color: D.redInk, mt: 0.25 }}>{nobody ? 'Reason' : 'Skipped'}: {why}</Typography>
              )}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button size="small" onClick={() => onOpen(c._id)} sx={outlineBtnSx}>View</Button>
              {c.status !== 'sent' && !(smsOnly && c.channel === 'email') && (
                <Button size="small" disabled={!!busyId} onClick={() => setConfirm({ type: 'send', campaign: c })} startIcon={busy ? <CircularProgress size={13} /> : <Send size={13} />} sx={goldBtnSx}>
                  {c.status === 'sending' ? 'Continue sending' : 'Send'}
                </Button>
              )}
              {c.status === 'draft' && (
                <Button size="small" disabled={!!busyId} onClick={() => setConfirm({ type: 'delete', campaign: c })} startIcon={<Trash2 size={13} />} sx={{ textTransform: 'none', fontWeight: 700, color: D.redInk }}>
                  Delete
                </Button>
              )}
            </Box>
          </Box>
        );
      })}

      <Dialog open={!!confirm} onClose={() => setConfirm(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
        {confirm && (
          <>
            <DialogTitle sx={{ fontWeight: 800 }}>{confirm.type === 'delete' ? 'Delete this draft?' : 'Send this campaign?'}</DialogTitle>
            <DialogContent>
              <Typography sx={{ fontSize: '0.9rem', wordBreak: 'break-word' }}>
                {confirm.type === 'delete'
                  ? `"${confirm.campaign.name}" will be removed.`
                  : `"${confirm.campaign.name}" will be sent now to the eligible contacts on its list. Sent messages cannot be recalled.`}
              </Typography>
              {sms && (
                <Typography role={short ? 'alert' : undefined} sx={{ fontSize: '0.86rem', fontWeight: 700, mt: 1, color: short ? D.redInk : D.ink }}>
                  {cost.isError ? (cost.error?.message || 'Could not work out the credit cost. Please try again.')
                    : waiting ? 'Working out the credit cost…'
                      : sms.status === 'draft' ? `This uses ${num(needed)} SMS credits. You have ${num(usable)} to use.${short ? ' Not enough to send.' : ''}`
                        : `Up to ${num(needed)} SMS credits; texts already sent are not charged again. You have ${num(usable)} to use.`}
                </Typography>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setConfirm(null)} sx={{ textTransform: 'none', color: D.muted }}>Cancel</Button>
              <Button onClick={run} disabled={short || waiting} sx={goldBtnSx}>{confirm.type === 'delete' ? 'Delete draft' : 'Send now'}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

// Direct messages sent to buyers (from Property Viewer Insights and chats).
const Outreach = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ['seller-outreach'], queryFn: () => ApiService.getSellerOutreach() });
  const rows = data?.data || [];
  if (isLoading) return <Box sx={{ py: 5, textAlign: 'center' }}><CircularProgress sx={{ color: D.gold }} /></Box>;
  if (error) return <Typography color="error">{error.message || 'Could not load your messages.'}</Typography>;
  if (!rows.length) {
    return (
      <Box sx={{ ...cardSx, p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 700 }}>No messages yet</Typography>
        <Typography sx={{ fontSize: '0.86rem', color: D.muted }}>Emails and texts you send to property viewers appear here.</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ ...cardSx, px: 2, py: 0.5 }}>
      {rows.map((o, i) => (
        <Box key={o._id} sx={{ py: 1.5, borderTop: i ? `1px solid ${D.line}` : 'none', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ minWidth: 0, flex: '1 1 260px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '0.9rem' }}>{o.buyerName}</Typography>
              <Pill>{o.channel === 'sms' ? 'SMS' : o.channel === 'email' ? 'Email' : 'Message'}</Pill>
              {o.property?.title && <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{o.property.title}</Typography>}
            </Box>
            <Typography sx={{ fontSize: '0.84rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', mt: 0.25 }}>{o.message}</Typography>
          </Box>
          <Box sx={{ textAlign: { sm: 'right' } }}>
            <Typography sx={{ fontSize: '0.76rem', color: D.muted }}>{when(o.sentAt)}</Typography>
            {o.respondedAt ? <Pill bg={D.green} color={D.greenInk}>Replied {when(o.respondedAt)}</Pill> : <Pill>No reply yet</Pill>}
            {o.chatId && (
              <Box component={Link} to={`/user/inbox?chatId=${o.chatId}`} sx={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: D.goldDark, mt: 0.5 }}>Open chat</Box>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

const Campaigns = () => {
  document.title = 'Campaigns | DealsOffMarket';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('campaigns');
  const [composing, setComposing] = useState(null);
  const [openId, setOpenId] = useState(null);
  const { data: subData, isLoading } = useQuery({ queryKey: ['my-subscription'], queryFn: () => ApiService.getMySubscription() });
  const full = useMemo(() => !!subData?.data?.current?.access?.campaigns, [subData]);
  // A Free seller with bought SMS credits can still text their existing list.
  const smsOnly = !full && !!subData?.data?.current?.access?.smsCampaigns;
  const allowed = full || smsOnly;

  const done = () => {
    setComposing(null);
    setTab('campaigns');
    queryClient.invalidateQueries({ queryKey: ['seller-campaigns'] });
    queryClient.invalidateQueries({ queryKey: ['sms-credits'] });
  };
  // Viewer messages are VIP only, even while the launch promotion opens campaigns.
  const vip = !!subData?.data?.current?.access?.viewerInsights;

  if (isLoading) return <Box sx={{ py: 8, textAlign: 'center' }}><CircularProgress sx={{ color: D.gold }} /></Box>;

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: '1.75rem', fontWeight: 700 }}>Campaigns</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>Email and text your private buyer list, and follow the results.</Typography>
        </Box>
        {allowed && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {full && <Button onClick={() => setComposing('email')} startIcon={<Plus size={15} />} sx={goldBtnSx}>Email campaign</Button>}
            <Button onClick={() => setComposing('sms')} startIcon={<Plus size={15} />} sx={full ? outlineBtnSx : goldBtnSx}>SMS campaign</Button>
          </Box>
        )}
      </Box>

      {!allowed && <SmsCredits saved />}
      {!allowed ? (
        <Box sx={{ ...cardSx, p: { xs: 3, md: 4 }, textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', mb: 0.75 }}>Campaigns are included in the VIP plan</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem', maxWidth: 520, mx: 'auto', mb: 2 }}>
            Build private buyer lists, send email and SMS campaigns with analytics, and see which registered buyers viewed your properties.
          </Typography>
          <Button onClick={() => navigate('/user/subscription')} sx={goldBtnSx}>Upgrade to VIP</Button>
        </Box>
      ) : (
        <>
          {smsOnly && (
            <Typography sx={{ fontSize: '0.86rem', color: D.ink, mb: 1.5 }}>
              You can text the buyers already on your list with the SMS credits you bought. Adding or importing buyers and email campaigns are part of{' '}
              <Box component={Link} to="/user/subscription" sx={{ color: D.goldDark, fontWeight: 700 }}>VIP</Box>.
            </Typography>
          )}
          <SmsCredits vip={vip} canBuy={full} />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 700 }, '& .Mui-selected': { color: `${D.goldDark} !important` }, '& .MuiTabs-indicator': { bgcolor: D.gold } }}>
            <Tab value="campaigns" label="Campaigns" />
            {vip && <Tab value="outreach" label="Outreach activity" />}
          </Tabs>
          {tab === 'campaigns' ? <CampaignList onOpen={setOpenId} smsOnly={smsOnly} /> : <Outreach />}
        </>
      )}

      {composing && <Composer channel={composing} canBuy={full} onClose={() => setComposing(null)} onDone={done} />}
      {openId && <Detail id={openId} onClose={() => setOpenId(null)} />}
    </Box>
  );
};

export default Campaigns;
