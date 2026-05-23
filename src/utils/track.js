// Buyer-activity tracking helper for the Exposure Report event log.
// Fire-and-forget — never blocks or breaks the buyer's UX.
import ApiService from '../api/api_service';

const VISITOR_KEY = 'om_visitor_id';

// Stable anonymous id so the backend can detect returning / unique buyers
// even before login.
export function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch (_) {
    return undefined;
  }
}

// Where did this visit come from? UTM/?source first, then referrer.
export function detectSource() {
  try {
    const p = new URLSearchParams(window.location.search);
    const utm = (p.get('utm_source') || p.get('source') || p.get('ref') || '').toLowerCase();
    if (utm) {
      if (utm.includes('email') || utm.includes('campaign')) return 'email';
      if (utm.includes('buybox') || utm.includes('match')) return 'buybox';
      if (utm.includes('google')) return 'google';
      if (utm.includes('facebook') || utm === 'fb') return 'facebook';
      if (utm.includes('share')) return 'shared';
      return 'other';
    }
    const ref = document.referrer || '';
    if (!ref) return 'direct';
    let host = '';
    try { host = new URL(ref).hostname; } catch (_) { host = ''; }
    if (!host) return 'direct';
    if (host.includes(window.location.hostname)) return 'direct';
    if (host.includes('google')) return 'google';
    if (host.includes('facebook') || host.includes('fb.')) return 'facebook';
    return 'other';
  } catch (_) {
    return 'direct';
  }
}

// Record a buyer event for a property.
// type: property_view | photo_click | offer_button_click | showing_request | message_sent
export function track(propertyId, type, extra = {}) {
  if (!propertyId || !type) return;
  ApiService.trackPropertyEvent({
    propertyId,
    type,
    visitorId: getVisitorId(),
    source: detectSource(),
    ...extra,
  });
}
