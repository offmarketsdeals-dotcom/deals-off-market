import React, { useEffect, useState } from 'react';
import { Box, Typography, Avatar, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import apiService from '../../api/api_service';
import { D } from '../../theme/design';
import { useApp } from '../../context/AppContext';
import { useSmsCost, SmsCostNote } from '../SellerPage-Component/SmsCost';

const initials = (n = '') => n.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || '?';
const fmtMonth = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—');
const fmtActive = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  const t = x.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return x.toDateString() === new Date().toDateString() ? `Today, ${t}` : x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const cityLabel = (c) => { if (!c) return ''; if (typeof c === 'string') return c; const a = c.address || c; return [a.city, a.state].filter(Boolean).join(', '); };

const ActionBtn = ({ icon: Ic, children, onClick, disabled, primary, full }) => (
  <Button onClick={onClick} disabled={disabled} fullWidth={full} startIcon={Ic ? <Ic sx={{ fontSize: 17 }} /> : null}
    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.86rem', borderRadius: 999, py: 1.05, px: 1, whiteSpace: 'nowrap', minWidth: 0, gridColumn: full ? '1 / -1' : 'auto',
      ...(primary ? { background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', '&:hover': { bgcolor: D.goldDark } } : { bgcolor: '#fff', color: D.ink, border: `1px solid ${D.line}`, '&:hover': { bgcolor: D.goldSoft } }) }}>
    {children}
  </Button>
);

const QuickActionsPanel = ({ chatId }) => {
  const navigate = useNavigate();
  const { user } = useApp();
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['buyer-detail', chatId], queryFn: () => apiService.getBuyerDetail(chatId), enabled: !!chatId, staleTime: 20000, retry: false });
  const d = data?.data;
  const [hot, setHot] = useState(false);
  const [note, setNote] = useState('');
  const [dlg, setDlg] = useState(null); // 'note' | 'email' | 'sms' | 'deal'
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [dealId, setDealId] = useState('');

  useEffect(() => { if (d) { setHot(!!d.isHot); setNote(d.myNote || ''); } }, [d]);
  // The server names the listing in the text only when it is this seller's own.
  const owner = d?.property?.user?._id || d?.property?.user;
  const sms = useSmsCost(dlg === 'sms', !owner || String(owner) === String(user?._id) ? d?.property?.title : null, text);
  const { data: props } = useQuery({ queryKey: ['my-active-props'], queryFn: () => apiService.getMyProperties({ page: 1, limit: 50 }), enabled: dlg === 'deal', staleTime: 30000 });

  if (isError) return null;
  if (isLoading) return <Box sx={{ width: { md: 300, xl: 340 }, flexShrink: 0, display: 'grid', placeItems: 'center', borderLeft: `1px solid ${D.line}` }}><CircularProgress size={26} sx={{ color: D.gold }} /></Box>;
  if (!d || !d.buyer) return null;
  const b = d.buyer;
  const bb = d.buybox;
  const markets = (bb?.cities || []).map(cityLabel).filter(Boolean);
  const open = (k) => { setText(''); setDealId(''); setDlg(k); };

  const toggleHot = async () => { try { const r = await apiService.toggleChatHot(chatId); setHot(!!r?.data?.isHot); qc.invalidateQueries({ queryKey: ['buyer-detail', chatId] }); qc.invalidateQueries({ queryKey: ['chats'] }); } catch { toast.error('Could not update'); } };
  const saveNote = async () => { setBusy(true); try { await apiService.client.patch(`/chat/${chatId}/note`, { text }); setNote(text); toast.success('Note saved'); setDlg(null); } catch { toast.error('Could not save note'); } finally { setBusy(false); } };
  const contact = async (channel) => {
    setBusy(true);
    try { await apiService.client.post(`/chat/${chatId}/contact`, { channel, message: text }); toast.success(channel === 'sms' ? 'SMS sent' : 'Email sent'); setDlg(null); if (channel === 'sms') qc.invalidateQueries({ queryKey: ['sms-credits'] }); }
    catch (e) { toast.error(e?.message || e?.response?.data?.message || 'Could not send'); } finally { setBusy(false); }
  };
  const sendDeal = async () => {
    const p = (props?.data || []).find((x) => x._id === dealId);
    if (!p) return;
    setBusy(true);
    try {
      const a = p.location?.address || {};
      const msg = `Here's a deal that might match what you're looking for: ${[a.streetAddress || p.title, a.city, a.state].filter(Boolean).join(', ')} — $${Number(p.price).toLocaleString('en-US')}. ${window.location.origin}/property/${p._id}`;
      await apiService.sendMessage(chatId, msg, `deal-${Date.now()}`);
      toast.success('Deal sent in chat'); setDlg(null);
      qc.invalidateQueries({ queryKey: ['messages'] });
    } catch { toast.error('Could not send deal'); } finally { setBusy(false); }
  };

  // One badge for the buyer's status, any other tags as small chips.
  const others = (d.tags || []).filter((t) => t !== 'Hot Buyer');
  const status = [others[0] || 'Buyer', hot ? 'Hot' : null].filter(Boolean).join(' + ');
  const details = [
    ['Joined', fmtMonth(b.joinedAt)],
    ['Last Active', fmtActive(d.lastActiveAt)],
    ['Buy Box', markets.length ? markets.slice(0, 2).join(' & ') : 'Not set'],
  ];
  const titles = { note: 'Your Note', email: 'Send Email', sms: 'Send SMS', deal: 'Send Deal' };
  return (
    <Box sx={{ width: { md: 300, xl: 340 }, flexShrink: 0, borderLeft: `1px solid ${D.line}`, overflowY: 'auto' }}>
      {/* Three blocks spread over the full height so the panel doesn't end in a blank area */}
      <Box sx={{ minHeight: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', gap: 2.5, px: 3, py: 3 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Avatar src={b.imgUrl} sx={{ width: 92, height: 92, mx: 'auto', bgcolor: D.goldSoft, color: D.goldDark, fontWeight: 700, fontSize: '1.8rem' }}>{initials(b.name)}</Avatar>
          <Typography sx={{ fontWeight: 700, fontSize: '1.25rem', mt: 1.5 }}>{b.name}</Typography>
          {(b.email || b.phone) && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 1.5, rowGap: 0.25, mt: 0.25, fontSize: '0.84rem', wordBreak: 'break-all' }}>
              {b.email && <Box component="a" href={`mailto:${b.email}`} sx={{ color: D.goldDark, fontWeight: 700 }}>{b.email}</Box>}
              {b.phone && <Box component="a" href={`tel:${b.phone}`} sx={{ color: D.goldDark, fontWeight: 700 }}>{b.phone}</Box>}
            </Box>
          )}
          <Box component="span" sx={{ display: 'inline-block', mt: 0.75, px: 1.75, py: 0.4, borderRadius: '999px', fontSize: '0.76rem', fontWeight: 700, bgcolor: D.goldSoft, color: D.goldDark }}>{status}</Box>
          {others.length > 1 && <Box sx={{ mt: 0.75, display: 'flex', gap: 0.5, justifyContent: 'center', flexWrap: 'wrap' }}>{others.slice(1).map((t) => <Box key={t} component="span" sx={{ px: 0.9, py: 0.1, borderRadius: 999, fontSize: '0.68rem', border: `1px solid ${D.line}`, color: D.muted }}>{t}</Box>)}</Box>}
        </Box>

        <Box sx={{ borderTop: `1px solid ${D.line}` }}>
          {details.map(([label, value]) => (
            <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: 1.5, borderBottom: `1px solid ${D.line}` }}>
              <Typography sx={{ fontSize: '0.84rem', color: D.muted, whiteSpace: 'nowrap' }}>{label}</Typography>
              <Typography sx={{ fontSize: '0.86rem', fontWeight: 700, textAlign: 'right' }}>{value}</Typography>
            </Box>
          ))}
          {note && <Box sx={{ pt: 1.5 }}><Typography sx={{ fontSize: '0.84rem', color: D.muted }}>Your Note</Typography><Typography sx={{ fontSize: '0.86rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', mt: 0.25 }}>{note}</Typography></Box>}
        </Box>

        <Box>
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: D.muted, mb: 1.5 }}>QUICK ACTIONS</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
            <ActionBtn full primary icon={ArrowForwardIcon} onClick={() => open('deal')}>Send Deal</ActionBtn>
            <ActionBtn icon={LocalFireDepartmentOutlinedIcon} onClick={toggleHot}>{hot ? 'Unmark Hot' : 'Mark as Hot'}</ActionBtn>
            <ActionBtn icon={EditNoteOutlinedIcon} onClick={() => { open('note'); setText(note); }}>Add Note</ActionBtn>
            <ActionBtn icon={MailOutlineIcon} disabled={!d.canEmail} onClick={() => open('email')}>Send Email</ActionBtn>
            <ActionBtn icon={SmsOutlinedIcon} disabled={!d.canSms} onClick={() => open('sms')}>Send SMS</ActionBtn>
            <ActionBtn full icon={PersonOutlineIcon} onClick={() => navigate(`/user-properties/${b._id}`)}>View Profile</ActionBtn>
          </Box>
          {(!d.canEmail || !d.canSms) && <Typography sx={{ fontSize: '0.72rem', color: D.muted, mt: 1.25, lineHeight: 1.5 }}>Email/SMS are enabled only when the buyer has opted in. VIP plan required.</Typography>}
        </Box>
      </Box>

      <Dialog open={!!dlg} onClose={() => setDlg(null)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 700 }}>{titles[dlg]}</DialogTitle>
        <DialogContent>
          {dlg === 'deal' ? (
            <TextField select fullWidth size="small" label="Choose one of your active properties" value={dealId} onChange={(e) => setDealId(e.target.value)} sx={{ mt: 1 }}>
              {(props?.data || []).filter((p) => p.propertyStatus === 'active').map((p) => <MenuItem key={p._id} value={p._id}>{(p.location?.address?.streetAddress || p.title)} — ${Number(p.price).toLocaleString('en-US')}</MenuItem>)}
            </TextField>
          ) : (
            <TextField autoFocus fullWidth multiline minRows={3} sx={{ mt: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder={dlg === 'note' ? 'Private note, only you can see this' : 'Write your message'} inputProps={{ maxLength: dlg === 'note' ? 2000 : 600 }} />
          )}
          {(dlg === 'email' || dlg === 'sms') && <Typography sx={{ fontSize: '0.74rem', color: D.muted, mt: 1 }}>Sent through DealsOffMarket.</Typography>}
          {dlg === 'sms' && <SmsCostNote {...sms} />}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDlg(null)} sx={{ textTransform: 'none', color: D.muted }}>Cancel</Button>
          <Button disabled={busy || (dlg === 'sms' && sms.short) || (dlg === 'deal' ? !dealId : dlg !== 'note' && !text.trim())} onClick={() => (dlg === 'note' ? saveNote() : dlg === 'deal' ? sendDeal() : contact(dlg))} sx={{ textTransform: 'none', fontWeight: 700, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', '&:hover': { bgcolor: D.goldDark } }}>{dlg === 'note' ? 'Save Note' : 'Send'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuickActionsPanel;
