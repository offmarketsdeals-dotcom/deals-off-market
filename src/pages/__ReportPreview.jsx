// TEMPORARY preview (dev only) — visually iterate on the Exposure Report
// with rich mock data, no auth/backend. Delete with its route when done.
import React from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import ExposureReport from './SellerPage/ExposureReport';
import ExposureReportPDF from '../components/SellerPage-Component/ExposureReportPDF';

const now = Date.now();
const ago = (m) => new Date(now - m * 60000).toISOString();
const dayAgo = (d) => new Date(now - d * 86400000).toISOString();

const engagement = Array.from({ length: 30 }).map((_, i) => {
  const date = dayAgo(29 - i);
  const base = Math.max(0, Math.round(20 + 30 * Math.sin(i / 4) + (i > 22 ? (i - 22) * 12 : 0)));
  return { date, views: base, opens: Math.round(base * 0.45), clicks: Math.round(base * 0.12) };
});

const MOCK = {
  property: {
    title: '123 Maple Street', price: 89000, createdAt: dayAgo(40), mainPhotoIndex: 0,
    images: ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=80'],
    location: { address: { city: 'Cleveland', state: 'OH', zipCode: '44105' } },
  },
  range: { key: '30d' },
  badges: [{ label: 'Hot Property', tone: 'red' }, { label: 'Trending', tone: 'green' }, { label: 'Buyer Surge', tone: 'purple' }, { label: 'High Interest', tone: 'gold' }],
  kpis: {
    views: { value: 1248, deltaPct: 12 },
    emailsSent: { value: 356, deltaPct: 8 },
    emailOpens: { value: 240, openRate: 67, deltaPct: 15 },
    clicks: { value: 84, clickRate: 24, deltaPct: 10 },
    buyersMatched: { value: 42, deltaPct: null },
    conversations: { value: 12, deltaPct: 9 },
    interestScore: { value: 85, level: 'High' },
    weeklyGrowth: { value: 18 },
  },
  engagement,
  trafficSources: [
    { label: 'Email Campaigns', value: 562, pct: 45 },
    { label: 'Buy Box Match', value: 312, pct: 25 },
    { label: 'Direct Link', value: 187, pct: 15 },
    { label: 'Google', value: 124, pct: 10 },
    { label: 'Facebook', value: 63, pct: 5 },
  ],
  buyerActivity: [
    { label: 'Returning buyer from Cleveland opened the listing again', time: ago(2), type: 'property_view', source: 'Email Campaigns', duration: '4m 12s' },
    { label: 'Buyer clicked photos', time: ago(11), type: 'photo_click', source: null, duration: null },
    { label: 'Buyer from Akron clicked the Offer button', time: ago(34), type: 'offer_button_click', source: 'Buy Box Match', duration: null },
    { label: 'Buyer requested a showing', time: ago(70), type: 'showing_request', source: null, duration: null },
    { label: 'Buyer from Columbus viewed the property', time: ago(120), type: 'property_view', source: 'Google', duration: '2m 03s' },
    { label: 'Buyer started a conversation', time: ago(190), type: 'message_sent', source: null, duration: null },
  ],
  buyerQuality: { uniqueBuyers: 88, returningBuyers: 14, repeatViews: 31, highIntentBuyers: 9, investorsNearby: 6, activeLast24h: 7, avgTimeOnPage: 252, photoClicks: 64, offerClicks: 8, showingRequests: 3 },
  insights: {
    ready: true,
    items: [
      { title: 'Strong open rate but low click-through.', solution: 'Consider improving the cover photo, deal summary, CTA, or asking price.' },
      { title: 'This property matches 42 active buyers.', solution: 'High Buy Box demand — promote it to your matched buyers.' },
      { title: 'Returning buyers viewed this property multiple times.', solution: 'A strong signal of buyer intent — consider a follow-up campaign.' },
      { title: 'Most engagement happens in the evening (7–10 PM).', solution: 'Schedule future campaigns during these peak hours.' },
    ],
  },
  topCampaigns: [
    { name: 'New Property Alert', sent: 356, opens: 240, clicks: 84, openRate: 67, ctr: 24, heat: 'Hot This Week' },
    { name: 'Price Drop Campaign', sent: 210, opens: 120, clicks: 30, openRate: 57, ctr: 14, heat: 'Trending Up' },
    { name: 'VIP Buyer Blast', sent: 90, opens: 38, clicks: 9, openRate: 42, ctr: 10, heat: 'High Interest' },
    { name: 'Featured Deal Campaign', sent: 140, opens: 30, clicks: 4, openRate: 21, ctr: 3, heat: 'Steady' },
  ],
  buyerMatch: { matchedCount: 42, sampleBuyers: [] },
  topLocations: [
    { name: 'Cleveland, OH', count: 18 }, { name: 'Akron, OH', count: 11 },
    { name: 'Columbus, OH', count: 7 }, { name: 'Cincinnati, OH', count: 4 }, { name: 'Toledo, OH', count: 2 },
  ],
  heatmap: Array.from({ length: 7 }).map((_, d) =>
    Array.from({ length: 24 }).map((__, h) => {
      const evening = h >= 19 && h <= 22 ? 6 : h >= 12 && h <= 17 ? 3 : h >= 8 && h <= 11 ? 2 : 0;
      const weekend = d === 0 || d === 6 ? 1 : 0;
      return Math.max(0, Math.round(evening + weekend + (Math.random() * 2 - 0.5)));
    })
  ),
};

// Empty/new-property variant to preview the "collecting data" states.
const EMPTY = {
  property: MOCK.property,
  range: { key: '30d' },
  badges: [],
  kpis: {
    views: { value: 0, deltaPct: null }, emailsSent: { value: 0, deltaPct: null },
    emailOpens: { value: 0, openRate: 0, deltaPct: null }, clicks: { value: 0, clickRate: 0, deltaPct: null },
    buyersMatched: { value: 0, deltaPct: null }, conversations: { value: 0, deltaPct: null },
    interestScore: { value: 0, level: 'Low' }, weeklyGrowth: { value: null },
  },
  engagement: Array.from({ length: 30 }).map((_, i) => ({ date: dayAgo(29 - i), views: 0, opens: 0, clicks: 0 })),
  trafficSources: [],
  buyerActivity: [],
  buyerQuality: { uniqueBuyers: 0, returningBuyers: 0, repeatViews: 0, highIntentBuyers: 0, activeLast24h: 0, avgTimeOnPage: 0, photoClicks: 0, offerClicks: 0 },
  insights: { ready: false, items: [] },
  topCampaigns: [],
  buyerMatch: { matchedCount: 0, sampleBuyers: [] },
  topLocations: [],
  heatmap: Array.from({ length: 7 }).map(() => new Array(24).fill(0)),
};

const ReportPreview = () => {
  const params = new URLSearchParams(window.location.search);
  if (params.has('locked')) return <ExposureReport previewData={{ ...MOCK, __premium: false }} />;
  if (params.has('pdf')) {
    return (
      <PDFViewer style={{ width: '100%', height: '100vh', border: 'none' }}>
        <ExposureReportPDF report={MOCK} rangeLabel="30D" />
      </PDFViewer>
    );
  }
  return <ExposureReport previewData={params.has('empty') ? EMPTY : MOCK} />;
};
export default ReportPreview;
