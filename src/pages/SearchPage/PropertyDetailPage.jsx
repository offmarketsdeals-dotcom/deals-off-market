import React, { useEffect, useState, useRef } from 'react';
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
  Share2,
  Bookmark,
  BadgeCheck,
  Briefcase,
  Award,
  Star,
  Zap,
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
import PropertyCard from '../../components/HomePage-Component/PropertyCard';
import PropertyDetailItem from '../../components/DetailPage-Component/PropertyDetailItem';
import ComparableSalesTable from '../../components/DetailPage-Component/ComparableSalesTable.jsx';
import DealSummary from '../../components/DetailPage-Component/DealSummary';
import PropertySummaryCard from '../../components/DetailPage-Component/PropertySummaryCard';
import MobilePriceBar from '../../components/DetailPage-Component/MobilePriceBar';
import OfferDialog from '../../components/DetailPage-Component/OfferDialog';
import { track } from '../../utils/track';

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
const PdfCompsTable = ({ title, rows, priceLabel, priceKey }) => {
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
  const addressParts = [addr.streetAddress, addr.city, addr.state, addr.zipCode].filter(Boolean);
  const addressFull = addressParts.join(', ');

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
            Recent sales and rentals for similar properties nearby
          </Text>
        </View>
        <PdfCompsTable
          title="Comparable Sales (COMPS)"
          rows={comps}
          priceLabel="Sale Price"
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
const GalleryActionButton = ({ icon: Icon, label, onClick, active = false, disabled = false }) => (
  <Box
    component="button"
    onClick={onClick}
    disabled={disabled}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.85,
      px: { xs: 1.5, sm: 2 },
      py: 1,
      bgcolor: 'transparent',
      border: 'none',
      borderRadius: '10px',
      cursor: disabled ? 'default' : 'pointer',
      color: active ? '#DC2626' : INK_HEADING,
      fontFamily: 'inherit',
      fontSize: '0.9rem',
      fontWeight: 600,
      letterSpacing: '0.01em',
      textDecoration: 'underline',
      textDecorationColor: 'rgba(123, 90, 31, 0.4)',
      textUnderlineOffset: '4px',
      transition: 'all 0.2s ease',
      opacity: disabled ? 0.5 : 1,
      '&:hover': disabled
        ? {}
        : {
            color: active ? '#B91C1C' : GOLD_DEEP,
            textDecorationColor: GOLD,
            bgcolor: 'rgba(182, 138, 55, 0.06)',
          },
    }}
  >
    <Icon
      size={18}
      strokeWidth={2}
      fill={active ? '#DC2626' : 'none'}
    />
    {label}
  </Box>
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

// Tone palette for FOMO stat tiles — different signals get different
// accent colors so the eye groups them by meaning (urgency / engagement /
// trust) instead of seeing one flat row.
const STAT_TONES = {
  default: {
    bg: 'rgba(182, 138, 55, 0.1)',
    border: 'rgba(182, 138, 55, 0.25)',
    icon: GOLD_DEEP,
  },
  fire: {
    bg: 'rgba(220, 38, 38, 0.1)',
    border: 'rgba(220, 38, 38, 0.3)',
    icon: '#B91C1C',
  },
  price: {
    bg: 'rgba(217, 119, 6, 0.1)',
    border: 'rgba(217, 119, 6, 0.3)',
    icon: '#92400E',
  },
  live: {
    bg: 'rgba(34, 197, 94, 0.1)',
    border: 'rgba(34, 197, 94, 0.3)',
    icon: '#15803D',
  },
};

const FOMOStat = ({ icon: Icon, label, value, tone = 'default', pulse = false }) => {
  const t = STAT_TONES[tone] || STAT_TONES.default;
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: { xs: 1.5, sm: 1.75 },
        py: 1.5,
        position: 'relative',
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '10px',
          bgcolor: t.bg,
          border: `1px solid ${t.border}`,
          color: t.icon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        <Icon size={17} strokeWidth={2.2} />
        {pulse && (
          <Box
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: '#22C55E',
              boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.6)',
              animation: 'fomoPulse 1.6s infinite',
              '@keyframes fomoPulse': {
                '0%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.5)' },
                '70%': { boxShadow: '0 0 0 8px rgba(34, 197, 94, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0)' },
              },
            }}
          />
        )}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{
            fontSize: { xs: '0.95rem', md: '1rem' },
            fontWeight: 800,
            color: INK_HEADING,
            lineHeight: 1.15,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {value}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.66rem',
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
};

// Activity strip — shows real engagement signals on the property page.
// Built dynamically from real data so different listings light up
// different signals (no two pages identical). Hot/price/live tones add
// urgency without faking numbers.
const FOMOStrip = ({
  createdAt,
  viewCount,
  viewsToday,
  viewersNow,
  watchlistCount,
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
  if (viewsToday > 0) {
    stats.push({
      icon: Eye,
      tone: 'default',
      label: 'Today',
      value: `${viewsToday.toLocaleString()} viewed today`,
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
  if (watchlistCount > 0) {
    stats.push({
      icon: Heart,
      tone: 'default',
      label: 'Saves',
      value: `${watchlistCount.toLocaleString()} ${
        watchlistCount === 1 ? 'buyer saved' : 'buyers saved'
      }`,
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
    <Box
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.22)',
        borderRadius: '14px',
        boxShadow:
          '0 6px 18px -8px rgba(123, 90, 31, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        p: 0,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          bgcolor: 'rgba(182, 138, 55, 0.06)',
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: '#22C55E',
            boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.6)',
            animation: 'fomoPulse 1.6s infinite',
          }}
        />
        <Typography
          sx={{
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: GOLD_DEEP,
          }}
        >
          Live Marketplace Activity
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          '& > div': {
            borderRight: { sm: '1px solid rgba(182, 138, 55, 0.14)' },
            borderBottom: '1px solid rgba(182, 138, 55, 0.14)',
          },
          '& > div:last-child': { borderBottom: 'none' },
        }}
      >
        {stats.map((s, i) => (
          <FOMOStat
            key={i}
            icon={s.icon}
            label={s.label}
            value={s.value}
            tone={s.tone}
            pulse={s.pulse}
          />
        ))}
      </Box>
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
  const { isAuthenticated, user } = useApp();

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
        await ApiService.sendMessage(chatId, "Hi — I'd like to request a showing for this property. When would it be available to view?");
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
            {/* Top row: status + condition (left) and OWNER-ONLY action buttons (right).
                Edit + View Full Report sit here per client direction so they're
                large and immediately visible above the price band. */}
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

              {user?._id && property?.user?._id && String(user._id) === String(property.user._id) && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    onClick={() => navigate(`/user/post-property?edit=${property._id}`)}
                    startIcon={<Pencil size={16} strokeWidth={2.3} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.86rem',
                      letterSpacing: '0.02em',
                      color: '#1B1408',
                      background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                      borderRadius: '10px',
                      border: '1px solid rgba(255, 235, 165, 0.55)',
                      px: 2.25,
                      py: 1,
                      boxShadow:
                        '0 10px 22px -8px rgba(143, 100, 30, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                      '&:hover': {
                        background:
                          'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                        transform: 'translateY(-1px)',
                      },
                    }}
                  >
                    Edit Property
                  </Button>
                  <Button
                    onClick={() => navigate(`/user/properties/${property._id}/report`)}
                    startIcon={<BarChart3 size={16} strokeWidth={2.3} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.86rem',
                      letterSpacing: '0.02em',
                      color: '#7B5A1F',
                      bgcolor: '#fff',
                      borderRadius: '10px',
                      border: '1.5px solid rgba(182, 138, 55, 0.55)',
                      px: 2.25,
                      py: 1,
                      boxShadow: '0 4px 10px -4px rgba(123, 90, 31, 0.18)',
                      '&:hover': {
                        bgcolor: 'rgba(182, 138, 55, 0.08)',
                        borderColor: '#B68A37',
                        transform: 'translateY(-1px)',
                      },
                    }}
                  >
                    View Full Report
                  </Button>
                </Box>
              )}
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

          </Box>

          {/* DEAL SUMMARY */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <DealSummary
              price={property.price}
              arv={property.arv}
              rent={property.rent}
              rehab={property.rehab}
              status={property.status}
              grossIncome={property.grossIncome}
              operatingExpenses={property.operatingExpenses}
            />
          </Box>

          {/* FULL-WIDTH GALLERY — competitor pattern: gallery spans the full
              container width above the 2-column content grid, so the sidebar
              starts BELOW the gallery instead of competing for horizontal
              space next to it. Reads as one premium hero panel. */}
          <Box sx={{ mb: 2 }}>
            <ImageSlider
              images={property.images}
              property={property}
              onSave={handleToggleSave}
              isSaved={isSaved}
              saveLoading={watchlistMutation.isPending}
              onContactSeller={handleSendMessage}
              contactLoading={chatMutation.isPending}
            />
          </Box>

          {/* Gallery action bar — sits directly under the gallery (also
              full width). Save toggles watchlist, Share copies the link,
              Map/PDF open the existing dialogs. */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: { xs: 0.5, sm: 1 },
              mb: { xs: 3, md: 4 },
              pb: 1.5,
              borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
            }}
          >
            {!isOwnListing && (
              <GalleryActionButton
                icon={Heart}
                label={isSaved ? 'Saved' : 'Save'}
                active={isSaved}
                onClick={handleToggleSave}
                disabled={watchlistMutation.isPending}
              />
            )}
            <GalleryActionButton
              icon={Share2}
              label="Share"
              onClick={handleCopy}
            />
            <GalleryActionButton
              icon={MapLucide}
              label="View on Map"
              onClick={() => setMapDialogOpen(true)}
            />
            <GalleryActionButton
              icon={Download}
              label="Download PDF"
              onClick={() => setPdfDialogOpen(true)}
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
            {/* LEFT — content. All sub-section cards share the same
                card chrome (white bg, gold-tinted border, header strip,
                4-col fact grid) so the column reads as one balanced
                stack — competitor reference shows this uniform pattern. */}
            <Box sx={{ minWidth: 0 }}>
              {/* PROPERTY HIGHLIGHTS — primary specs (beds/baths/sqft).
                  Header uses the brand gold-shine strip per client
                  reference (issue2.jpeg) so the 3 main detail cards
                  read as a uniform stack. */}
              <Box
                sx={{
                  mb: 3,
                  bgcolor: '#fff',
                  border: '1px solid rgba(182, 138, 55, 0.35)',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  boxShadow:
                    '0 8px 22px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                }}
              >
                <Box
                  sx={{
                    px: { xs: 2.5, md: 3 },
                    py: 1.4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    background:
                      'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                    borderBottom: '1px solid rgba(182, 138, 55, 0.22)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.08)',
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '7px',
                      bgcolor: 'rgba(27, 20, 8, 0.85)',
                      color: GOLD_HIGHLIGHT,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.18)',
                    }}
                  >
                    <Sparkles size={14} strokeWidth={2.4} />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily:
                        '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                      fontWeight: 800,
                      fontSize: { xs: '0.78rem', md: '0.85rem' },
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: '#1B1408',
                      lineHeight: 1.1,
                    }}
                  >
                    Property Highlights
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'repeat(2, 1fr)',
                      sm: 'repeat(4, 1fr)',
                    },
                    p: { xs: 2, md: 2.5 },
                    gap: { xs: 1.5, md: 2 },
                  }}
                >
                  {[
                    {
                      icon: BedDouble,
                      label: 'Bedrooms',
                      value: property.bedrooms != null ? property.bedrooms : '—',
                    },
                    {
                      icon: Bath,
                      label: 'Bathrooms',
                      value: property.bathrooms != null ? property.bathrooms : '—',
                    },
                    {
                      icon: Ruler,
                      label: 'Area',
                      value: property.area ? `${property.area} m²` : '—',
                    },
                    {
                      icon: Home,
                      label: 'Status',
                      value: property.status || '—',
                    },
                  ].map((c, i) => {
                    const Ico = c.icon;
                    return (
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.25,
                          minWidth: 0,
                        }}
                      >
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: '8px',
                            bgcolor: 'rgba(182, 138, 55, 0.1)',
                            border: '1px solid rgba(182, 138, 55, 0.25)',
                            color: GOLD_DEEP,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Ico size={15} strokeWidth={2.2} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.62rem',
                              fontWeight: 700,
                              letterSpacing: '0.1em',
                              textTransform: 'uppercase',
                              color: INK_MUTED,
                              lineHeight: 1,
                              mb: 0.35,
                            }}
                          >
                            {c.label}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.95rem',
                              fontWeight: 700,
                              color: INK_HEADING,
                              lineHeight: 1.2,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {c.value}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>

              {/* ADDITIONAL DETAILS — investor financials. Est. Profit
                  formula is status-aware (same as DealSummary +
                  PropertySummaryCard + post-property PricingSection):
                    Vacant   → ARV − Listing − Rehab
                    Occupied → Gross Income − Operating Expenses
                  Loss (negative) rendered in red. */}
              {(() => {
                const priceN = Number(property.price) || 0;
                const arvN = Number(property.arv) || 0;
                const rentN = Number(property.rent) || 0;
                const rehabN = Number(property.rehab) || 0;
                const grossIncomeN = Number(property.grossIncome) || 0;
                const opexN = Number(property.operatingExpenses) || 0;
                const isOccupiedN = property.status === 'Tenant Occupied';
                let profitComputable = false;
                let estProfitN = 0;
                if (isOccupiedN) {
                  profitComputable = grossIncomeN > 0;
                  estProfitN = profitComputable ? grossIncomeN - opexN : 0;
                } else {
                  profitComputable = arvN > 0 && priceN > 0;
                  estProfitN = profitComputable ? arvN - priceN - rehabN : 0;
                }
                const isLossN = profitComputable && estProfitN < 0;
                const fmt$ = (n) => (n > 0 ? `$${Math.round(n).toLocaleString()}` : '—');
                const profitDisplay = profitComputable
                  ? estProfitN >= 0
                    ? `$${Math.round(estProfitN).toLocaleString()}`
                    : `-$${Math.round(Math.abs(estProfitN)).toLocaleString()}`
                  : '—';
                return (
                <Box
                  sx={{
                    mb: 3,
                    bgcolor: '#fff',
                    border: '1px solid rgba(182, 138, 55, 0.35)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    boxShadow:
                      '0 8px 22px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                  }}
                >
                  <Box
                    sx={{
                      px: { xs: 2.5, md: 3 },
                      py: 1.4,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      background:
                        'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                      borderBottom: '1px solid rgba(182, 138, 55, 0.22)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '7px',
                        bgcolor: 'rgba(27, 20, 8, 0.85)',
                        color: GOLD_HIGHLIGHT,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <BarChart3 size={14} strokeWidth={2.4} />
                    </Box>
                    <Typography
                      sx={{
                        fontFamily:
                          '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                        fontWeight: 800,
                        fontSize: { xs: '0.78rem', md: '0.85rem' },
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#1B1408',
                        lineHeight: 1.1,
                      }}
                    >
                      Additional Details
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: 'repeat(2, 1fr)',
                        sm: 'repeat(4, 1fr)',
                      },
                      p: { xs: 2, md: 2.5 },
                      gap: { xs: 1.5, md: 2 },
                    }}
                  >
                    {[
                      {
                        icon: TrendingUp,
                        label: 'ARV',
                        value: fmt$(arvN),
                      },
                      {
                        icon: Clock,
                        label: 'Est. Rent / mo',
                        value: fmt$(rentN),
                      },
                      {
                        icon: Wrench,
                        label: 'Rehab Estimate',
                        value: fmt$(rehabN),
                      },
                      {
                        icon: TrendingDown,
                        label: isLossN ? 'Est. Loss' : 'Est. Profit',
                        value: profitDisplay,
                        accent: profitComputable && !isLossN,
                        loss: isLossN,
                      },
                    ].map((c, i) => {
                      const Ico = c.icon;
                      return (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.25,
                            minWidth: 0,
                          }}
                        >
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: '8px',
                              bgcolor: 'rgba(182, 138, 55, 0.1)',
                              border: '1px solid rgba(182, 138, 55, 0.25)',
                              color: GOLD_DEEP,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Ico size={15} strokeWidth={2.2} />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              sx={{
                                fontSize: '0.62rem',
                                fontWeight: 700,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: INK_MUTED,
                                lineHeight: 1,
                                mb: 0.35,
                              }}
                            >
                              {c.label}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: c.accent || c.loss ? '1rem' : '0.95rem',
                                fontWeight: c.accent || c.loss ? 800 : 700,
                                color: c.loss
                                  ? '#B91C1C'
                                  : c.accent
                                  ? GREEN_DEEP
                                  : INK_HEADING,
                                lineHeight: 1.2,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {c.value}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
                );
              })()}

              {/* PROPERTY CONDITION & SYSTEMS — only renders when there
                  are extra system facts to show. */}
              {(property.roofType || property.view) && (
                <Box
                  sx={{
                    mb: 3,
                    bgcolor: '#fff',
                    border: '1px solid rgba(182, 138, 55, 0.35)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    boxShadow:
                      '0 8px 22px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                  }}
                >
                  <Box
                    sx={{
                      px: { xs: 2.5, md: 3 },
                      py: 1.4,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      background:
                        'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                      borderBottom: '1px solid rgba(182, 138, 55, 0.22)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '7px',
                        bgcolor: 'rgba(27, 20, 8, 0.85)',
                        color: GOLD_HIGHLIGHT,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <Layers size={14} strokeWidth={2.4} />
                    </Box>
                    <Typography
                      sx={{
                        fontFamily:
                          '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                        fontWeight: 800,
                        fontSize: { xs: '0.78rem', md: '0.85rem' },
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#1B1408',
                        lineHeight: 1.1,
                      }}
                    >
                      Property Condition & Systems
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                      },
                      p: { xs: 2, md: 2.5 },
                      gap: { xs: 1.5, md: 2 },
                    }}
                  >
                    {[
                      {
                        icon: Layers,
                        label: 'Roof Type',
                        value: property.roofType,
                      },
                      {
                        icon: Trees,
                        label: 'View',
                        value: property.view,
                      },
                    ]
                      .filter((c) => !!c.value)
                      .map((c, i) => {
                        const Ico = c.icon;
                        return (
                          <Box
                            key={i}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.25,
                              minWidth: 0,
                            }}
                          >
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: '8px',
                                bgcolor: 'rgba(182, 138, 55, 0.1)',
                                border: '1px solid rgba(182, 138, 55, 0.25)',
                                color: GOLD_DEEP,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <Ico size={15} strokeWidth={2.2} />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                sx={{
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  letterSpacing: '0.1em',
                                  textTransform: 'uppercase',
                                  color: INK_MUTED,
                                  lineHeight: 1,
                                  mb: 0.35,
                                }}
                              >
                                {c.label}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '0.95rem',
                                  fontWeight: 700,
                                  color: INK_HEADING,
                                  lineHeight: 1.2,
                                }}
                              >
                                {c.value}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                  </Box>
                </Box>
              )}

              {/* About This Property — promoted to a full gold-bordered
                  card per client feedback so it stands out from the
                  other detail cards. */}
              {property.description && (
                <Box
                  sx={{
                    mb: 3,
                    bgcolor: '#fff',
                    border: '1px solid rgba(182, 138, 55, 0.35)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    boxShadow:
                      '0 8px 22px -8px rgba(123, 90, 31, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                  }}
                >
                  <Box
                    sx={{
                      px: { xs: 2.5, md: 3 },
                      py: 1.4,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      background:
                        'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                      borderBottom: '1px solid rgba(182, 138, 55, 0.22)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '7px',
                        bgcolor: 'rgba(27, 20, 8, 0.85)',
                        color: GOLD_HIGHLIGHT,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <Info size={14} strokeWidth={2.4} />
                    </Box>
                    <Typography
                      sx={{
                        fontFamily:
                          '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                        fontWeight: 800,
                        fontSize: { xs: '0.78rem', md: '0.85rem' },
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#1B1408',
                        lineHeight: 1.1,
                      }}
                    >
                      About This Property
                    </Typography>
                  </Box>
                  <Box sx={{ p: { xs: 2.5, md: 3 } }}>
                    {(() => {
                      const text = String(property.description || '').trim();
                      const blocks = text
                        .split(/\n{2,}/)
                        .flatMap((block) =>
                          block.split(/\n+/).map((line) => line.trim()).filter(Boolean),
                        )
                        .filter((p) => p.length > 0);
                      if (blocks.length === 0) return null;
                      return blocks.map((para, i) => (
                        <Typography
                          key={i}
                          sx={{
                            color: INK_BODY,
                            fontSize: { xs: '1rem', md: '1.04rem' },
                            lineHeight: 1.85,
                            mb: i === blocks.length - 1 ? 0 : 1.75,
                          }}
                        >
                          {para}
                        </Typography>
                      ));
                    })()}
                  </Box>
                </Box>
              )}

              {/* Live activity stats — placed AFTER the overview/description
                  per client + Zillow reference. Reads more professional and
                  believable here than at the top of the page. */}
              <Box sx={{ mb: 4 }}>
                <FOMOStrip
                  createdAt={property.createdAt}
                  viewCount={viewCount}
                  viewsToday={property.viewsToday}
                  viewersNow={property.viewersNow}
                  watchlistCount={property.watchlistCount}
                  priceDroppedAt={property.priceDroppedAt}
                  city={property.location?.address?.city}
                />
              </Box>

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
                      bgcolor: '#FFFFFF',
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
                  // 88px sticky navbar + tight 8px gap so sidebar hugs
                  // closer to the top instead of leaving an obvious gap.
                  top: { md: 96 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                }}
              >
                <PropertySummaryCard
                  property={property}
                  onMakeOffer={() => setOfferDialogOpen(true)}
                  onSendMessage={handleSendMessage}
                  onRequestShowing={handleRequestShowing}
                  requestingShowing={showingMutation.isPending}
                  viewCount={viewCount}
                />

              {/* Posted By card — competitor-style trust panel: bigger
                  avatar w/ verified ring, name + verified pill, member-since
                  + active-investor sub-line, stats grid (active / total /
                  closed), response-time strip, and dual CTAs. Competes with
                  Zillow / Redfin agent cards instead of feeling template. */}
              {owner && (() => {
                const stats = owner.stats || {};
                const memberDate = owner.createdAt ? new Date(owner.createdAt) : null;
                const memberSince = memberDate && !isNaN(memberDate)
                  ? memberDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                  : null;
                const isVerified = !!owner.isAdmin || !!memberSince; // any registered lister has a verified profile
                const ownerName = owner.name || 'Owner';
                return (
                <Box
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.92)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(182, 138, 55, 0.28)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow:
                      '0 14px 32px -10px rgba(123, 90, 31, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                  }}
                >
                  {/* Top header strip */}
                  <Box
                    sx={{
                      px: { xs: 2.5, sm: 2.75 },
                      pt: 2.25,
                      pb: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid rgba(182, 138, 55, 0.14)',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: GOLD_DEEP,
                      }}
                    >
                      Listed By
                    </Typography>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.4,
                        px: 1,
                        py: 0.35,
                        borderRadius: '999px',
                        bgcolor: 'rgba(34, 197, 94, 0.1)',
                        border: '1px solid rgba(34, 197, 94, 0.35)',
                        color: '#15803D',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}
                    >
                      <Box sx={{
                        width: 6, height: 6, borderRadius: '50%', bgcolor: '#22C55E',
                      }} />
                      Active
                    </Box>
                  </Box>

                  <Box sx={{ p: { xs: 2.5, sm: 2.75 } }}>
                    {/* Avatar + identity */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        mb: 2,
                      }}
                    >
                      <Box sx={{ position: 'relative', flexShrink: 0 }}>
                        <Avatar
                          src={owner.imgUrl || owner.avatar}
                          alt={ownerName}
                          sx={{
                            width: 88,
                            height: 88,
                            bgcolor: GOLD_DEEP,
                            fontSize: '1.85rem',
                            fontWeight: 700,
                            border: '3px solid #fff',
                            boxShadow:
                              '0 0 0 3px rgba(182, 138, 55, 0.45), 0 10px 22px -6px rgba(182, 138, 55, 0.22)',
                          }}
                        >
                          {ownerName[0].toUpperCase()}
                        </Avatar>
                        {isVerified && (
                          <Box
                            title="Verified seller"
                            sx={{
                              position: 'absolute',
                              right: -2,
                              bottom: -2,
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background:
                                'linear-gradient(135deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#1B1408',
                              border: '2px solid #fff',
                              boxShadow: '0 4px 8px -2px rgba(182, 138, 55, 0.22)',
                            }}
                          >
                            <BadgeCheck size={15} strokeWidth={2.6} />
                          </Box>
                        )}
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                            flexWrap: 'wrap',
                            mb: 0.4,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '1.1rem',
                              fontWeight: 800,
                              color: INK_HEADING,
                              lineHeight: 1.15,
                            }}
                          >
                            {ownerName}
                          </Typography>
                          {isVerified && (
                            <Box sx={{ color: GOLD, display: 'flex' }} title="Identity verified">
                              <BadgeCheck size={16} strokeWidth={2.4} />
                            </Box>
                          )}
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.4,
                            mb: 0.5,
                            color: GOLD_DEEP,
                          }}
                        >
                          <Award size={12} strokeWidth={2.4} />
                          <Typography
                            sx={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              letterSpacing: '0.06em',
                              textTransform: 'uppercase',
                            }}
                          >
                            Active Investor
                          </Typography>
                        </Box>
                        {/* Trust line — star rating (visual placeholder until
                            real review data exists) + member since */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.75,
                            color: INK_MUTED,
                            fontSize: '0.74rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <Box sx={{ display: 'inline-flex', gap: 0.15, color: '#F4B400' }}>
                            {[0, 1, 2, 3, 4].map((i) => (
                              <Star key={i} size={11} strokeWidth={2.2} fill="#F4B400" />
                            ))}
                          </Box>
                          {memberSince && (
                            <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED }}>
                              · Member since {memberSince}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </Box>

                    {/* Stat grid — 2 cells (Active + Total). "Closed" hidden
                        per client until there's real sold-deal volume so we
                        don't display 0/0/0 across every seller. Re-enable
                        when sold-property counts become meaningful. */}
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        bgcolor: 'rgba(247, 243, 233, 0.6)',
                        border: '1px solid rgba(182, 138, 55, 0.18)',
                        borderRadius: '12px',
                        py: 1.5,
                        mb: 1.75,
                        '& > div + div': {
                          borderLeft: '1px solid rgba(182, 138, 55, 0.18)',
                        },
                      }}
                    >
                      {[
                        { label: 'Active', value: stats.activeListings || 0, icon: Briefcase },
                        { label: 'Total Deals', value: stats.totalListings || 0, icon: Award },
                      ].map((s) => {
                        const Ico = s.icon;
                        return (
                          <Box
                            key={s.label}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 0.25,
                              px: 0.5,
                            }}
                          >
                            <Box sx={{ color: GOLD_DEEP, mb: 0.15 }}>
                              <Ico size={13} strokeWidth={2.2} />
                            </Box>
                            <Typography
                              sx={{
                                fontSize: '1.15rem',
                                fontWeight: 800,
                                color: INK_HEADING,
                                lineHeight: 1,
                              }}
                            >
                              {s.value}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '0.6rem',
                                fontWeight: 700,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: INK_MUTED,
                                mt: 0.2,
                              }}
                            >
                              {s.label}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>

                    {/* Response-time strip */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1.5,
                        py: 1,
                        mb: 1.75,
                        borderRadius: '10px',
                        bgcolor: 'rgba(34, 197, 94, 0.08)',
                        border: '1px solid rgba(34, 197, 94, 0.22)',
                        color: '#15803D',
                      }}
                    >
                      <Zap size={14} strokeWidth={2.4} />
                      <Typography
                        sx={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          letterSpacing: '0.01em',
                        }}
                      >
                        Typically responds within 1 hour
                      </Typography>
                    </Box>

                    {/* CTAs — primary message + secondary view-listings */}
                    <Stack spacing={1}>
                      <Button
                        fullWidth
                        onClick={handleSendMessage}
                        startIcon={<MessageCircle size={16} strokeWidth={2.2} />}
                        sx={{
                          py: 1.25,
                          fontSize: '0.88rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'none',
                          color: '#1B1408',
                          background:
                            'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)',
                          borderRadius: '10px',
                          border: '1px solid rgba(255, 235, 165, 0.55)',
                          boxShadow:
                            '0 8px 18px -6px rgba(143, 100, 30, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            transform: 'translateY(-1px)',
                            boxShadow:
                              '0 12px 22px -6px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
                          },
                        }}
                      >
                        Send a Message
                      </Button>
                      <Button
                        fullWidth
                        onClick={() => navigate(`/user-properties/${owner._id}`)}
                        sx={{
                          py: 1.1,
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'none',
                          color: GOLD_DEEP,
                          bgcolor: 'transparent',
                          border: '1.5px solid rgba(182, 138, 55, 0.4)',
                          borderRadius: '10px',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            bgcolor: 'rgba(182, 138, 55, 0.08)',
                            borderColor: GOLD,
                            color: GOLD,
                          },
                        }}
                      >
                        View All Listings →
                      </Button>
                    </Stack>
                  </Box>
                </Box>
                );
              })()}
              </Box>
            </Box>
          </Box>

          {/* DEALS NEARBY — competitor pattern. Full-width row of related
              property cards below the main 2-column content. Uses the
              same PropertyCard the homepage rails use, so visual language
              stays consistent. Horizontal scroll with chevron buttons. */}
          {similarProperties.length > 0 && (
            <Box sx={{ mt: { xs: 5, md: 7 }, mb: { xs: 4, md: 5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2.5,
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontSize: { xs: '0.74rem', md: '0.82rem' },
                      fontWeight: 700,
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: GOLD,
                      mb: 0.75,
                    }}
                  >
                    Compare The Market
                  </Typography>
                  <Typography
                    component="h2"
                    sx={{
                      fontFamily:
                        '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                      fontWeight: 800,
                      fontSize: { xs: '1.6rem', sm: '1.95rem', md: '2.25rem' },
                      lineHeight: 1.1,
                      background: goldText,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      letterSpacing: '-0.015em',
                    }}
                  >
                    Deals Nearby
                  </Typography>
                </Box>
                {/* Scroll buttons (desktop only — mobile uses native swipe) */}
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
                  <IconButton
                    onClick={() => similarScrollBy(-1)}
                    aria-label="Scroll left"
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: '#fff',
                      color: GOLD_DEEP,
                      border: '1px solid rgba(182, 138, 55, 0.3)',
                      boxShadow:
                        '0 6px 14px -6px rgba(123, 90, 31, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                      '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD },
                    }}
                  >
                    <ChevronLeft size={18} />
                  </IconButton>
                  <IconButton
                    onClick={() => similarScrollBy(1)}
                    aria-label="Scroll right"
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: '#fff',
                      color: GOLD_DEEP,
                      border: '1px solid rgba(182, 138, 55, 0.3)',
                      boxShadow:
                        '0 6px 14px -6px rgba(123, 90, 31, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                      '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD },
                    }}
                  >
                    <ChevronRight size={18} />
                  </IconButton>
                </Box>
              </Box>

              <Box
                ref={similarScrollRef}
                sx={{
                  display: 'flex',
                  gap: { xs: 2, md: 2.5 },
                  overflowX: 'auto',
                  pb: 1,
                  scrollBehavior: 'smooth',
                  WebkitOverflowScrolling: 'touch',
                  '&::-webkit-scrollbar': { display: 'none' },
                  scrollbarWidth: 'none',
                }}
              >
                {similarProperties.map((p) => {
                  const liked = similarLikedIds.includes(p._id);
                  return (
                    <Box
                      key={p._id}
                      sx={{
                        minWidth: 290,
                        maxWidth: 320,
                        flex: '0 0 auto',
                      }}
                    >
                      <PropertyCard
                        id={p._id}
                        location={p.location?.address?.streetAddress}
                        city={p.location?.address?.city}
                        state={p.location?.address?.state}
                        rooms={p.bedrooms}
                        userId={p.user}
                        bathrooms={p.bathrooms}
                        area={p.area}
                        price={p.price}
                        image={p.images?.[p.mainPhotoIndex || 0]}
                        liked={liked}
                        onLike={() => handleSimilarLike(p._id)}
                        propertyStatus={p.propertyStatus}
                        createdAt={p.createdAt}
                        viewCount={p.totalViews}
                        savedCount={p.watchlistCount}
                        priceDroppedAt={p.priceDroppedAt}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}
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
