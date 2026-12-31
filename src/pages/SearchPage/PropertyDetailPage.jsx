import React, { useEffect, useMemo, useState, useRef } from 'react';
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
import { useParams, useNavigate , Link } from 'react-router-dom';
import ReplyTimeNote from '../../components/DetailPage-Component/ReplyTimeNote';
import SellerProfileDialog from '../../components/DetailPage-Component/SellerProfileDialog';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import { useQuery, useMutation } from '@tanstack/react-query';
import { saveAs } from 'file-saver';
import { toast } from 'react-hot-toast';
import { Mail,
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
  Clock,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Briefcase,
  Award,
  Star,
  Flame,
  TrendingDown,
  TrendingUp,
  Users,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Info,
  Sparkles,
  Pencil,
} from 'lucide-react';

import Navbar from '../../layouts/Navbar';
import { useApp } from '../../context/AppContext';
import ApiService from '../../api/api_service';
import Loader from '../../components/HomePage-Component/Loader';

import ImageSlider from '../../components/DetailPage-Component/ImageSlider';
import { D, goldBtnSx, outlineBtnSx } from '../../theme/design';
import PropertyCard from '../../components/PropertyCard';
import PropertyDetailItem from '../../components/DetailPage-Component/PropertyDetailItem';
import ComparableSalesTable from '../../components/DetailPage-Component/ComparableSalesTable.jsx';
import DealSummary from '../../components/DetailPage-Component/DealSummary';
import PropertySummaryCard from '../../components/DetailPage-Component/PropertySummaryCard';
import MobilePriceBar from '../../components/DetailPage-Component/MobilePriceBar';
import OfferDialog from '../../components/DetailPage-Component/OfferDialog';
import { track } from '../../utils/track';
import { formatAddress, cityStateZip, guestAddress, maskPropertyForGuest } from '../../utils/address';

// ------------------------- Design tokens -------------------------
const PAGE_BG = '#FBF9FA';
// Header and map action buttons, as in the client's design: white, grey border, gold icon.
const actionBtnSx = {
  height: 40, px: 2.25, borderRadius: '9px', border: '1px solid #E1DFE0', bgcolor: '#fff', color: '#161616',
  textTransform: 'none', fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap',
  '& .MuiButton-startIcon': { color: '#D4AE55', mr: 0.75 },
  '&:hover': { bgcolor: '#FDF9EF', borderColor: '#EBD6A2' },
  '&.Mui-disabled': { color: '#9C9890' },
};
const LINE = '#E4E2E3';
const DISPLAY_FONT = '"Sora", "Inter", -apple-system, system-ui, sans-serif';
const panelSx = { bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px' };
const sectionTitleSx = { fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1rem', color: '#161616' };
const tileSx = { bgcolor: '#F6F4F4', border: `1px solid ${LINE}`, borderRadius: '10px', p: 2, minWidth: 0 };
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN_DEEP = '#0A3E1C';

const goldText =
  'linear-gradient(135deg, #A67C25 0%, #8C6920 50%, #5E4512 100%)';

// ------------------------- PDF (kept, lightly cleaned) -------------------------
const OFFMARKET_LOGO_SVG =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTY0IiBoZWlnaHQ9Ijg0IiB2aWV3Qm94PSIwIDAgMTY0IDg0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxNjQiIGhlaWdodD0iODQiIGZpbGw9IiNCNjhBMzciLz48dGV4dCB4PSI4MiIgeT0iNTAiIGZpbGw9IiNGN0YzRTkiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9ImJvbGQiPk9mZk1hcmtldDwvdGV4dD48L3N2Zz4=';

const pdfStyles = StyleSheet.create({
  page: {
    paddingBottom: 50,
    fontFamily: 'Helvetica',
    backgroundColor: '#F7F3E9',
    position: 'relative',
  },
  // ---------- Header ----------
  header: {
    backgroundColor: '#0F1011',
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#B68A37',
  },
  brandWordmark: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: -0.4,
  },
  brandGold: { color: '#EFD58A' },
  eyebrow: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#B68A37',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  // ---------- Hero ----------
  heroBanner: { width: '100%', height: 240, position: 'relative' },
  heroImage: { width: '100%', height: 240, objectFit: 'cover' },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: 240,
    backgroundColor: 'rgba(20, 14, 8, 0.55)',
    justifyContent: 'flex-end',
    padding: 28,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  heroAddress: { color: '#EFD58A', fontSize: 11, fontWeight: 500, letterSpacing: 0.4 },
  heroPill: {
    position: 'absolute',
    top: 18,
    right: 18,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#EFD58A',
    borderRadius: 999,
  },
  heroPillText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#1B1408',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  // ---------- Hero-less title (when no image) ----------
  titleBlock: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 10,
  },
  titleH1: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#161616',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  titleAddress: { fontSize: 11, color: '#7B5A1F', fontWeight: 500 },
  // ---------- Price strip ----------
  priceStrip: {
    marginHorizontal: 24,
    marginTop: 16,
    marginBottom: 14,
    backgroundColor: '#0F1011',
    borderRadius: 10,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#a8a39a',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#EFD58A',
    letterSpacing: -0.5,
    lineHeight: 1,
  },
  pricePerSpecs: { textAlign: 'right' },
  pricePerSpecText: { color: '#cfc8b8', fontSize: 10, marginBottom: 2 },
  // ---------- Section card ----------
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginHorizontal: 24,
    // marginTop ensures sections that wrap onto a new page (Property
    // Details, COMPS tables, etc.) don't butt up against the fixed
    // header strip. On page 1 it adds a small consistent rhythm too.
    marginTop: 14,
    marginBottom: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EFE4C8',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#7B5A1F',
    marginBottom: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  // ---------- 4-up specs row (beds/baths/sqft/year) ----------
  specsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  specCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRightWidth: 1,
    borderRightColor: '#EFE4C8',
  },
  specCellLast: { borderRightWidth: 0 },
  specValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#161616',
    marginBottom: 2,
  },
  specLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#7C786E',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  // ---------- Investor metrics grid ----------
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  metricCell: {
    width: '50%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F4ECD5',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#7C786E',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#161616',
  },
  metricValueGold: { color: '#7B5A1F' },
  // ---------- Profit highlight box ----------
  profitBox: {
    marginTop: 12,
    backgroundColor: '#0A3E1C',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profitLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#EFD58A',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  profitFormula: {
    fontSize: 8,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  profitValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  // ---------- Two-column key/value (details) ----------
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  detailItem: {
    width: '50%',
    flexDirection: 'row',
    paddingVertical: 5,
    paddingRight: 8,
  },
  detailLabel: {
    fontWeight: 'bold',
    fontSize: 10,
    color: '#7C786E',
    width: 78,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailValue: { fontSize: 10, color: '#161616', flex: 1 },
  // ---------- Description ----------
  descriptionText: {
    fontSize: 10,
    color: '#3A3A3A',
    lineHeight: 1.55,
  },
  // ---------- Photo gallery ----------
  galleryPageHeader: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 10,
  },
  galleryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#161616',
    letterSpacing: -0.2,
  },
  gallerySub: {
    fontSize: 9,
    color: '#7B5A1F',
    fontWeight: 'bold',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
  },
  galleryCell: {
    width: '50%',
    padding: 6,
  },
  galleryImage: {
    width: '100%',
    height: 175,
    objectFit: 'cover',
    borderRadius: 6,
  },
  // ---------- Comps / Rent table ----------
  compsHeader: {
    flexDirection: 'row',
    backgroundColor: '#FBF6E6',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#EFE4C8',
    marginBottom: 4,
  },
  compsRow: {
    flexDirection: 'row',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F4ECD5',
  },
  compsRowAlt: { backgroundColor: '#FBF9F1' },
  compsCellAddress: { flex: 2.4, fontSize: 9, color: '#161616', fontWeight: 'bold', paddingRight: 6 },
  compsCellCity: { flex: 1.2, fontSize: 9, color: '#3A3A3A', paddingRight: 6 },
  compsCellPrice: { flex: 1.2, fontSize: 9, color: '#7B5A1F', fontWeight: 'bold', paddingRight: 6 },
  compsCellSpec: { flex: 0.6, fontSize: 9, color: '#3A3A3A', textAlign: 'center' },
  compsHeaderText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#7B5A1F',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  compsEmpty: {
    paddingVertical: 16,
    textAlign: 'center',
    fontSize: 10,
    color: '#7C786E',
    fontStyle: 'italic',
  },
  // ---------- Footer ----------
  footerBar: {
    backgroundColor: '#0F1011',
    height: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  footerText: { color: '#EFD58A', fontSize: 8, fontWeight: 500 },
  footerPage: { color: '#a8a39a', fontSize: 8 },
});

const formatNumber = (val) => {
  const num = Number(val);
  return !isNaN(num) && isFinite(num) ? num.toLocaleString() : val;
};
const fmt$ = (n) => {
  const num = Number(n);
  return num > 0 ? `$${Math.round(num).toLocaleString()}` : '—';
};
const fmtPct = (n) => (Number(n) > 0 ? `${Number(n).toFixed(1)}%` : '—');

// Reusable header/footer so all pages share the same brand chrome.
const PdfHeader = ({ subtitle }) => (
  <View style={pdfStyles.header} fixed>
    <Text style={pdfStyles.brandWordmark}>
      Deals<Text style={pdfStyles.brandGold}>OffMarket</Text>
    </Text>
    <Text style={pdfStyles.eyebrow}>{subtitle || 'Investor Marketplace'}</Text>
  </View>
);

const PdfFooter = () => (
  <View style={pdfStyles.footerBar} fixed>
    <Text style={pdfStyles.footerText}>
      © {new Date().getFullYear()} DealsOffMarket · dealsoffmarket.com
    </Text>
    <Text
      style={pdfStyles.footerPage}
      render={({ pageNumber, totalPages }) =>
        `Page ${pageNumber} / ${totalPages}`
      }
    />
  </View>
);

// Small reusable comps table for the PDF. Pass title + columns + rows.
// columns is array of { label, key, accessor, flex, color } where accessor
// receives the row object and returns the cell text. Falls back to "—".
const PdfCompsTable = ({ title, rows, priceLabel, priceKey, dateKey }) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return (
      <View style={pdfStyles.sectionCard} wrap={false}>
        <Text style={pdfStyles.sectionTitle}>{title}</Text>
        <Text style={pdfStyles.compsEmpty}>No data available for this property.</Text>
      </View>
    );
  }
  return (
    <View style={pdfStyles.sectionCard} wrap={false}>
      <Text style={pdfStyles.sectionTitle}>{title}</Text>
      <View style={pdfStyles.compsHeader}>
        <Text style={[pdfStyles.compsCellAddress, pdfStyles.compsHeaderText]}>Address</Text>
        <Text style={[pdfStyles.compsCellCity, pdfStyles.compsHeaderText]}>City</Text>
        <Text style={[pdfStyles.compsCellPrice, pdfStyles.compsHeaderText]}>{priceLabel}</Text>
        {dateKey && <Text style={[pdfStyles.compsCellCity, pdfStyles.compsHeaderText]}>Sold</Text>}
        <Text style={[pdfStyles.compsCellSpec, pdfStyles.compsHeaderText]}>Bd</Text>
        <Text style={[pdfStyles.compsCellSpec, pdfStyles.compsHeaderText]}>Ba</Text>
        <Text style={[pdfStyles.compsCellSpec, pdfStyles.compsHeaderText]}>SqFt</Text>
      </View>
      {rows.slice(0, 12).map((row, i) => {
        const priceVal = row[priceKey];
        const priceTxt = priceVal ? `$${Number(priceVal).toLocaleString()}` : '—';
        return (
          <View
            key={i}
            style={[pdfStyles.compsRow, i % 2 === 1 ? pdfStyles.compsRowAlt : null]}
            wrap={false}
          >
            <Text style={pdfStyles.compsCellAddress}>{row.address || '—'}</Text>
            <Text style={pdfStyles.compsCellCity}>{row.city || '—'}</Text>
            <Text style={pdfStyles.compsCellPrice}>{priceTxt}</Text>
            {dateKey && (
              <Text style={pdfStyles.compsCellCity}>
                {row[dateKey] ? new Date(row[dateKey]).toLocaleDateString('en-US', { timeZone: 'UTC' }) : '—'}
              </Text>
            )}
            <Text style={pdfStyles.compsCellSpec}>{row.bedrooms || '—'}</Text>
            <Text style={pdfStyles.compsCellSpec}>{row.bathrooms || '—'}</Text>
            <Text style={pdfStyles.compsCellSpec}>{row.area || '—'}</Text>
          </View>
        );
      })}
    </View>
  );
};

const PropertyPDFDocument = ({ property, comps = [], rentComps = [] }) => {
  const images = Array.isArray(property?.images)
    ? property.images.filter(Boolean)
    : [];
  const heroIdx = Math.min(
    Math.max(0, Number(property?.mainPhotoIndex) || 0),
    Math.max(0, images.length - 1)
  );
  const heroImage = images[heroIdx];
  // Everything except the hero, in original order, for the gallery pages.
  const galleryImages = images.filter((_, i) => i !== heroIdx);

  // -------- Investor numbers (mirrors PropertyDetailPage / DealSummary
  //          / PropertySummaryCard) so the PDF can't disagree with the
  //          values the user sees on screen. --------
  const priceN = Number(property?.price) || 0;
  const arvN = Number(property?.arv) || 0;
  const rentN = Number(property?.rent) || 0;
  const rehabN = Number(property?.rehab) || 0;
  const estProfit = arvN > 0 && priceN > 0 ? arvN - priceN - rehabN : 0;
  const annualRent = rentN * 12;
  const grossYield =
    priceN > 0 && annualRent > 0 ? (annualRent / priceN) * 100 : 0;
  const grossIncomeN = Number(property?.grossIncome) || 0;
  const opexN = Number(property?.operatingExpenses) || 0;
  const annualCashflow =
    grossIncomeN > 0 && opexN > 0
      ? grossIncomeN - opexN
      : annualRent > 0 && opexN > 0
      ? annualRent - opexN
      : 0;

  // -------- Address line --------
  const addr = property?.location?.address || {};
  const addressFull = formatAddress(addr);

  // -------- Quick specs --------
  const beds = property?.bedrooms ?? null;
  const baths = property?.bathrooms ?? null;
  const area = property?.area || null;
  const year = property?.year || null;

  // -------- Property type name (populated from backend) --------
  const propertyTypeName =
    property?.propertyType?.name ||
    (typeof property?.propertyType === 'string' ? property.propertyType : null);

  // Chunk gallery images into groups of 4 (2x2 grid) per page so we
  // don't overflow a single page when many photos exist.
  const galleryPages = [];
  for (let i = 0; i < galleryImages.length; i += 4) {
    galleryPages.push(galleryImages.slice(i, i + 4));
  }

  return (
    <Document
      title={property?.title || 'Property Details'}
      author="DealsOffMarket"
    >
      {/* ====================== PAGE 1 — Overview ====================== */}
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader subtitle="Property Details" />

        {heroImage ? (
          <View style={pdfStyles.heroBanner}>
            <Image src={heroImage} style={pdfStyles.heroImage} />
            <View style={pdfStyles.heroOverlay}>
              <Text style={pdfStyles.heroTitle}>
                {property?.title || 'Off-Market Deal'}
              </Text>
              {addressFull ? (
                <Text style={pdfStyles.heroAddress}>● {addressFull}</Text>
              ) : null}
            </View>
            {property?.status ? (
              <View style={pdfStyles.heroPill}>
                <Text style={pdfStyles.heroPillText}>{property.status}</Text>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={pdfStyles.titleBlock}>
            <Text style={pdfStyles.titleH1}>
              {property?.title || 'Off-Market Deal'}
            </Text>
            {addressFull ? (
              <Text style={pdfStyles.titleAddress}>● {addressFull}</Text>
            ) : null}
          </View>
        )}

        {/* Price strip */}
        <View style={pdfStyles.priceStrip}>
          <View>
            <Text style={pdfStyles.priceLabel}>Asking Price</Text>
            <Text style={pdfStyles.priceValue}>{fmt$(priceN)}</Text>
          </View>
          <View style={pdfStyles.pricePerSpecs}>
            {beds != null ? (
              <Text style={pdfStyles.pricePerSpecText}>
                {beds} bd · {baths != null ? `${baths} ba` : ''}
                {area ? ` · ${formatNumber(area)} sqft` : ''}
              </Text>
            ) : null}
            {propertyTypeName ? (
              <Text style={pdfStyles.pricePerSpecText}>{propertyTypeName}</Text>
            ) : null}
            {year ? (
              <Text style={pdfStyles.pricePerSpecText}>Built {year}</Text>
            ) : null}
          </View>
        </View>

        {/* Quick specs */}
        <View style={pdfStyles.sectionCard}>
          <Text style={pdfStyles.sectionTitle}>Property Highlights</Text>
          <View style={pdfStyles.specsRow}>
            <View style={pdfStyles.specCell}>
              <Text style={pdfStyles.specValue}>{beds != null ? beds : '—'}</Text>
              <Text style={pdfStyles.specLabel}>Bedrooms</Text>
            </View>
            <View style={pdfStyles.specCell}>
              <Text style={pdfStyles.specValue}>
                {baths != null ? baths : '—'}
              </Text>
              <Text style={pdfStyles.specLabel}>Bathrooms</Text>
            </View>
            <View style={pdfStyles.specCell}>
              <Text style={pdfStyles.specValue}>
                {area ? formatNumber(area) : '—'}
              </Text>
              <Text style={pdfStyles.specLabel}>Sq Ft</Text>
            </View>
            <View style={[pdfStyles.specCell, pdfStyles.specCellLast]}>
              <Text style={pdfStyles.specValue}>{year || '—'}</Text>
              <Text style={pdfStyles.specLabel}>Year Built</Text>
            </View>
          </View>
        </View>

        {/* Investor metrics */}
        <View style={pdfStyles.sectionCard}>
          <Text style={pdfStyles.sectionTitle}>Investor Metrics</Text>
          <View style={pdfStyles.metricsGrid}>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>ARV</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmt$(arvN)}
              </Text>
            </View>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>Rent / mo</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmt$(rentN)}
              </Text>
            </View>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>Rehab Estimate</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmt$(rehabN)}
              </Text>
            </View>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>Annual Rent</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmt$(annualRent)}
              </Text>
            </View>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>Gross Yield</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmtPct(grossYield)}
              </Text>
            </View>
            <View style={pdfStyles.metricCell}>
              <Text style={pdfStyles.metricLabel}>Annual Cashflow</Text>
              <Text style={[pdfStyles.metricValue, pdfStyles.metricValueGold]}>
                {fmt$(annualCashflow)}
              </Text>
            </View>
          </View>

          {/* Profit callout — only when computable */}
          {estProfit > 0 ? (
            <View style={pdfStyles.profitBox}>
              <View>
                <Text style={pdfStyles.profitLabel}>Estimated Profit</Text>
                <Text style={pdfStyles.profitFormula}>
                  ARV − Asking Price − Rehab
                </Text>
              </View>
              <Text style={pdfStyles.profitValue}>{fmt$(estProfit)}</Text>
            </View>
          ) : null}
        </View>

        {/* Additional details (condition / status / type / year etc).
            wrap={false} prevents the section from splitting across pages
            mid-content. If it doesn't fit on the remaining page space,
            react-pdf moves the entire block to the next page. */}
        <View style={pdfStyles.sectionCard} wrap={false}>
          <Text style={pdfStyles.sectionTitle}>Property Details</Text>
          <View style={pdfStyles.detailGrid}>
            <View style={pdfStyles.detailItem}>
              <Text style={pdfStyles.detailLabel}>Type</Text>
              <Text style={pdfStyles.detailValue}>{propertyTypeName || '—'}</Text>
            </View>
            <View style={pdfStyles.detailItem}>
              <Text style={pdfStyles.detailLabel}>Status</Text>
              <Text style={pdfStyles.detailValue}>{property?.status || '—'}</Text>
            </View>
            <View style={pdfStyles.detailItem}>
              <Text style={pdfStyles.detailLabel}>Condition</Text>
              <Text style={pdfStyles.detailValue}>
                {property?.condition || '—'}
              </Text>
            </View>
            <View style={pdfStyles.detailItem}>
              <Text style={pdfStyles.detailLabel}>Year Built</Text>
              <Text style={pdfStyles.detailValue}>{year || '—'}</Text>
            </View>
            {Array.isArray(property?.parkingType) && property.parkingType.length > 0 ? (
              <View style={pdfStyles.detailItem}>
                <Text style={pdfStyles.detailLabel}>Parking</Text>
                <Text style={pdfStyles.detailValue}>
                  {property.parkingType.join(', ')}
                </Text>
              </View>
            ) : null}
            {Array.isArray(property?.roofType) && property.roofType.length > 0 ? (
              <View style={pdfStyles.detailItem}>
                <Text style={pdfStyles.detailLabel}>Roof</Text>
                <Text style={pdfStyles.detailValue}>
                  {property.roofType.join(', ')}
                </Text>
              </View>
            ) : null}
            {Array.isArray(property?.view) && property.view.length > 0 ? (
              <View style={pdfStyles.detailItem}>
                <Text style={pdfStyles.detailLabel}>View</Text>
                <Text style={pdfStyles.detailValue}>
                  {property.view.join(', ')}
                </Text>
              </View>
            ) : null}
            {Array.isArray(property?.houseCondition) &&
            property.houseCondition.length > 0 ? (
              <View style={pdfStyles.detailItem}>
                <Text style={pdfStyles.detailLabel}>Features</Text>
                <Text style={pdfStyles.detailValue}>
                  {property.houseCondition.join(', ')}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Description */}
        {property?.description ? (
          <View style={pdfStyles.sectionCard} wrap={false}>
            <Text style={pdfStyles.sectionTitle}>About This Property</Text>
            <Text style={pdfStyles.descriptionText}>{property.description}</Text>
          </View>
        ) : null}

        <PdfFooter />
      </Page>

      {/* ====================== COMPS PAGE — Comparable Sales + Rent ====================== */}
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader subtitle="Market Comparables" />
        <View style={pdfStyles.titleBlock}>
          <Text style={pdfStyles.titleH1}>Market Comparables</Text>
          <Text style={pdfStyles.titleAddress}>
            Sold properties and listed rents of similar properties nearby
          </Text>
        </View>
        <PdfCompsTable
          title="Sold Properties (COMPS)"
          rows={comps}
          priceLabel="Sold Price"
          dateKey="soldDate"
          priceKey="lastSalePrice"
        />
        <PdfCompsTable
          title="Regular Rent Comparables"
          rows={rentComps}
          priceLabel="Rent / mo"
          priceKey="rent"
        />
        <PdfFooter />
      </Page>

      {/* ====================== PAGE 2+ — Photo Gallery ====================== */}
      {galleryPages.map((chunk, pageIdx) => (
        <Page key={`gal-${pageIdx}`} size="A4" style={pdfStyles.page}>
          <PdfHeader subtitle="Photo Gallery" />
          <View style={pdfStyles.galleryPageHeader}>
            <Text style={pdfStyles.galleryTitle}>
              {property?.title || 'Property'} — Photos
            </Text>
            <Text style={pdfStyles.gallerySub}>
              {galleryImages.length}{' '}
              {galleryImages.length === 1 ? 'additional photo' : 'additional photos'}
              {addressFull ? ` · ${addr.city || ''}${addr.state ? ', ' + addr.state : ''}` : ''}
            </Text>
          </View>
          <View style={pdfStyles.galleryGrid}>
            {chunk.map((src, i) => (
              <View key={i} style={pdfStyles.galleryCell}>
                <Image src={src} style={pdfStyles.galleryImage} />
              </View>
            ))}
          </View>
          <PdfFooter />
        </Page>
      ))}
    </Document>
  );
};

// ------------------------- Helpers -------------------------
// Labeled action button — sits below the gallery in a row, like the
// competitor reference (Save / Share / Map / PDF). Active variant is
// used by the Save button when the property is on the user's watchlist.
// Live FOMO activity strip — shown above the deal summary
const formatListedAgo = (createdAt) => {
  if (!createdAt) return null;
  const diffMs = Date.now() - new Date(createdAt).getTime();
  if (!isFinite(diffMs) || diffMs < 0) return null;
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 60) return `Listed ${minutes || 1} minute${(minutes || 1) === 1 ? '' : 's'} ago`;
  if (hours < 24) return `Listed ${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 7) return `Listed ${days} day${days === 1 ? '' : 's'} ago`;
  if (days < 30) return `Listed ${Math.floor(days / 7)} week${Math.floor(days / 7) === 1 ? '' : 's'} ago`;
  return `Listed ${Math.floor(days / 30)} month${Math.floor(days / 30) === 1 ? '' : 's'} ago`;
};

const formatPriceDropAgo = (priceDroppedAt) => {
  if (!priceDroppedAt) return null;
  const diffMs = Date.now() - new Date(priceDroppedAt).getTime();
  if (!isFinite(diffMs) || diffMs < 0) return null;
  const hours = diffMs / (1000 * 60 * 60);
  const days = Math.floor(hours / 24);
  if (hours < 24) return 'Price dropped today';
  if (days === 1) return 'Price dropped yesterday';
  if (days < 7) return `Price dropped ${days} days ago`;
  if (days < 30) return `Price dropped ${Math.floor(days / 7)}w ago`;
  return null;
};

const FOMOStrip = ({
  createdAt,
  viewCount,
  viewersNow,
  priceDroppedAt,
  city,
}) => {
  const listedAgo = formatListedAgo(createdAt);
  const priceDropText = formatPriceDropAgo(priceDroppedAt);
  const isHotInCity = viewCount >= 200 && city;

  // Build the visible stats. Order matters: urgency signals first
  // (live viewers, price drop, hot), then volume signals (views, saves),
  // then context (days on market).
  const stats = [];
  if (viewersNow > 0) {
    stats.push({
      icon: Users,
      tone: 'live',
      pulse: true,
      label: 'Viewing now',
      value: `${viewersNow} ${viewersNow === 1 ? 'investor' : 'investors'}`,
    });
  }
  if (priceDropText) {
    stats.push({
      icon: TrendingDown,
      tone: 'price',
      label: 'Price update',
      value: priceDropText,
    });
  }
  if (isHotInCity) {
    stats.push({
      icon: Flame,
      tone: 'fire',
      label: 'Trending',
      value: `Hot in ${city}`,
    });
  }
  if (viewCount > 0) {
    stats.push({
      icon: Eye,
      tone: 'default',
      label: 'Total views',
      value: viewCount.toLocaleString(),
    });
  }
  if (listedAgo) {
    stats.push({
      icon: Clock,
      tone: 'default',
      label: 'On the market',
      value: listedAgo,
    });
  }

  if (stats.length === 0) return null;

  return (
    <Box sx={{ borderTop: `1px solid ${LINE}`, pt: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#15803D' }} />
        <Typography component="h2" sx={sectionTitleSx}>Live Marketplace Activity</Typography>
        <Typography sx={{ ml: 'auto', fontSize: '0.78rem', color: INK_MUTED }}>Updated today</Typography>
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' } }}>
        {stats.map((st) => {
          const Ico = st.icon;
          return (
            <Box key={st.label} sx={{ ...tileSx, display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ color: GOLD, display: 'flex' }}><Ico size={18} /></Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: INK_HEADING }}>{st.value}</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>{st.label}</Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

const SectionHead = ({ icon: Ico, title, aside }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ color: GOLD, display: 'flex' }}><Ico size={18} /></Box>
      <Typography component="h2" sx={sectionTitleSx}>{title}</Typography>
    </Box>
    {aside && <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED }}>{aside}</Typography>}
  </Box>
);

const FactGrid = ({ items }) => (
  <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(4, minmax(0,1fr))' } }}>
    {items.map((it) => (
      <Box key={it.label} sx={{ ...tileSx, ...(it.tone === 'good' && { bgcolor: '#DCFCE7', color: '#14532D' }), ...(it.tone === 'bad' && { bgcolor: '#FEE2E2', color: '#991B1B' }) }}>
        <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: it.tone ? 'inherit' : INK_MUTED }}>
          {it.label}
        </Typography>
        <Typography sx={{ fontWeight: 500, fontSize: { xs: '1.05rem', sm: '1.15rem' }, mt: 0.5, color: it.tone ? 'inherit' : INK_HEADING, overflowWrap: 'anywhere' }}>
          {it.value}
        </Typography>
      </Box>
    ))}
  </Box>
);

// First tab: highlights, investor numbers, description and marketplace activity.
const PropertyOverview = ({ property, viewCount }) => {
  const price = Number(property.price) || 0;
  const arv = Number(property.arv) || 0;
  const rent = Number(property.rent) || 0;
  const rehab = Number(property.rehab) || 0;
  const gross = Number(property.grossIncome) || 0;
  const opex = Number(property.operatingExpenses) || 0;
  // Same profit rule as the price card: occupied = income minus expenses, else ARV minus price minus rehab.
  const occupied = property.status === 'Tenant Occupied';
  const computable = occupied ? gross > 0 : arv > 0 && price > 0;
  const profit = computable ? (occupied ? gross - opex : arv - price - rehab) : 0;
  const money = (n) => (n > 0 ? `$${Math.round(n).toLocaleString()}` : '—');
  const extras = [['Roof Type', property.roofType], ['View', property.view], ['Year Built', property.year]]
    .filter(([, v]) => !!v)
    .map(([label, value]) => ({ label, value }));
  const paragraphs = String(property.description || '').split(/\n+/).map((t) => t.trim()).filter(Boolean);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <SectionHead icon={Home} title="Property Highlights" aside={property.propertyType?.name} />
        <FactGrid
          items={[
            { label: 'Bedrooms', value: property.bedrooms ?? '—' },
            { label: 'Bathrooms', value: property.bathrooms ?? '—' },
            { label: 'Area', value: property.area ? `${Number(property.area).toLocaleString()} m²` : '—' },
            { label: 'Status', value: property.status || '—' },
          ]}
        />
      </Box>
      <Box>
        <SectionHead icon={BarChart3} title="Additional Details" />
        <FactGrid
          items={[
            { label: 'ARV', value: money(arv) },
            { label: 'Est. Rent / Mo', value: money(rent) },
            { label: 'Rehab Estimate', value: money(rehab) },
            {
              label: profit < 0 ? 'Est. Loss' : 'Est. Profit',
              value: computable ? `${profit < 0 ? '-' : ''}$${Math.round(Math.abs(profit)).toLocaleString()}` : '—',
              tone: computable ? (profit < 0 ? 'bad' : 'good') : undefined,
            },
          ]}
        />
      </Box>
      {(paragraphs.length > 0 || extras.length > 0) && (
        <Box sx={{ ...tileSx, p: { xs: 2, md: 3 } }}>
          <Box sx={{ borderBottom: `1px solid ${LINE}`, mb: 1.5 }}>
            <SectionHead icon={Info} title="About This Property" />
          </Box>
          {paragraphs.map((t, i) => (
            <Typography key={i} sx={{ fontSize: '0.92rem', lineHeight: 1.75, color: INK_BODY, mt: i ? 1.25 : 0, overflowWrap: 'anywhere' }}>{t}</Typography>
          ))}
          {extras.length > 0 && (
            <Box component="ul" sx={{ m: 0, mt: paragraphs.length ? 1.25 : 0, pl: 2.5, '& li::marker': { color: GOLD } }}>
              {extras.map((it) => (
                <Typography component="li" key={it.label} sx={{ fontSize: '0.92rem', lineHeight: 1.75, color: INK_BODY, overflowWrap: 'anywhere' }}>
                  {it.label}: {it.value}
                </Typography>
              ))}
            </Box>
          )}
        </Box>
      )}
      <FOMOStrip
        createdAt={property.createdAt}
        viewCount={viewCount}
        viewersNow={property.viewersNow}
        priceDroppedAt={property.priceDroppedAt}
        city={property.location?.address?.city}
      />
    </Box>
  );
};

const ListedByCard = ({ owner, onMessage, onViewListings }) => {
  const name = owner.name || 'Owner';
  const stats = owner.stats || {};
  const date = owner.createdAt ? new Date(owner.createdAt) : null;
  const since = date && !isNaN(date) ? date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null;
  const initials = name.trim().split(/\s+/).filter(Boolean).map((w) => w[0]).filter((_, i, all) => i === 0 || i === all.length - 1).join('').toUpperCase();
  const [showProfile, setShowProfile] = useState(false);
  return (
    <Box sx={{ ...panelSx, p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: INK_MUTED }}>Listed By</Typography>
        <Box sx={{ px: 1, py: 0.25, borderRadius: '999px', bgcolor: '#DCFCE7', color: '#15803D', fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase' }}>Active</Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <Avatar src={owner.imgUrl || owner.avatar} alt={name} sx={{ width: 52, height: 52, bgcolor: '#1B1408', color: '#D9B65E', border: '1.5px solid #B88932', fontWeight: 600, fontSize: '1.05rem' }}>
          {initials}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ ...sectionTitleSx, overflowWrap: 'anywhere' }}>{name}</Typography>
          </Box>
          <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>Active Investor{since ? ` · Member since ${since}` : ''}</Typography>
          <Button onClick={() => setShowProfile(true)} sx={{ ...goldBtnSx, mt: 1, height: 30, minHeight: 0, px: 1.75, py: 0, fontSize: '0.76rem' }}>View Profile</Button>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 2, textAlign: 'center' }}>
        {[['Active', stats.activeListings], ['Total Deals', stats.totalListings]].map(([label, n]) => (
          <Box key={label} sx={{ ...tileSx, border: 'none', py: 1.5 }}>
            <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.15rem', color: INK_HEADING }}>{n || 0}</Typography>
            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: INK_MUTED }}>{label}</Typography>
          </Box>
        ))}
      </Box>
      <ReplyTimeNote hours={stats.replyWithinHours} sx={{ mb: 2 }} />
      <Stack spacing={1}>
        {onMessage && (
          <Button fullWidth onClick={onMessage} startIcon={<Mail size={16} />} sx={goldBtnSx}>Send a Message</Button>
        )}
        <Button fullWidth onClick={onViewListings} sx={actionBtnSx}>View All Listings →</Button>
      </Stack>
      <SellerProfileDialog open={showProfile} onClose={() => setShowProfile(false)} owner={owner} initials={initials} since={since} onMessage={onMessage} onViewListings={onViewListings} />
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
          : '#DCFCE7',
        color: isSold ? '#fff' : '#15803D',
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        boxShadow: !isSold ? 'none' :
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
  const { isAuthenticated, user } = useApp();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['property-detail', propertyId],
    queryFn: () => ApiService.getPropertyById(propertyId),
    enabled: !!propertyId,
  });
  // Visitors get the listing without house number or exact location.
  const property = useMemo(
    () => (isAuthenticated ? data?.data : maskPropertyForGuest(data?.data)),
    [data?.data, isAuthenticated],
  );
  const viewCount = property?.viewCount || 0;

  // Document title
  useEffect(() => {
    if (property?.title) document.title = `${property.title} — OffMarket`;
  }, [property?.title]);

  // Track viewed properties locally for Buyer Profile
  useEffect(() => {
    if (property) {
      const raw = localStorage.getItem('om_viewed_properties');
      let list = [];
      try {
        list = JSON.parse(raw) || [];
      } catch (_) {}
      list = list.filter(p => p.id !== property._id);
      list.unshift({
        id: property._id,
        location: property.address,
        city: property.city,
        state: property.state,
        rooms: property.rooms,
        bathrooms: property.bathrooms,
        area: property.area,
        price: property.price,
        image: property.images?.[0] || property.image || '',
        propertyStatus: property.status || property.propertyStatus,
        createdAt: property.createdAt,
        viewCount: property.viewCount,
        savedCount: property.savedCount,
        priceDroppedAt: property.priceDroppedAt,
        viewedAt: new Date().toISOString()
      });
      localStorage.setItem('om_viewed_properties', JSON.stringify(list.slice(0, 12)));
    }
  }, [property]);

  // Page bg
  useEffect(() => {
    const main = document.querySelector('main');
    const prev = main?.style.backgroundColor;
    if (main) main.style.backgroundColor = PAGE_BG;
    return () => {
      if (main) main.style.backgroundColor = prev || '';
    };
  }, []);

  // Exposure tracking — record ONE property_view per visit, carrying how long
  // the buyer stayed + where they came from. Fires once (on tab-hide or when
  // leaving the page) so views aren't double-counted.
  useEffect(() => {
    if (!propertyId) return;
    const start = Date.now();
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      track(propertyId, 'property_view', { durationSec: Math.round((Date.now() - start) / 1000) });
    };
    const onHide = () => { if (document.visibilityState === 'hidden') fire(); };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      fire();
    };
  }, [propertyId]);

  // Dialogs
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [mapDialogOpen, setMapDialogOpen] = useState(false);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);

  // Buyer clicked the Offer button — tracked for the Exposure Report.
  useEffect(() => {
    if (offerDialogOpen && propertyId) track(propertyId, 'offer_button_click');
  }, [offerDialogOpen, propertyId]);

  // Save / watchlist toggle — fetch user's watchlist to determine the
  // initial saved state, then mutate on click. Mirrors the PropertyCard
  // save flow so the property page has the same behavior the cards do.
  const { data: watchlistData, refetch: refetchWatchlist } = useQuery({
    queryKey: ['my-watchlist'],
    queryFn: () => ApiService.getMyWatchlist(),
    enabled: isAuthenticated,
    retry: false,
  });
  const watchlistIds = (watchlistData?.data || []).map(
    (item) => item.property?._id || item.property,
  );
  const isSaved = !!propertyId && watchlistIds.includes(propertyId);

  const watchlistMutation = useMutation({
    mutationFn: (id) => ApiService.updateWatchlist(id),
    onSuccess: () => {
      toast.success(isSaved ? 'Removed from watchlist' : 'Added to watchlist');
      refetchWatchlist();
    },
    onError: (err) => toast.error(err?.message || 'Failed to update watchlist'),
  });

  // Owners cannot save their own listing (the API rejects it), so hide the button.
  const isOwnListing = !!(user?._id && property?.user?._id && String(user._id) === String(property.user._id));

  const handleToggleSave = () => {
    if (!isAuthenticated) {
      toast.error('Sign in to save properties');
      navigate('/login');
      return;
    }
    watchlistMutation.mutate(propertyId);
  };

  // Similar / nearby deals — competitor pattern. Loaded after the main
  // property data so it never blocks the page render.
  const { data: similarData } = useQuery({
    queryKey: ['similar-properties', propertyId],
    queryFn: () => ApiService.getSimilarProperties(propertyId),
    enabled: !!propertyId,
    staleTime: 5 * 60 * 1000,
  });
  const similarProperties = similarData?.data || [];

  const similarLikedIds = (watchlistData?.data || []).map(
    (item) => item.property?._id || item.property,
  );
  const similarScrollRef = useRef(null);
  const similarScrollBy = (dir) => {
    similarScrollRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const handleSimilarLike = async (id) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await ApiService.updateWatchlist(id);
      refetchWatchlist();
    } catch {
      toast.error('Failed to update watchlist');
    }
  };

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

  // Request a Showing — sends a templated message to the seller (lands in
  // their inbox) and records a showing_request event for the Exposure Report.
  const showingMutation = useMutation({
    mutationFn: async () => {
      const res = await ApiService.getChatId(property.user._id, property._id);
      const chatId = res.data;
      if (chatId) {
        await ApiService.sendMessage(chatId, "Hi — I'd like to request a showing for this property. When would it be available to view?", Date.now().toString());
      }
      return chatId;
    },
    onSuccess: (chatId) => {
      track(property._id, 'showing_request');
      toast.success('Showing request sent to the seller');
      if (chatId) navigate(`/user/inbox?chatId=${chatId}`);
    },
    onError: () => toast.error('Could not send your showing request. Please try again.'),
  });

  const handleRequestShowing = () => {
    if (!isAuthenticated) {
      toast.error('Sign in to request a showing');
      navigate('/login');
      return;
    }
    if (!property?.user?._id) {
      toast.error('Seller information not available');
      return;
    }
    showingMutation.mutate();
  };

  const handleDownloadPDF = async () => {
    setPdfDialogOpen(false);
    // Pull comps + rent comps before generating the PDF so the
    // "Market Comparables" page actually has rows. Both endpoints are
    // Redis-cached on the backend (1 week TTL) and react-query also
    // caches them client-side, so this is cheap on re-download.
    let comps = [];
    let rentComps = [];
    try {
      const [compsRes, rentRes] = await Promise.allSettled([
        ApiService.getComparableSales(property._id),
        ApiService.getRegularReport(property._id),
      ]);
      if (compsRes.status === 'fulfilled') comps = compsRes.value?.data || [];
      if (rentRes.status === 'fulfilled') rentComps = rentRes.value?.data || [];
    } catch (_) {
      // Non-fatal — PDF still renders with empty comps tables.
    }
    const blob = await pdf(
      <PropertyPDFDocument
        property={property}
        comps={comps}
        rentComps={rentComps}
      />
    ).toBlob();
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
          minHeight: '100vh',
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
  // Guests see the street without the house number, and a city-level map instead of the exact pin.
  const cityState = [address?.city, address?.state].filter(Boolean).join(', ');
  const hasCoords = Array.isArray(property.location?.coordinates) && property.location.coordinates.length === 2;
  const shownAddress = isAuthenticated ? formatAddress(address) : guestAddress(address) || 'Off-market property';
  const mapSrc = isAuthenticated
    ? hasCoords && `https://maps.google.com/maps?q=${property.location.coordinates[1]},${property.location.coordinates[0]}&z=15&output=embed`
    : cityState && `https://maps.google.com/maps?q=${encodeURIComponent(cityState)}&z=11&output=embed`;
  return (
    <>
      <Navbar />
      <Box
        sx={{
          bgcolor: PAGE_BG,
          minHeight: '100vh',
          pb: { xs: 12, md: 6 }, // extra bottom space for mobile fixed bar
        }}
      >
        <Container
          maxWidth={false}
          sx={{ maxWidth: 1280, px: { xs: 2, md: 4 }, pt: { xs: 3, md: 4 }, display: 'flex', flexDirection: 'column', gap: 3 }}
        >
          {/* HEADER: status, address, and the page actions */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { md: 'flex-end' }, justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 1 }}>
                <StatusChip status={property.propertyStatus} />
                <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, fontWeight: 600 }}>
                  ID #{String(property._id || '').slice(-6).toUpperCase()}
                </Typography>
                {property.condition && (
                  <Typography sx={{ fontSize: '0.78rem', color: INK_MUTED, fontWeight: 600 }}>{property.condition}</Typography>
                )}
              </Box>
              <Typography
                component="h1"
                sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: { xs: '1.75rem', md: '2.25rem' }, lineHeight: 1.15, letterSpacing: '-0.02em', color: INK_HEADING, overflowWrap: 'anywhere' }}
              >
                {address?.streetAddress?.split(',')[0] || (isAuthenticated ? property.title : cityState || 'Off-market property')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                <Box sx={{ color: GOLD, display: 'flex', flexShrink: 0 }}><MapPin size={16} /></Box>
                <Typography sx={{ fontSize: '0.92rem', color: INK_MUTED }}>
                  {!isAuthenticated ? (
                    <>
                      {cityStateZip(address)}{cityStateZip(address) ? ' · ' : ''}
                      <Box component={Link} to="/login" sx={{ color: GOLD_DEEP, fontWeight: 700 }}>Sign in to see the full address</Box>
                    </>
                  ) : address?.city ? cityStateZip(address) : formatAddress(address)}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: { xs: 'grid', sm: 'flex' }, gridTemplateColumns: 'repeat(2, minmax(0,1fr))', flexWrap: 'wrap', gap: 1, flexShrink: 0 }}>
              {isOwnListing && (
                <>
                  <Button onClick={() => navigate(`/user/post-property?edit=${property._id}`)} startIcon={<Pencil size={16} />} sx={goldBtnSx}>
                    Edit Property
                  </Button>
                  <Button onClick={() => navigate(`/user/properties/${property._id}/report`)} startIcon={<BarChart3 size={16} />} sx={actionBtnSx}>
                    View Full Report
                  </Button>
                </>
              )}
              <Button onClick={() => setMapDialogOpen(true)} startIcon={<MapLucide size={16} />} sx={actionBtnSx}>View on Map</Button>
              {!isOwnListing && (
                <Button
                  onClick={handleToggleSave}
                  disabled={watchlistMutation.isPending}
                  startIcon={<Heart size={16} fill={isSaved ? '#DC2626' : 'none'} color={isSaved ? '#DC2626' : '#D4AE55'} />}
                  sx={actionBtnSx}
                >
                  {isSaved ? 'Saved' : 'Save'}
                </Button>
              )}
              <Button onClick={handleCopy} startIcon={<ShareOutlinedIcon sx={{ fontSize: '17px !important' }} />} sx={actionBtnSx}>Share</Button>
              <Button onClick={() => (isAuthenticated ? setPdfDialogOpen(true) : navigate('/login'))} startIcon={<PictureAsPdfOutlinedIcon sx={{ fontSize: '18px !important' }} />} sx={actionBtnSx}>Download PDF</Button>
            </Box>
          </Box>

          {/* PHOTOS */}
          <Box sx={{ ...panelSx, p: { xs: 1, md: 2 } }}>
            <ImageSlider
              images={property.images}
              property={property}
              onSave={isOwnListing ? undefined : handleToggleSave}
              isSaved={isSaved}
              saveLoading={watchlistMutation.isPending}
              onContactSeller={isOwnListing ? undefined : handleSendMessage}
              contactLoading={chatMutation.isPending}
            />
          </Box>

          {/* TWO COLUMNS: details + map on the left, price + seller on the right */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,65fr) minmax(0,35fr)' }, gap: 3, alignItems: 'start' }}>
            <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <ComparableSalesTable
                propertyId={property._id}
                property={property}
                overview={<PropertyOverview property={property} viewCount={viewCount} />}
              />

              {/* LOCATION */}
              {mapSrc && (
                <Box sx={{ ...panelSx, p: { xs: 2, md: 3 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', gap: 1, minWidth: 0 }}>
                      <Box sx={{ color: GOLD, mt: 0.3 }}><MapPin size={18} /></Box>
                      <Box>
                        <Typography component="h2" sx={sectionTitleSx}>Property Location</Typography>
                        <Typography sx={{ fontSize: '0.83rem', color: INK_MUTED }}>{shownAddress}</Typography>
                      </Box>
                    </Box>
                    <Button onClick={() => setMapDialogOpen(true)} startIcon={<OpenInFullIcon sx={{ fontSize: '15px !important' }} />} sx={{ ...actionBtnSx, height: 36, flexShrink: 0 }}>Expand</Button>
                  </Box>
                  <Box sx={{ position: 'relative' }}>
                    <Box
                      component="iframe"
                      src={mapSrc}
                      title="Property location map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      sx={{ width: '100%', height: { xs: 300, md: 420 }, border: `1px solid ${LINE}`, borderRadius: '10px', display: 'block' }}
                    />
                    <Box sx={{ position: 'absolute', left: 10, top: 10, maxWidth: 'calc(100% - 80px)', display: 'flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 0.9, bgcolor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', pointerEvents: 'none' }}>
                      <Box sx={{ color: GOLD, display: 'flex' }}><MapPin size={14} /></Box>
                      <Typography noWrap sx={{ fontSize: '0.78rem', fontWeight: 600, color: INK_HEADING }}>{shownAddress}</Typography>
                    </Box>
                  </Box>
                </Box>
              )}
            </Box>

            <Box sx={{ minWidth: 0, alignSelf: 'stretch' }}>
              {/* Sticks only when the window is tall enough to show both cards */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, '@media (min-width: 900px) and (min-height: 1000px)': { position: 'sticky', top: 96 } }}>
                <PropertySummaryCard
                  property={property}
                  onMakeOffer={isOwnListing ? undefined : () => setOfferDialogOpen(true)}
                  onSendMessage={isOwnListing ? undefined : handleSendMessage}
                  onRequestShowing={isOwnListing ? undefined : handleRequestShowing}
                  requestingShowing={showingMutation.isPending}
                  viewCount={viewCount}
                />
                {owner && (
                  <ListedByCard
                    owner={owner}
                    onMessage={isOwnListing ? undefined : handleSendMessage}
                    onViewListings={() => navigate(`/user-properties/${owner._id}`)}
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* DEALS NEARBY */}
          {similarProperties.length > 0 && (
            <Box sx={{ borderTop: `1px solid ${LINE}`, pt: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
                <Typography component="h2" sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.6rem', color: INK_HEADING }}>
                  Deals Nearby
                </Typography>
                <Box component={Link} to="/search" sx={{ color: GOLD_DEEP, fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' } }}>
                  Browse all deals →
                </Box>
              </Box>
              <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2, minmax(0,1fr))', lg: 'repeat(4, minmax(0,1fr))' } }}>
                {similarProperties.slice(0, 4).map((p) => (
                  <PropertyCard key={p._id} property={p} liked={similarLikedIds.includes(p._id)} onLike={() => handleSimilarLike(p._id)} />
                ))}
              </Box>
            </Box>
          )}
        </Container>
      </Box>

      {/* Mobile fixed price bar */}
      {!isOwnListing && (
        <MobilePriceBar
          price={property.price}
          onMakeOffer={() => setOfferDialogOpen(true)}
        />
      )}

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
                'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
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
            {mapSrc ? (
              <iframe
                src={mapSrc}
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
                    {shownAddress}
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
