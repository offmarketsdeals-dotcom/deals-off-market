import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';

// Branded PDF version of the Exposure Report — all sections as clean
// tables/stat blocks (charts are on-screen only). Real data passed in.
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const INK = '#161616';
const MUTED = '#7C786E';
const LINE = '#E7E0CE';

const s = StyleSheet.create({
  page: { paddingTop: 28, paddingBottom: 40, paddingHorizontal: 32, fontSize: 9, color: INK, fontFamily: 'Helvetica' },
  band: { backgroundColor: '#18191A', borderRadius: 8, padding: 16, marginBottom: 16 },
  eyebrow: { color: '#EFD58A', fontSize: 8, letterSpacing: 2, fontFamily: 'Helvetica-Bold' },
  title: { color: '#FBF7EC', fontSize: 18, fontFamily: 'Helvetica-Bold', marginTop: 4 },
  sub: { color: '#C9C3B2', fontSize: 9, marginTop: 3 },
  badgeRow: { flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' },
  badge: { color: '#1B1408', backgroundColor: '#EFD58A', borderRadius: 10, paddingVertical: 2, paddingHorizontal: 7, fontSize: 7, fontFamily: 'Helvetica-Bold', marginRight: 5 },
  sectionTitle: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: INK, marginTop: 14, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: LINE, paddingBottom: 3 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  kpiBox: { width: '25%', padding: 5 },
  kpiInner: { borderWidth: 1, borderColor: LINE, borderRadius: 6, padding: 8 },
  kpiValue: { fontSize: 15, fontFamily: 'Helvetica-Bold', color: INK },
  kpiLabel: { fontSize: 7, color: MUTED, marginTop: 2, textTransform: 'uppercase' },
  row: { flexDirection: 'row', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: LINE },
  th: { fontSize: 8, color: MUTED, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase' },
  cell: { fontSize: 9, color: INK },
  qGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  qBox: { width: '20%', padding: 4, alignItems: 'center' },
  qVal: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: INK },
  qLab: { fontSize: 6.5, color: MUTED, marginTop: 2, textAlign: 'center' },
  insight: { marginBottom: 6, paddingLeft: 8, borderLeftWidth: 2, borderLeftColor: GOLD },
  insightT: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: INK },
  insightS: { fontSize: 8.5, color: '#3A3A3A', marginTop: 1 },
  none: { fontSize: 9, color: MUTED, fontStyle: 'italic', marginTop: 2 },
  footer: { position: 'absolute', bottom: 20, left: 32, right: 32, fontSize: 7.5, color: MUTED, textAlign: 'center', borderTopWidth: 1, borderTopColor: LINE, paddingTop: 6 },
});

const fmt = (n) => (n ?? 0).toLocaleString('en-US');
const secToMS = (x) => (!x ? '0s' : x >= 60 ? `${Math.floor(x / 60)}m ${x % 60}s` : `${x}s`);
const arrow = (d) => (d === null || d === undefined ? '' : d >= 0 ? ` (+${d}%)` : ` (${d}%)`);

const ExposureReportPDF = ({ report, rangeLabel = '' }) => {
  const { property = {}, kpis = {}, badges = [], trafficSources = [], buyerQuality = {}, topLocations = [], topCampaigns = [], insights = {} } = report || {};
  const addr = property.location?.address || {};
  const addrLine = [addr.city, addr.state, addr.zipCode].filter(Boolean).join(', ');
  const q = buyerQuality;
  const wg = kpis.weeklyGrowth?.value;

  const KPI = ({ v, l }) => (
    <View style={s.kpiBox}><View style={s.kpiInner}><Text style={s.kpiValue}>{v}</Text><Text style={s.kpiLabel}>{l}</Text></View></View>
  );

  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.band}>
          <Text style={s.eyebrow}>EXPOSURE REPORT</Text>
          <Text style={s.title}>{property.title || 'Property'}</Text>
          <Text style={s.sub}>{[addrLine, rangeLabel && `Last ${rangeLabel}`].filter(Boolean).join('  •  ')}</Text>
          {!!badges.length && (
            <View style={s.badgeRow}>{badges.map((b) => <Text key={b.label} style={s.badge}>{b.label}</Text>)}</View>
          )}
        </View>

        <Text style={s.sectionTitle}>Key Metrics</Text>
        <View style={s.kpiGrid}>
          <KPI v={`${fmt(kpis.views?.value)}${arrow(kpis.views?.deltaPct)}`} l="Total Views" />
          <KPI v={`${fmt(kpis.emailsSent?.value)}${arrow(kpis.emailsSent?.deltaPct)}`} l="Emails Sent" />
          <KPI v={`${fmt(kpis.emailOpens?.value)}${arrow(kpis.emailOpens?.deltaPct)}`} l="Email Opens" />
          <KPI v={`${fmt(kpis.clicks?.value)}${arrow(kpis.clicks?.deltaPct)}`} l="Clicks" />
          <KPI v={fmt(kpis.buyersMatched?.value)} l="Buyers Matched" />
          <KPI v={fmt(kpis.conversations?.value)} l="Conversations" />
          <KPI v={`${kpis.interestScore?.value ?? 0} ${kpis.interestScore?.level || ''}`} l="Interest Score" />
          <KPI v={wg === null || wg === undefined ? '—' : `${wg}%`} l="Weekly Growth" />
        </View>

        <Text style={s.sectionTitle}>Traffic Sources</Text>
        {trafficSources.length ? (
          <View>
            <View style={s.row}><Text style={[s.th, { flex: 3 }]}>Source</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Visits</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Share</Text></View>
            {trafficSources.map((t) => (
              <View key={t.label} style={s.row}><Text style={[s.cell, { flex: 3 }]}>{t.label}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{fmt(t.value)}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{t.pct}%</Text></View>
            ))}
          </View>
        ) : <Text style={s.none}>No traffic data yet.</Text>}

        <Text style={s.sectionTitle}>Buyer Quality</Text>
        <View style={s.qGrid}>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.returningBuyers)}</Text><Text style={s.qLab}>Returning Buyers</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.repeatViews)}</Text><Text style={s.qLab}>Repeat Views</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.highIntentBuyers)}</Text><Text style={s.qLab}>High-Intent</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{secToMS(q.avgTimeOnPage)}</Text><Text style={s.qLab}>Avg Time</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.activeLast24h)}</Text><Text style={s.qLab}>Active 24h</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.photoClicks)}</Text><Text style={s.qLab}>Photo Clicks</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.offerClicks)}</Text><Text style={s.qLab}>Offer Clicks</Text></View>
          <View style={s.qBox}><Text style={s.qVal}>{fmt(q.showingRequests)}</Text><Text style={s.qLab}>Showings</Text></View>
        </View>

        <Text style={s.sectionTitle}>Top Buyer Locations</Text>
        {topLocations.length ? topLocations.map((l) => (
          <View key={l.name} style={s.row}><Text style={[s.cell, { flex: 4 }]}>{l.name}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{l.count} buyer{l.count === 1 ? '' : 's'}</Text></View>
        )) : <Text style={s.none}>No location data yet.</Text>}

        <Text style={s.sectionTitle}>Campaign Performance</Text>
        {topCampaigns.length ? (
          <View>
            <View style={s.row}><Text style={[s.th, { flex: 3 }]}>Campaign</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Sent</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Opens</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Clicks</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>CTR</Text></View>
            {topCampaigns.map((c, i) => (
              <View key={i} style={s.row}><Text style={[s.cell, { flex: 3 }]}>{c.name}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{fmt(c.sent)}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{fmt(c.opens)}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{fmt(c.clicks)}</Text><Text style={[s.cell, { flex: 1, textAlign: 'right' }]}>{c.ctr}%</Text></View>
            ))}
          </View>
        ) : <Text style={s.none}>No campaigns sent yet.</Text>}

        <Text style={s.sectionTitle}>Smart Insights</Text>
        {insights.ready && insights.items?.length ? insights.items.map((it, i) => (
          <View key={i} style={s.insight}><Text style={s.insightT}>{it.title}</Text><Text style={s.insightS}>Suggestion: {it.solution}</Text></View>
        )) : <Text style={s.none}>Not enough data for insights yet — usually ready within 24–48 hours of buyer activity.</Text>}

        <Text style={s.footer} fixed>Generated {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}  •  Deals Off Market — Exposure Report</Text>
      </Page>
    </Document>
  );
};

export default ExposureReportPDF;
