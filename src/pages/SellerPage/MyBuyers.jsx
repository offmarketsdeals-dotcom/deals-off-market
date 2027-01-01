import React, { useMemo, useRef, useState } from 'react';
import { cleanPhone } from '../../utils/contactValidation';
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Tooltip,
  Pagination,
} from '@mui/material';
import {
  Plus,
  Upload,
  Search,
  Trash2,
  Pencil,
  Users,
  X,
  Mail,
  Phone,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ApiService from '../../api/api_service';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const PAGE_BG = '#F7F3E9';

const goldButtonShine =
  'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';
const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

// Lightweight CSV parser — handles quoted fields with embedded commas.
// Produces an array of objects keyed by the header row. Sufficient for
// typical "name, email, phone, tags, notes" buyer imports without an
// extra runtime dependency.
const parseCsv = (text) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) return [];

  const splitRow = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map((c) => c.trim());
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const cells = splitRow(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cells[i] !== undefined ? cells[i] : '';
    });
    return row;
  });
};

const TagChip = ({ label }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      px: 1,
      py: 0.25,
      borderRadius: '999px',
      bgcolor: 'rgba(182, 138, 55, 0.1)',
      border: '1px solid rgba(182, 138, 55, 0.3)',
      color: GOLD_DEEP,
      fontSize: '0.82rem',
      fontWeight: 700,
      letterSpacing: '0.02em',
    }}
  >
    {label}
  </Box>
);

const StatusChip = ({ label, color, bg }) => (
  <Box component="span" sx={{ px: 0.75, py: 0.15, borderRadius: '6px', bgcolor: bg, color, fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
    {label}
  </Box>
);

// Who can be reached on which channel: SMS consent, and the buyer's opt-outs.
const BuyerStatus = ({ buyer }) => {
  if (!buyer.smsConsent?.given && !buyer.emailUnsubscribed && !buyer.smsOptedOut) return null;
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
      {buyer.smsConsent?.given && !buyer.smsOptedOut && <StatusChip label="SMS consent" color="#1F6B3A" bg="rgba(46,158,91,0.12)" />}
      {buyer.emailUnsubscribed && <StatusChip label="Unsubscribed from email" color="#9B2A14" bg="rgba(178,58,58,0.1)" />}
      {buyer.smsOptedOut && <StatusChip label="Opted out of SMS" color="#9B2A14" bg="rgba(178,58,58,0.1)" />}
    </Box>
  );
};

const BuyerRow = ({ buyer, onEdit, onDelete, canManage }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1.3fr 0.9fr 1.1fr 1.4fr 90px' },
      alignItems: 'center',
      gap: 1.5,
      px: { xs: 1.5, md: 2 },
      py: 1.5,
      borderBottom: '1px solid rgba(182, 138, 55, 0.14)',
      transition: 'background 0.15s ease',
      '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.04)' },
    }}
  >
    <Box sx={{ minWidth: 0 }}>
      {/* Name column: when no name is on file (e.g. CSV imported with
          only email), leave it as a muted dash — same empty-state
          pattern the Phone / Tags columns use. Email already appears
          in the next column so no need to duplicate it here. */}
      {buyer.name ? (
        <Typography
          sx={{
            fontSize: '1.02rem',
            fontWeight: 800,
            color: INK_HEADING,
            lineHeight: 1.2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {buyer.name}
        </Typography>
      ) : (
        <Typography sx={{ fontSize: '0.92rem', color: INK_MUTED }}>—</Typography>
      )}
    </Box>
    <Box sx={{ minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <Mail size={13} strokeWidth={2} color={GOLD_DEEP} />
      <Typography
        sx={{
          fontSize: '0.95rem',
          fontWeight: 600,
          color: INK_BODY,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {buyer.email}
      </Typography>
    </Box>
    <BuyerStatus buyer={buyer} />
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      {buyer.phone ? (
        <>
          <Phone size={13} strokeWidth={2} color={GOLD_DEEP} />
          <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: INK_BODY }}>
            {buyer.phone}
          </Typography>
        </>
      ) : (
        <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>—</Typography>
      )}
    </Box>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
      {(buyer.tags || []).slice(0, 3).map((t, i) => (
        <TagChip key={i} label={t} />
      ))}
      {(buyer.tags || []).length > 3 && (
        <TagChip label={`+${buyer.tags.length - 3}`} />
      )}
      {(!buyer.tags || buyer.tags.length === 0) && (
        <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>—</Typography>
      )}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      {buyer.notes ? (
        <Typography
          title={buyer.notes}
          sx={{
            fontSize: '0.92rem',
            fontWeight: 600,
            color: INK_BODY,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {buyer.notes}
        </Typography>
      ) : (
        <Typography sx={{ fontSize: '0.9rem', color: INK_MUTED }}>—</Typography>
      )}
    </Box>
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
      {canManage && (
        <Tooltip title="Edit" arrow>
          <IconButton
            size="small"
            aria-label="Edit buyer"
            onClick={() => onEdit(buyer)}
            sx={{
              color: GOLD_DEEP,
              '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.1)' },
            }}
          >
            <Pencil size={16} strokeWidth={2} />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="Delete" arrow>
        <IconButton
          size="small"
          onClick={() => onDelete(buyer)}
          sx={{
            color: '#B23A3A',
            '&:hover': { bgcolor: 'rgba(178, 58, 58, 0.08)' },
          }}
        >
          <Trash2 size={16} strokeWidth={2} />
        </IconButton>
      </Tooltip>
    </Box>
  </Box>
);

const BuyerFormDialog = ({ open, onClose, initial, onSubmit, isPending }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [smsConsent, setSmsConsent] = useState(false);

  React.useEffect(() => {
    if (open) {
      setName(initial?.name || '');
      setEmail(initial?.email || '');
      setPhone(initial?.phone || '');
      setNotes(initial?.notes || '');
      setTags(initial?.tags || []);
      setTagInput('');
      setSmsConsent(!!initial?.smsConsent?.given);
    }
  }, [open, initial]);

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (tags.includes(t)) {
      setTagInput('');
      return;
    }
    setTags([...tags, t]);
    setTagInput('');
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!/^[!-?A-~]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim())) {
      toast.error('Enter a valid email, using English letters only');
      return;
    }
    onSubmit({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      notes: notes.trim(),
      // Keep a tag that was typed but not yet added with Add or Enter.
      tags: [...new Set([...tags, tagInput.trim()].filter(Boolean))],
      // On edit, send consent only when it is new: the server records the date
      // each time, and clears an old consent when the number changes.
      ...(!initial || phone.trim() !== (initial.phone || '') || smsConsent !== !!initial.smsConsent?.given
        ? { smsConsent: smsConsent && !!phone.trim() }
        : {}),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '14px',
          border: '1px solid rgba(182, 138, 55, 0.25)',
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: '"Sora", sans-serif',
          fontWeight: 700,
          color: INK_HEADING,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          py: 2,
        }}
      >
        {initial ? 'Edit Buyer' : 'Add Buyer'}
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            size="small"
            fullWidth
          />
          <TextField
            label="Email *"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            size="small"
            fullWidth
          />
          <TextField
            label="Phone"
            value={phone}
            onChange={(e) => {
              const next = cleanPhone(e.target.value);
              // Consent belongs to the number it was given for.
              if (next.replace(/\D/g, '') !== phone.replace(/\D/g, '')) setSmsConsent(false);
              setPhone(next);
            }}
            size="small"
            fullWidth
          />
          <Box>
            <FormControlLabel
              sx={{ alignItems: 'flex-start', m: 0 }}
              control={
                <Checkbox
                  checked={smsConsent && !!phone.trim()}
                  disabled={!phone.trim()}
                  onChange={(e) => setSmsConsent(e.target.checked)}
                  sx={{ p: 0.5, mr: 0.5, color: GOLD, '&.Mui-checked': { color: GOLD_DEEP } }}
                />
              }
              label={<Typography sx={{ fontSize: '0.86rem', color: INK_BODY, mt: 0.4 }}>This buyer has given me permission to send them text messages.</Typography>}
            />
            <Typography sx={{ fontSize: '0.75rem', color: INK_MUTED, ml: 4 }}>
              Only tick this if they really agreed. Without it they are left out of SMS campaigns.
            </Typography>
          </Box>
          <TextField
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            size="small"
            multiline
            rows={2}
            fullWidth
          />
          <Box>
            <Typography
              sx={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: INK_HEADING,
                mb: 0.75,
              }}
            >
              Tags
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                placeholder="e.g. Hot, Cash buyer, Section 8"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                size="small"
                fullWidth
              />
              <Button
                onClick={addTag}
                sx={{
                  px: 2,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: GOLD_DEEP,
                  borderColor: 'rgba(182, 138, 55, 0.4)',
                  '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.06)' },
                }}
                variant="outlined"
              >
                Add
              </Button>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {tags.map((t, i) => (
                <Chip
                  key={i}
                  label={t}
                  onDelete={() => setTags(tags.filter((_, j) => j !== i))}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(182, 138, 55, 0.1)',
                    border: '1px solid rgba(182, 138, 55, 0.3)',
                    color: GOLD_DEEP,
                    fontWeight: 600,
                    '& .MuiChip-deleteIcon': { color: GOLD_DEEP },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ borderTop: '1px solid rgba(182, 138, 55, 0.18)', px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ color: INK_MUTED }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isPending}
          sx={{
            px: 3,
            py: 1,
            fontWeight: 700,
            color: '#1B1408',
            background: goldButtonShine,
            border: '1px solid rgba(255, 235, 165, 0.55)',
            borderRadius: '8px',
            boxShadow: '0 6px 14px -4px rgba(143, 100, 30, 0.45)',
            '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
            '&.Mui-disabled': { opacity: 0.6, color: '#1B1408' },
          }}
        >
          {isPending ? <CircularProgress size={18} /> : initial ? 'Save Changes' : 'Add Buyer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ImportDialog = ({ open, onClose, onImport, isPending, lastResult }) => {
  const fileInputRef = useRef(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');

  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = parseCsv(String(e.target.result || ''));
        // Map common column variations to our shape. Per client spec:
        // Email is the ONLY required field. Name / phone / location /
        // tags are extracted opportunistically — any CSV format that
        // has an email column will import successfully.
        const normalized = rows.map((r) => {
          const name =
            r.name || r['full name'] || r.fullname ||
            r['first name'] || r.firstname || r.first ||
            r['contact name'] || r['contact'] || '';

          const email =
            r.email || r['email address'] || r['email_address'] ||
            r['e-mail'] || r['emailaddress'] || '';

          const phone =
            r.phone || r['phone number'] || r['phone_number'] ||
            r.phonenumber || r.mobile || r.cell || r.telephone || r.tel || '';

          const notes =
            r.notes || r.note || r.comments || r.comment ||
            r.description || r.remarks || '';

          // Tags + location merge — both go into the tags array.
          // Location columns (city/state/area/market) become tag chips
          // alongside any explicit tag column, so users can later
          // filter buyers by city as easily as by tag.
          const tagBits = [];
          ['tags', 'tag', 'location', 'city', 'state', 'area', 'market', 'region'].forEach((key) => {
            if (r[key]) tagBits.push(String(r[key]));
          });
          const tags = tagBits.join(',');

          // Only an explicit SMS consent column counts; the server reads yes/true/y/1.
          const smsConsent =
            r['sms consent'] || r.smsconsent || r.sms_consent || r['sms opt in'] || r.sms_opt_in || '';

          return { name, email, phone, notes, tags, smsConsent };
        });
        setParsedRows(normalized);
        if (normalized.length === 0) {
          toast.error('CSV is empty or has no recognizable columns');
        } else {
          toast.success(`Parsed ${normalized.length} rows — review then click Import`);
        }
      } catch (err) {
        toast.error('Could not parse CSV file');
      }
    };
    reader.readAsText(file);
  };

  const handleClose = () => {
    setParsedRows([]);
    setFileName('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: '14px' } }}
    >
      <DialogTitle
        sx={{
          fontFamily: '"Sora", sans-serif',
          fontWeight: 700,
          color: INK_HEADING,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          py: 2,
        }}
      >
        Import Buyers from CSV
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <Typography sx={{ fontSize: '0.88rem', color: INK_BODY, mb: 2, lineHeight: 1.6 }}>
          Upload a CSV — <strong>email is the only required column</strong>. Any of
          these are picked up automatically if present:
          <Box component="span" sx={{ display: 'block', mt: 0.75, fontSize: '0.8rem', color: '#3A3A3A' }}>
            • <strong>name</strong> (also: full name, first name, contact)<br />
            • <strong>email</strong> (also: email address, e-mail) — <em>required</em><br />
            • <strong>phone</strong> (also: mobile, cell, telephone)<br />
            • <strong>tags</strong> (also: location, city, state, area, market)<br />
            • <strong>notes</strong> (also: comments, description, remarks)<br />
            • <strong>sms consent</strong>: put yes only for people who agreed to receive texts from you
          </Box>
          <Box component="span" sx={{ display: 'block', mt: 0.75 }}>
            Duplicate emails (already in your list) are skipped automatically.
            Any other columns are ignored.
          </Box>
        </Typography>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <Box
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          sx={{
            p: 3,
            border: '2px dashed rgba(182, 138, 55, 0.4)',
            borderRadius: '12px',
            bgcolor: 'rgba(182, 138, 55, 0.04)',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(182, 138, 55, 0.08)',
              borderColor: GOLD,
            },
          }}
        >
          <Upload size={28} color={GOLD_DEEP} strokeWidth={2} />
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: INK_HEADING, mt: 1 }}>
            {fileName || 'Click to choose a CSV or drag-and-drop here'}
          </Typography>
          {parsedRows.length > 0 && (
            <Typography sx={{ fontSize: '0.82rem', color: GOLD_DEEP, mt: 0.5, fontWeight: 600 }}>
              {parsedRows.length} rows ready to import
            </Typography>
          )}
        </Box>

        {lastResult && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: '10px',
              bgcolor: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
              <CheckCircle2 size={16} color="#15803D" />
              <Typography sx={{ fontWeight: 700, color: '#15803D', fontSize: '0.88rem' }}>
                Last import: {lastResult.imported} added · {lastResult.skippedDuplicates} duplicates skipped · {lastResult.errors?.length || 0} errors
              </Typography>
            </Box>
            {lastResult.errors?.length > 0 && (
              <Box sx={{ mt: 0.75, fontSize: '0.78rem', color: '#B23A3A' }}>
                {lastResult.errors.slice(0, 5).map((err, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <AlertTriangle size={12} />
                    Row {err.row}: {err.reason}
                  </Box>
                ))}
                {lastResult.errors.length > 5 && (
                  <Box sx={{ mt: 0.4 }}>...and {lastResult.errors.length - 5} more</Box>
                )}
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ borderTop: '1px solid rgba(182, 138, 55, 0.18)', px: 3, py: 2 }}>
        <Button onClick={handleClose} sx={{ color: INK_MUTED }}>
          Close
        </Button>
        <Button
          onClick={() => onImport(parsedRows)}
          disabled={parsedRows.length === 0 || isPending}
          sx={{
            px: 3,
            py: 1,
            fontWeight: 700,
            color: '#1B1408',
            background: goldButtonShine,
            border: '1px solid rgba(255, 235, 165, 0.55)',
            borderRadius: '8px',
            '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
            '&.Mui-disabled': { opacity: 0.6, color: '#1B1408' },
          }}
        >
          {isPending ? <CircularProgress size={18} /> : `Import ${parsedRows.length || ''} Rows`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const MyBuyers = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // Adding, importing and editing are VIP; viewing and deleting work on any plan.
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
  });
  const plan = subData?.data?.current;
  const canManage = !!plan?.access?.privateBuyers;
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const limit = 20;

  // Debounce live search — fires query 300ms after user stops typing,
  // no Enter needed.
  React.useEffect(() => {
    const t = setTimeout(() => {
      setAppliedQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['my-buyers', page, appliedQuery],
    queryFn: () => ApiService.getMyBuyers({ page, limit, q: appliedQuery }),
  });
  const buyers = data?.data || [];
  // The API sends the totals as `meta` (kept `pagination` as a fallback).
  const pagination = data?.meta || data?.pagination || { count: buyers.length, pages: 1 };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['my-buyers'] });

  const createMutation = useMutation({
    mutationFn: (payload) => ApiService.createBuyer(payload),
    onSuccess: () => {
      toast.success('Buyer added');
      setFormOpen(false);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to add buyer');
      if (err?.upgrade) navigate('/user/subscription');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => ApiService.updateBuyer(id, payload),
    onSuccess: () => {
      toast.success('Buyer updated');
      setFormOpen(false);
      setEditing(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to update buyer');
      if (err?.upgrade) navigate('/user/subscription');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => ApiService.deleteBuyer(id),
    onSuccess: () => {
      toast.success('Buyer deleted');
      invalidate();
    },
    onError: (err) => toast.error(err?.message || 'Failed to delete buyer'),
  });

  const importMutation = useMutation({
    mutationFn: (rows) => ApiService.importBuyers(rows),
    onSuccess: (res) => {
      const result = res?.data || null;
      setImportResult(result);
      toast.success(
        `Imported ${result?.imported || 0} · ${result?.skippedDuplicates || 0} duplicates skipped`,
      );
      invalidate();
      // Auto-close the import modal once the user has seen the success
      // summary inside it (small delay so the green panel registers).
      // Errors keep the modal open so the user can review row-level
      // diagnostics — no auto-close in that case.
      if (result && (!result.errors || result.errors.length === 0)) {
        setTimeout(() => {
          setImportOpen(false);
          setImportResult(null);
        }, 1600);
      }
    },
    onError: (err) => {
      toast.error(err?.message || 'Import failed');
      if (err?.upgrade) navigate('/user/subscription');
    },
  });

  const handleEdit = (buyer) => {
    setEditing(buyer);
    setFormOpen(true);
  };

  const handleDelete = (buyer) => {
    if (window.confirm(`Delete ${buyer.name} from your buyer list?`)) {
      deleteMutation.mutate(buyer._id);
    }
  };

  const handleSubmitForm = (payload) => {
    if (editing) {
      updateMutation.mutate({ id: editing._id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}>
      {/* Single bordered cream panel that contains everything — header,
          toolbar, stat strip, and table — per the approved design. Reads
          as one unified marketplace surface. */}
      <Box
        sx={{
          bgcolor: PAGE_BG,
          border: '1px solid rgba(182, 138, 55, 0.22)',
          borderRadius: '14px',
          overflow: 'hidden',
          boxShadow:
            '0 8px 24px -10px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        }}
      >
      {/* Hero header */}
      <Box sx={{ px: { xs: 2.5, md: 4 }, pt: { xs: 3, md: 3.5 }, pb: { xs: 2.5, md: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              bgcolor: 'rgba(182, 138, 55, 0.12)',
              border: '1px solid rgba(182, 138, 55, 0.3)',
              color: GOLD_DEEP,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Users size={14} strokeWidth={2.4} />
          </Box>
          <Typography
            sx={{
              fontSize: { xs: '0.74rem', md: '0.82rem' },
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD,
            }}
          >
            Private Buyer List
          </Typography>
        </Box>
        <Typography
          component="h1"
          sx={{
            fontFamily: '"Sora", sans-serif',
            fontWeight: 800,
            fontSize: { xs: '2rem', sm: '2.4rem', md: '2.6rem' },
            lineHeight: 1.05,
            color: INK_HEADING,
            mb: 1,
            letterSpacing: '-0.02em',
          }}
        >
          My Buyers
        </Typography>
        <Typography
          sx={{
            color: INK_HEADING,
            fontSize: { xs: '0.95rem', md: '1rem' },
            fontWeight: 500,
            lineHeight: 1.6,
            maxWidth: 720,
          }}
        >
          Keep your own list of trusted buyers. {canManage ? 'You can' : 'On the VIP plan you can'} send them your deals
          by email or SMS. They only ever appear in <em>your</em> account.
        </Typography>
      </Box>

      {/* Toolbar — search + actions */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          gap: 1.5,
          px: { xs: 2.5, md: 4 },
          pb: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#fff',
            border: '1px solid rgba(182, 138, 55, 0.25)',
            borderRadius: '10px',
            px: 1.25,
            py: 0.5,
            flex: { sm: 1 },
            maxWidth: { sm: 460 },
          }}
        >
          <Search size={16} color={GOLD_DEEP} />
          <TextField
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, phone, or tag"
            variant="standard"
            InputProps={{ disableUnderline: true }}
            sx={{ flex: 1, '& input': { py: 1, fontSize: '0.9rem' } }}
          />
          {searchInput && (
            <IconButton
              size="small"
              onClick={() => setSearchInput('')}
              sx={{ color: INK_MUTED }}
            >
              <X size={14} />
            </IconButton>
          )}
        </Box>

        {plan && !canManage && (
          <Button
            onClick={() => navigate('/user/subscription')}
            sx={{ px: 2.5, py: 1.05, fontSize: '0.88rem', fontWeight: 700, color: '#1B1408', background: goldButtonShine, borderRadius: '10px', textTransform: 'none', '&:hover': { background: goldButtonShine } }}
          >
            Upgrade to VIP
          </Button>
        )}
        {canManage && (
        <Stack direction="row" spacing={1.25}>
          <Button
            onClick={() => setImportOpen(true)}
            startIcon={<Upload size={16} strokeWidth={2.2} />}
            sx={{
              px: 2.25,
              py: 1.05,
              fontSize: '0.85rem',
              fontWeight: 700,
              color: GOLD_DEEP,
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.4)',
              borderRadius: '10px',
              textTransform: 'none',
              '&:hover': {
                bgcolor: 'rgba(182, 138, 55, 0.06)',
                borderColor: GOLD,
                color: GOLD,
              },
            }}
          >
            Import CSV
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            startIcon={<Plus size={16} strokeWidth={2.4} />}
            sx={{
              px: 2.5,
              py: 1.05,
              fontSize: '0.88rem',
              fontWeight: 700,
              color: '#1B1408',
              background: goldButtonShine,
              border: '1px solid rgba(255, 235, 165, 0.55)',
              borderRadius: '10px',
              textTransform: 'none',
              boxShadow: '0 6px 14px -4px rgba(143, 100, 30, 0.4)',
              '&:hover': {
                background: goldButtonShine,
                transform: 'translateY(-1px)',
                boxShadow: '0 10px 18px -4px rgba(143, 100, 30, 0.5)',
              },
            }}
          >
            Add Buyer
          </Button>
        </Stack>
        )}
      </Box>

      {plan && !canManage && (
        <Box role="status" sx={{ mx: { xs: 2.5, md: 4 }, mb: 2, p: 1.75, borderRadius: '10px', bgcolor: '#FFF7E6', border: `1px solid ${GOLD}`, fontSize: '0.88rem', color: INK_HEADING, lineHeight: 1.55 }}>
          Adding, importing and editing private buyers, and sending them email or SMS campaigns,
          are included in the VIP plan. You can still view and delete the buyers already in your list.
        </Box>
      )}

      {/* Stat strip — sits flush inside the panel above the table */}
      <Box
        sx={{
          mx: { xs: 2.5, md: 4 },
          px: 2,
          py: 1.25,
          borderRadius: '10px',
          bgcolor: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(182, 138, 55, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 2,
        }}
      >
        <Users size={14} color={GOLD_DEEP} strokeWidth={2.2} />
        <Typography
          sx={{
            fontSize: '0.85rem',
            color: INK_BODY,
            fontWeight: 600,
          }}
        >
          {pagination.count} {pagination.count === 1 ? 'buyer' : 'buyers'} in your list
          {appliedQuery ? ` (filtered by "${appliedQuery}")` : ''}
        </Typography>
      </Box>

      {/* Table — full-bleed inside the cream panel, white surface so
          rows pop against the cream backdrop. */}
      <Box
        sx={{
          mx: { xs: 2.5, md: 4 },
          mb: { xs: 3, md: 4 },
          bgcolor: '#fff',
          border: '1px solid rgba(182, 138, 55, 0.22)',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 4px 12px -6px rgba(123, 90, 31, 0.14)',
        }}
      >
        {/* Header row */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'grid' },
            gridTemplateColumns: '1.2fr 1.3fr 0.9fr 1.1fr 1.4fr 90px',
            gap: 1.5,
            px: 2,
            py: 1.5,
            bgcolor: 'rgba(182, 138, 55, 0.06)',
            borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          }}
        >
          {['Name', 'Email', 'Phone', 'Tags', 'Notes', ''].map((h) => (
            <Typography
              key={h || 'actions'}
              sx={{
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: GOLD_DEEP,
              }}
            >
              {h}
            </Typography>
          ))}
        </Box>

        {/* Rows */}
        {isLoading ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <CircularProgress size={24} sx={{ color: GOLD }} />
          </Box>
        ) : buyers.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <Users size={36} color={INK_MUTED} strokeWidth={1.5} />
            <Typography
              sx={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: INK_HEADING,
                mt: 1.5,
              }}
            >
              {appliedQuery ? 'No buyers match that search' : 'No buyers yet'}
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED, mt: 0.5 }}>
              {appliedQuery
                ? 'Try a different search term.'
                : canManage ? 'Add buyers manually or import a CSV to get started.' : 'Private buyer lists are included in the VIP plan.'}
            </Typography>
          </Box>
        ) : (
          buyers.map((b) => (
            <BuyerRow key={b._id} buyer={b} canManage={canManage} onEdit={handleEdit} onDelete={handleDelete} />
          ))
        )}
      </Box>

      {/* Pagination — inside the cream panel, below the table */}
      {pagination.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pb: 3 }}>
          <Pagination
            count={pagination.pages}
            page={page}
            onChange={(_, p) => setPage(p)}
            sx={{
              '& .MuiPaginationItem-root': {
                color: INK_BODY,
                '&.Mui-selected': {
                  background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                  color: '#161616',
                  fontWeight: 700,
                  border: '1px solid rgba(182, 138, 55, 0.4)',
                },
              },
            }}
          />
        </Box>
      )}
      </Box>{/* /unified cream panel */}

      <BuyerFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSubmit={handleSubmitForm}
        isPending={createMutation.isPending || updateMutation.isPending}
      />
      <ImportDialog
        open={importOpen}
        onClose={() => {
          setImportOpen(false);
          setImportResult(null);
        }}
        onImport={(rows) => importMutation.mutate(rows)}
        isPending={importMutation.isPending}
        lastResult={importResult}
      />
    </Box>
  );
};

export default MyBuyers;
