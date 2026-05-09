import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Document,
  Page,
  Text,
  View,
  Image,
  pdf,
} from '@react-pdf/renderer';
import {
  Box,
  Typography,
  Container,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
  IconButton,
  Avatar,
  Stack,
  Tooltip,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { saveAs } from 'file-saver';
import { toast } from 'react-hot-toast';
import {
  MapPin,
  Map as MapLucide,
  Copy,
  Download,
  BedDouble,
  Bath,
  Ruler,
  Home,
  Wrench,
  Car,
  Calendar,
  Trees,
  Layers,
  Clock,
  Eye,
  Heart,
  MessageCircle,
} from 'lucide-react';

import Navbar from '../../layouts/Navbar';
import { useApp } from '../../context/AppContext';
import ApiService from '../../api/api_service';
import Loader from '../../components/HomePage-Component/Loader';

import ImageSlider from '../../components/DetailPage-Component/ImageSlider';
import PropertyDetailItem from '../../components/DetailPage-Component/PropertyDetailItem';
import ComparableSalesTable from '../../components/DetailPage-Component/ComparableSalesTable.jsx';
import DealSummary from '../../components/DetailPage-Component/DealSummary';
import PropertySummaryCard from '../../components/DetailPage-Component/PropertySummaryCard';
import MobilePriceBar from '../../components/DetailPage-Component/MobilePriceBar';
import OfferDialog from '../../components/DetailPage-Component/OfferDialog';

// ------------------------- Design tokens -------------------------
const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN_DEEP = '#0A3E1C';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

// ------------------------- PDF (kept, lightly cleaned) -------------------------
const OFFMARKET_LOGO_SVG =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTY0IiBoZWlnaHQ9Ijg0IiB2aWV3Qm94PSIwIDAgMTY0IDg0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxNjQiIGhlaWdodD0iODQiIGZpbGw9IiNCNjhBMzciLz48dGV4dCB4PSI4MiIgeT0iNTAiIGZpbGw9IiNGN0YzRTkiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9ImJvbGQiPk9mZk1hcmtldDwvdGV4dD48L3N2Zz4=';

const pdfStyles = StyleSheet.create({
  page: {
    paddingBottom: 40,
    fontFamily: 'Helvetica',
    backgroundColor: '#F7F3E9',
    position: 'relative',
  },
  header: {
    backgroundColor: '#1A1408',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: { width: 90, height: 32, marginRight: 18 },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#EFD58A',
    letterSpacing: 1,
  },
  heroBanner: { width: '100%', height: 160, position: 'relative' },
  heroImage: { width: '100%', height: 160, objectFit: 'cover' },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: 160,
    backgroundColor: 'rgba(20, 14, 8, 0.45)',
    justifyContent: 'flex-end',
    padding: 24,
  },
  heroText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  heroSubText: { color: '#EFD58A', fontSize: 11, fontWeight: 500 },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 24,
    marginBottom: 18,
    padding: 18,
    border: '1px solid #EFE4C8',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#7B5A1F',
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  featureItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingRight: 8,
  },
  featureLabel: {
    fontWeight: 'bold',
    fontSize: 11,
    color: '#7C786E',
    marginRight: 4,
    width: 80,
  },
  featureValue: { fontSize: 11, color: '#161616' },
  footerBar: {
    backgroundColor: '#1A1408',
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  footerText: { color: '#EFD58A', fontSize: 10, textAlign: 'center', width: '100%' },
});

const formatNumber = (val) => {
  const num = Number(val);
  return !isNaN(num) && isFinite(num) ? num.toLocaleString() : val;
};

const PropertyPDFDocument = ({ property }) => (
  <Document>
    <Page size="A4" style={pdfStyles.page}>
      <View style={pdfStyles.header}>
        <Image src={OFFMARKET_LOGO_SVG} style={pdfStyles.logo} />
        <Text style={pdfStyles.headerTitle}>Property Details</Text>
      </View>
      {property.images?.length > 0 && (
        <View style={pdfStyles.heroBanner}>
          <Image
            src={property.images[property.mainPhotoIndex || 0]}
            style={pdfStyles.heroImage}
          />
          <View style={pdfStyles.heroOverlay}>
            <Text style={pdfStyles.heroText}>{property.title}</Text>
            <Text style={pdfStyles.heroSubText}>
              {property.location?.address?.streetAddress},{' '}
              {property.location?.address?.city}
            </Text>
          </View>
        </View>
      )}
      <View style={pdfStyles.sectionCard}>
        <Text style={pdfStyles.sectionTitle}>Deal Summary</Text>
        <View style={pdfStyles.featureGrid}>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Price:</Text>
            <Text style={pdfStyles.featureValue}>
              ${formatNumber(property.price)}
            </Text>
          </View>
          {property.arv != null && (
            <View style={pdfStyles.featureItem}>
              <Text style={pdfStyles.featureLabel}>ARV:</Text>
              <Text style={pdfStyles.featureValue}>
                ${formatNumber(property.arv)}
              </Text>
            </View>
          )}
          {property.rent != null && (
            <View style={pdfStyles.featureItem}>
              <Text style={pdfStyles.featureLabel}>Rent / mo:</Text>
              <Text style={pdfStyles.featureValue}>
                ${formatNumber(property.rent)}
              </Text>
            </View>
          )}
          {property.rehab != null && (
            <View style={pdfStyles.featureItem}>
              <Text style={pdfStyles.featureLabel}>Rehab:</Text>
              <Text style={pdfStyles.featureValue}>
                ${formatNumber(property.rehab)}
              </Text>
            </View>
          )}
        </View>
      </View>
      <View style={pdfStyles.sectionCard}>
        <Text style={pdfStyles.sectionTitle}>Property</Text>
        <View style={pdfStyles.featureGrid}>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Beds:</Text>
            <Text style={pdfStyles.featureValue}>{property.bedrooms}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Baths:</Text>
            <Text style={pdfStyles.featureValue}>{property.bathrooms}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Area:</Text>
            <Text style={pdfStyles.featureValue}>{property.area} m²</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Status:</Text>
            <Text style={pdfStyles.featureValue}>{property.status}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Condition:</Text>
            <Text style={pdfStyles.featureValue}>
              {property.condition || '—'}
            </Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Year:</Text>
            <Text style={pdfStyles.featureValue}>{property.year || '—'}</Text>
          </View>
        </View>
      </View>
      {property.description && (
        <View style={pdfStyles.sectionCard}>
          <Text style={pdfStyles.sectionTitle}>Description</Text>
          <Text style={[pdfStyles.featureValue, { lineHeight: 1.5 }]}>
            {property.description}
          </Text>
        </View>
      )}
      <View style={pdfStyles.footerBar} fixed>
        <Text style={pdfStyles.footerText}>
          © {new Date().getFullYear()} OffMarket Deals — www.dealsoffmarket.com
        </Text>
      </View>
    </Page>
  </Document>
);

// ------------------------- Helpers -------------------------
const ActionChip = ({ icon: Icon, label, onClick }) => (
  <Tooltip title={label} arrow>
    <IconButton
      onClick={onClick}
      sx={{
        width: 40,
        height: 40,
        borderRadius: '10px',
        bgcolor: 'rgba(255, 255, 255, 0.6)',
        border: '1px solid rgba(182, 138, 55, 0.25)',
        color: GOLD_DEEP,
        boxShadow:
          '0 2px 6px -2px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        transition: 'all 0.25s ease',
        '&:hover': {
          bgcolor: '#fff',
          color: GOLD,
          transform: 'translateY(-1px)',
          borderColor: 'rgba(182, 138, 55, 0.45)',
        },
      }}
    >
      <Icon size={18} strokeWidth={1.8} />
    </IconButton>
  </Tooltip>
);

// Live FOMO activity strip — shown above the deal summary
const formatListedAgo = (createdAt) => {
  if (!createdAt) return null;
  const diffMs = Date.now() - new Date(createdAt).getTime();
  if (!isFinite(diffMs) || diffMs < 0) return null;
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 60) return `Listed ${minutes || 1} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `Listed ${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 7) return `Listed ${days} day${days === 1 ? '' : 's'} ago`;
  if (days < 30) return `Listed ${Math.floor(days / 7)} week${Math.floor(days / 7) === 1 ? '' : 's'} ago`;
  return `Listed ${Math.floor(days / 30)} month${Math.floor(days / 30) === 1 ? '' : 's'} ago`;
};

const FOMOStat = ({ icon: Icon, label, value }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      flex: '1 1 auto',
      minWidth: { xs: '100%', sm: 0 },
      px: { xs: 1.5, sm: 2 },
      py: 1.25,
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '10px',
        bgcolor: 'rgba(182, 138, 55, 0.12)',
        border: '1px solid rgba(182, 138, 55, 0.25)',
        color: GOLD_DEEP,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={17} strokeWidth={2.2} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: { xs: '0.95rem', md: '1.02rem' },
          fontWeight: 800,
          color: INK_HEADING,
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: INK_MUTED,
          mt: 0.25,
        }}
      >
        {label}
      </Typography>
    </Box>
  </Box>
);

const FOMOStrip = ({ createdAt, viewCount, watchlistCount }) => {
  const listedAgo = formatListedAgo(createdAt);
  if (!listedAgo && !viewCount && !watchlistCount) return null;
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
        alignItems: 'stretch',
        bgcolor: 'rgba(255, 255, 255, 0.65)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.2)',
        borderRadius: '14px',
        boxShadow:
          '0 6px 18px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        overflow: 'hidden',
        '& > *:not(:last-child)': {
          borderRight: { sm: '1px solid rgba(182, 138, 55, 0.18)' },
          borderBottom: { xs: '1px solid rgba(182, 138, 55, 0.18)', sm: 'none' },
        },
      }}
    >
      {listedAgo && <FOMOStat icon={Clock} label="On the market" value={listedAgo} />}
      {viewCount > 0 && (
        <FOMOStat
          icon={Eye}
          label="Investors viewed"
          value={`${viewCount.toLocaleString()} ${viewCount === 1 ? 'investor' : 'investors'}`}
        />
      )}
      {watchlistCount > 0 && (
        <FOMOStat
          icon={Heart}
          label="On watchlists"
          value={`${watchlistCount.toLocaleString()} ${watchlistCount === 1 ? 'investor saved' : 'investors saved'}`}
        />
      )}
    </Box>
  );
};

const StatusChip = ({ status }) => {
  if (!status) return null;
  const isSold = status === 'sold';
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        py: 0.6,
        borderRadius: '999px',
        background: isSold
          ? 'linear-gradient(135deg, #B23A3A 0%, #7A1F1F 100%)'
          : 'linear-gradient(135deg, #1B5E20 0%, #0A3E1C 100%)',
        color: '#fff',
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        boxShadow:
          '0 4px 10px -3px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
      }}
    >
      {isSold ? 'Sold' : 'Active'}
    </Box>
  );
};

// ------------------------- Page -------------------------
const PropertyDetailPage = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useApp();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['property-detail', propertyId],
    queryFn: () => ApiService.getPropertyById(propertyId),
    enabled: !!propertyId,
  });
  const property = data?.data;
  const viewCount = property?.viewCount || 0;

  // Document title
  useEffect(() => {
    if (property?.title) document.title = `${property.title} — OffMarket`;
  }, [property?.title]);

  // Page bg
  useEffect(() => {
    const main = document.querySelector('main');
    const prev = main?.style.backgroundColor;
    if (main) main.style.backgroundColor = PAGE_BG;
    return () => {
      if (main) main.style.backgroundColor = prev || '';
    };
  }, []);

  // Dialogs
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [mapDialogOpen, setMapDialogOpen] = useState(false);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);

  // Message owner mutation (for "Questions? Send a message")
  const chatMutation = useMutation({
    mutationFn: (params) =>
      ApiService.getChatId(params.userId, params.propertyId),
    onSuccess: (response) => {
      const chatId = response.data;
      if (chatId) {
        navigate(`/user/inbox?chatId=${chatId}`);
        toast.success('Chat opened');
      } else {
        toast.error('Could not open chat. Please try again.');
      }
    },
    onError: () => {
      toast.error('Could not start chat. Please try again later.');
    },
  });

  const handleSendMessage = () => {
    if (!isAuthenticated) {
      toast.error('Sign in to send a message');
      navigate('/login');
      return;
    }
    if (!property?.user?._id) {
      toast.error('User information not available');
      return;
    }
    chatMutation.mutate({
      userId: property.user._id,
      propertyId: property._id,
    });
  };

  const handleDownloadPDF = async () => {
    setPdfDialogOpen(false);
    const blob = await pdf(<PropertyPDFDocument property={property} />).toBlob();
    saveAs(blob, `${property.title || 'property'}.pdf`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied');
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: PAGE_BG,
        }}
      >
        <Loader message="Loading property..." size={60} fontSize={20} />
      </Box>
    );
  }
  if (isError || !property) {
    return (
      <Box sx={{ minHeight: 400, color: 'red', textAlign: 'center', pt: 8 }}>
        {error?.message || 'Failed to load property.'}
      </Box>
    );
  }

  const address = property.location?.address;
  const owner = property.user;

  return (
    <>
      <Navbar />
      <Box
        sx={{
          bgcolor: PAGE_BG,
          minHeight: '100vh',
          pb: { xs: 12, md: 8 }, // extra bottom space for mobile fixed bar
          backgroundImage:
            'radial-gradient(1200px 600px at 100% 0%, rgba(201, 161, 78, 0.05) 0%, transparent 60%)',
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ position: 'relative', pt: { xs: 4, md: 6 } }}
        >
          {/* HEADER */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            {/* Top row: status + condition (left) and compact action icons (right) */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                mb: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  flexWrap: 'wrap',
                  minWidth: 0,
                }}
              >
                <StatusChip status={property.propertyStatus} />
                <Typography
                  sx={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: INK_MUTED,
                  }}
                >
                  {property.status}
                  {property.condition ? ` · ${property.condition}` : ''}
                </Typography>
              </Box>

              {/* Compact action icons — relocated to the top-right per
                  client feedback. Tooltip-only labels keep them out of the
                  way; the actions remain one tap away. */}
              <Stack direction="row" spacing={0.75} sx={{ flexShrink: 0 }}>
                <ActionChip
                  icon={MapLucide}
                  label="View on Map"
                  onClick={() => setMapDialogOpen(true)}
                />
                <ActionChip
                  icon={Copy}
                  label="Copy Link"
                  onClick={handleCopy}
                />
                <ActionChip
                  icon={Download}
                  label="Download PDF"
                  onClick={() => setPdfDialogOpen(true)}
                />
              </Stack>
            </Box>

            <Typography
              component="h1"
              sx={{
                fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: { xs: '2rem', sm: '2.6rem', md: '3rem' },
                lineHeight: 1.05,
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                mb: 1.5,
                letterSpacing: '-0.015em',
              }}
            >
              {property.title}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
                color: INK_BODY,
                mb: 2.5,
              }}
            >
              <Box sx={{ color: GOLD, mt: 0.4, flexShrink: 0 }}>
                <MapPin size={18} strokeWidth={2} />
              </Box>
              <Typography
                sx={{
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  fontWeight: 600,
                  color: INK_HEADING,
                  lineHeight: 1.45,
                }}
              >
                {address?.streetAddress}
                {address?.city ? `, ${address.city}` : ''}
                {address?.state ? `, ${address.state}` : ''}
                {address?.zipCode ? ` ${address.zipCode}` : ''}
              </Typography>
            </Box>

            {/* Live activity / FOMO strip per client feedback */}
            <FOMOStrip
              createdAt={property.createdAt}
              viewCount={viewCount}
              watchlistCount={property.watchlistCount}
            />
          </Box>

          {/* DEAL SUMMARY */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <DealSummary
              price={property.price}
              arv={property.arv}
              rent={property.rent}
              rehab={property.rehab}
            />
          </Box>

          {/* MAIN GRID — 2 columns on desktop. Sticky needs default stretch alignment so the right track can be tall enough for the sticky element to scroll inside. */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
              gap: { xs: 3, md: 4 },
            }}
          >
            {/* LEFT — content */}
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ mb: 4 }}>
                <ImageSlider images={property.images} />
              </Box>

              {/* Property feature grid */}
              <Box sx={{ mb: 4 }}>
                <Typography
                  sx={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: GOLD_DEEP,
                    mb: 1.5,
                  }}
                >
                  Property Highlights
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'repeat(2, 1fr)',
                      sm: 'repeat(3, 1fr)',
                    },
                    gap: 1.5,
                  }}
                >
                  <PropertyDetailItem
                    icon={<BedDouble />}
                    text={`${property.bedrooms} Bedrooms`}
                  />
                  <PropertyDetailItem
                    icon={<Bath />}
                    text={`${property.bathrooms} Bathrooms`}
                  />
                  <PropertyDetailItem icon={<Ruler />} text={`${property.area} m²`} />
                  <PropertyDetailItem icon={<Home />} text={property.status} />
                  {property.year && (
                    <PropertyDetailItem
                      icon={<Calendar />}
                      text={`Built ${property.year}`}
                    />
                  )}
                  {property.condition && (
                    <PropertyDetailItem icon={<Wrench />} text={property.condition} />
                  )}
                  {property.view && (
                    <PropertyDetailItem icon={<Trees />} text={property.view} />
                  )}
                  {property.parkingType && (
                    <PropertyDetailItem icon={<Car />} text={property.parkingType} />
                  )}
                  {property.roofType && (
                    <PropertyDetailItem icon={<Layers />} text={property.roofType} />
                  )}
                </Box>
              </Box>

              {/* Description */}
              {property.description && (
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.65)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(182, 138, 55, 0.18)',
                    borderRadius: '14px',
                    p: { xs: 3, md: 4 },
                    mb: 4,
                    boxShadow:
                      '0 6px 18px -8px rgba(123, 90, 31, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: GOLD_DEEP,
                      mb: 1.5,
                    }}
                  >
                    About This Property
                  </Typography>
                  <Typography
                    sx={{
                      color: INK_BODY,
                      fontSize: '0.98rem',
                      lineHeight: 1.75,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {property.description}
                  </Typography>
                </Box>
              )}

              {/* Embedded Google Map — premium presence per client feedback */}
              {property.location?.coordinates &&
                Array.isArray(property.location.coordinates) &&
                property.location.coordinates.length === 2 && (
                  <Box
                    sx={{
                      mb: 4,
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: '1px solid rgba(182, 138, 55, 0.22)',
                      boxShadow:
                        '0 12px 28px -10px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                      bgcolor: '#0F1011',
                    }}
                  >
                    <Box
                      sx={{
                        px: 2.5,
                        py: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        borderBottom: '1px solid rgba(182, 138, 55, 0.22)',
                        bgcolor: 'rgba(255, 255, 255, 0.85)',
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          bgcolor: 'rgba(182, 138, 55, 0.12)',
                          border: '1px solid rgba(182, 138, 55, 0.25)',
                          color: GOLD_DEEP,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <MapPin size={16} strokeWidth={2.2} />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          sx={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            letterSpacing: '0.14em',
                            textTransform: 'uppercase',
                            color: GOLD_DEEP,
                            lineHeight: 1,
                            mb: 0.4,
                          }}
                        >
                          Location
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: { xs: '0.92rem', md: '0.98rem' },
                            fontWeight: 700,
                            color: INK_HEADING,
                            lineHeight: 1.2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {address?.streetAddress}
                          {address?.city ? `, ${address.city}` : ''}
                          {address?.state ? `, ${address.state}` : ''}
                        </Typography>
                      </Box>
                      <Button
                        onClick={() => setMapDialogOpen(true)}
                        sx={{
                          flexShrink: 0,
                          py: 0.6,
                          px: 1.75,
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: GOLD_DEEP,
                          bgcolor: 'transparent',
                          border: '1px solid rgba(182, 138, 55, 0.4)',
                          borderRadius: '999px',
                          '&:hover': {
                            bgcolor: 'rgba(182, 138, 55, 0.08)',
                            borderColor: GOLD,
                            color: GOLD,
                          },
                        }}
                      >
                        Expand
                      </Button>
                    </Box>
                    <Box
                      component="iframe"
                      src={`https://maps.google.com/maps?q=${property.location.coordinates[1]},${property.location.coordinates[0]}&z=15&output=embed`}
                      title="Property location map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      sx={{
                        width: '100%',
                        height: { xs: 280, md: 380 },
                        border: 0,
                        display: 'block',
                      }}
                    />
                  </Box>
                )}

              {/* Comparable Sales (kept) */}
              <ComparableSalesTable propertyId={property._id} property={property} />
            </Box>

            {/* RIGHT — sticky sidebar (outer Box is the grid item; inner Box does the sticky) */}
            <Box sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  position: { xs: 'static', md: 'sticky' },
                  // 76px sticky navbar + tight 8px gap so sidebar hugs
                  // closer to the top instead of leaving an obvious gap.
                  top: { md: 84 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                }}
              >
                <PropertySummaryCard
                  property={property}
                  onMakeOffer={() => setOfferDialogOpen(true)}
                  onSendMessage={handleSendMessage}
                  viewCount={viewCount}
                />

              {/* Posted By card */}
              {owner && (
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.85)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(182, 138, 55, 0.28)',
                    borderRadius: '16px',
                    p: { xs: 2.75, sm: 3 },
                    boxShadow:
                      '0 12px 28px -10px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: GOLD_DEEP,
                      mb: 2,
                    }}
                  >
                    Listed By
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      mb: 2.25,
                    }}
                  >
                    <Avatar
                      src={owner.imgUrl || owner.avatar}
                      alt={owner.name || 'Owner'}
                      sx={{
                        width: 72,
                        height: 72,
                        bgcolor: GOLD_DEEP,
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        border: '3px solid rgba(182, 138, 55, 0.5)',
                        boxShadow:
                          '0 8px 20px -6px rgba(123, 90, 31, 0.4), 0 0 0 4px rgba(255, 255, 255, 0.6)',
                      }}
                    >
                      {(owner.name || 'O')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          color: INK_HEADING,
                          lineHeight: 1.2,
                          mb: 0.5,
                        }}
                      >
                        {owner.name || 'Owner'}
                      </Typography>
                      <Box
                        component="button"
                        onClick={() => navigate(`/user-properties/${owner._id}`)}
                        sx={{
                          background: 'none',
                          border: 'none',
                          p: 0,
                          cursor: 'pointer',
                          color: GOLD_DEEP,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          textUnderlineOffset: 3,
                          transition: 'color 0.2s ease',
                          '&:hover': { color: GOLD },
                        }}
                      >
                        View all listings →
                      </Box>
                    </Box>
                  </Box>
                  <Button
                    fullWidth
                    onClick={handleSendMessage}
                    startIcon={<MessageCircle size={16} strokeWidth={2.2} />}
                    sx={{
                      py: 1.2,
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'none',
                      color: GOLD_DEEP,
                      bgcolor: 'transparent',
                      border: '1.5px solid rgba(182, 138, 55, 0.45)',
                      borderRadius: '10px',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'rgba(182, 138, 55, 0.08)',
                        borderColor: GOLD,
                        color: GOLD,
                      },
                    }}
                  >
                    Send a Message
                  </Button>
                </Box>
              )}
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Mobile fixed price bar */}
      <MobilePriceBar
        price={property.price}
        onMakeOffer={() => setOfferDialogOpen(true)}
      />

      {/* Offer Dialog */}
      <OfferDialog
        open={offerDialogOpen}
        onClose={() => setOfferDialogOpen(false)}
        property={property}
      />

      {/* PDF download dialog */}
      <Dialog
        open={pdfDialogOpen}
        onClose={() => setPdfDialogOpen(false)}
        TransitionComponent={Slide}
        PaperProps={{
          sx: { borderRadius: '12px', border: '1px solid rgba(182, 138, 55, 0.2)' },
        }}
      >
        <DialogTitle
          sx={{
            color: INK_HEADING,
            fontWeight: 700,
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
          }}
        >
          Download Property PDF
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: INK_BODY }}>
            Get the full property details as a PDF you can share or save.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setPdfDialogOpen(false)}
            sx={{
              textTransform: 'none',
              color: INK_MUTED,
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDownloadPDF}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              color: '#1B1408',
              background:
                'linear-gradient(90deg, #6B4F1B 0%, #EFD58A 25%, #8C6920 50%, #F2DC92 75%, #6B4F1B 100%)',
              px: 3,
              py: 1,
              borderRadius: '8px',
              border: '1px solid rgba(255, 235, 165, 0.5)',
              boxShadow: '0 8px 16px -4px rgba(143, 100, 30, 0.4)',
              '&:hover': { transform: 'translateY(-1px)' },
            }}
          >
            Download
          </Button>
        </DialogActions>
      </Dialog>

      {/* Map Dialog */}
      <Dialog
        open={mapDialogOpen}
        onClose={() => setMapDialogOpen(false)}
        TransitionComponent={Slide}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '14px', overflow: 'hidden' },
        }}
      >
        <DialogTitle
          sx={{
            color: INK_HEADING,
            fontWeight: 700,
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
          }}
        >
          Property Location
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ height: 460, width: '100%' }}>
            {property.location?.coordinates &&
            Array.isArray(property.location.coordinates) &&
            property.location.coordinates.length === 2 ? (
              <iframe
                src={`https://maps.google.com/maps?q=${property.location.coordinates[1]},${property.location.coordinates[0]}&z=15&output=embed`}
                width="100%"
                height="460"
                style={{ border: 0, display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Property Location"
              />
            ) : (
              <Box
                sx={{
                  height: 460,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#FAF6EB',
                  textAlign: 'center',
                  px: 4,
                }}
              >
                <Box>
                  <MapPin size={56} color={GOLD} />
                  <Typography sx={{ fontWeight: 700, color: INK_HEADING, mt: 1 }}>
                    Coordinates not available
                  </Typography>
                  <Typography sx={{ color: INK_MUTED, fontSize: '0.9rem', mt: 0.5 }}>
                    {address?.streetAddress}, {address?.city}, {address?.state}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setMapDialogOpen(false)}
            sx={{
              textTransform: 'none',
              color: INK_MUTED,
              fontWeight: 600,
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PropertyDetailPage;
