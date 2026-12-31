import base_client from "./base_client"

class ApiService {
    constructor(client) {
        this.client = client;
    }

    //Authentication
    async getUser() {
        const response = await this.client.get('/auth');
        return response;
    }
    async login(payload) {
        const response = await this.client.post('/auth/login', payload);
        this.client.setAuthToken(response.data.token);
        return response;
    }
    async signup(payload) {
        const response = await this.client.post('/auth/signup', payload);
        return response;
    }
    async updateProfile(payload) {
        const response = await this.client.patch('/auth/update', payload);
        return response;
    }
    async updatePassword(payload) {
        const response = await this.client.patch('/auth/update-password', payload);
        // The server revokes every earlier token, so keep the new one or we get signed out.
        if (response?.data?.token) this.client.setAuthToken(response.data.token);
        return response;
    }

    async googleLogin(token, role) {
        const response = await this.client.post('/auth/google', {token, role});
        this.client.setAuthToken(response.data.token);
        return response;
    }

    //Otp
    async sendOtp(email) {
        const response = await this.client.post('/otp/reset', {email});
        return response;
    }
    async confirmOtp(payload) {
        const response = await this.client.post('/otp/confirm', payload);
        return response;
    }

    // Properties
    /**
     * Fetch user's properties with pagination
     * @param {Object} params
     * @param {number} params.page
     * @param {number} params.limit
     * @param {string} params.status - 'sold' for sold properties, undefined for active properties
     * @returns {Promise}
     */
    async getMyProperties({ page = 1, limit = 10, status, q } = {}) {
        let url = `/property/my?page=${page}&limit=${limit}`;
        if (status) {
            url += `&status=${status}`;
        }
        // Forward the search term so the backend can filter by title/address.
        // (Previously dropped here, so the search box did nothing.)
        if (q && q.trim()) {
            url += `&q=${encodeURIComponent(q.trim())}`;
        }
        const response = await this.client.get(url);
        return response;
    }

    async getAllMyProperties() {
        const response = await this.client.get('/property/my?limit=100');
        return response;
    }

    /**
     * Fetch all properties with pagination
     * @param {Object} params
     * @param {number} params.page
     * @param {number} params.limit
     * @returns {Promise}
     */
    async getAllProperties({ page = 1, limit = 10 } = {}) {
        const response = await this.client.get(`/property/get?page=${page}&limit=${limit}`);
        return response;
    }

    /**
     * Public "Recently Sold" feed for marketing landing pages (/sellmyohiodeal).
     * No auth. Returns { count, items: [{ id, address, city, state, zipCode,
     * propertyType, price, soldAt, image }], page, hasMore }. `page` powers
     * the public "View All Sold Properties" listing (paginated).
     */
    async getRecentlySold(limit = 8, page = 1) {
        const response = await this.client.get(`/property/recently-sold?limit=${limit}&page=${page}`);
        return response;
    }

    async getMyBoxBuy() {
        const response = await this.client.get('/property/buybox');
        return response;
    }

    async getBuyboxMatches(limit = 24) {
        const response = await this.client.get(`/property/buybox/matches?limit=${limit}`);
        return response;
    }

    async saveMyBoxBuy(payload) {
        const response = await this.client.post('/property/buybox', payload);
        return response;
    }

    // Public, shareable Buy Box submit — for guests. Sends the buy box
    // criteria plus name/email/phone; backend auto-creates the account,
    // emails login details, saves the buy box, and returns a JWT.
    async savePublicBuyBox(payload) {
        const response = await this.client.post('/property/buybox/public', payload);
        return response;
    }

    /**
     * Fetch a single property by ID
     * @param {string} id
     * @returns {Promise}
     */
    async getPropertyById(id) {
        const response = await this.client.get(`/property/get/${id}`);
        return response;
    }

    async editProperty(id, payload) {
        const response = await this.client.put(`/property/edit/${id}`, payload);
        return response;
    }

    async deleteProperty(id) {
        const response = await this.client.delete(`/property/delete/${id}`);
        return response;
    }

    // Watchlist
    async getActivityHub(params = {}) {
        const q = new URLSearchParams(params).toString();
        const response = await this.client.get(`/dashboard/activity?${q}`);
        return response;
    }

    async getBuyerDashboard() {
        const response = await this.client.get('/dashboard/buyer');
        return response;
    }
    async getSellerDashboard() {
        const response = await this.client.get('/dashboard/seller');
        return response;
    }
    async recordVisit() {
        const response = await this.client.post('/auth/visit');
        return response;
    }
    // The server caps a page at 100, so read every page: counts and export need the full list.
    async getMyWatchlist() {
        const first = await this.client.get('/watchlist/my?page=1&limit=100');
        const pages = first?.meta?.pages || 1;
        if (pages <= 1) return first;
        const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => this.client.get(`/watchlist/my?page=${i + 2}&limit=100`)));
        return { ...first, data: [...first.data, ...rest.flatMap((r) => r.data || [])] };
    }

    // Home Types
    async getAllHomeTypes() {
        const response = await this.client.get('/category/all-types');
        return response;
    }

    // Residence Types for Home Page
    async getAllResidenceTypes() {
        const response = await this.client.get('/category/all');
        return response;
    }

    /**
     * Search properties with filters
     * @param {Object} params - Filters and pagination
     * @returns {Promise}
     */
    async searchProperties(params = {}) {
        // Build query string from params
        const query = new URLSearchParams(params).toString();
        const response = await this.client.get(`/property/search?${query}`);
        return response;
    }

    /**
     * Fetch property stats for dashboard
     * @returns {Promise}
     */
    async getPropertyStats() {
        const response = await this.client.get('/property/stats');
        return response;
    }

    /**
     * Toggle property in watchlist (like/unlike)
     * @param {string} propertyId
     * @returns {Promise}
     */
    async updateAlertPrefs(payload) {
        const response = await this.client.patch('/property/buybox/alerts', payload);
        return response;
    }
    async updateWatchlist(propertyId) {
        const response = await this.client.post('/watchlist/update', { propertyId });
        return response;
    }

    /**
     * Fetch recent/popular properties for the home page
     * @returns {Promise}
     */
    async getRecentPopularProperties() {
        const response = await this.client.get('/home/recent');
        return response;
    }

    /**
     * Fetch most watchlisted (luxury) properties for the home page
     * @returns {Promise}
     */
    async getMostWatchlistedProperties() {
        const response = await this.client.get('/home/most-watchlisted');
        return response;
    }

    /**
     * Fetch similar properties for a given propertyId
     * @param {string} propertyId
     * @returns {Promise}
     */
    async getSimilarProperties(propertyId) {
        const response = await this.client.get(`/property/similar/${propertyId}`);
        return response;
    }

    /**
     * Fetch most viewed (premium office) properties for the home page
     * @returns {Promise}
     */
    async getMostViewedProperties() {
        const response = await this.client.get('/home/most-viewed');
        return response;
    }

    async getHomeStats() {
        const response = await this.client.get('/home/stats');
        return response;
    }

    /**
     * Fetch comparable sales for a property
     * @param {string} propertyId
     * @returns {Promise}
     */
    async getComparableSales(propertyId) {
        const response = await this.client.get(`/property/comps/${propertyId}`);
        return response;
    }

    async getRegularReport(propertyId) {
        const response = await this.client.get(`/property/rent-comps/${propertyId}`);
        return response;
    }

    /**
     * Fetch nearby places for a property
     * @param {string} propertyId
     * @returns {Promise}
     */
    async getNearbyPlaces(propertyId) {
        const response = await this.client.get(`/property/nearby/${propertyId}`);
        return response;
    }

    //Chat
    async getChatId(userId, propertyId) {
        let url = `/chat/getId?userId=${userId}`;
        if (propertyId) {
            url += `&propertyId=${propertyId}`;
        }
        const response = await this.client.get(url);
        return response;
    }

    async getChats(page = 1, limit = 10) {
        const response = await this.client.get(`/chat/getChats?page=${page}&limit=${limit}`);
        return response;
    }

    async getMessages(chatId, page = 1, limit = 30, after = null) {
        const afterQs = after ? `&after=${encodeURIComponent(after)}` : '';
        const response = await this.client.get(`/chat/getMessages/${chatId}?page=${page}&limit=${limit}${afterQs}`);
        return response;
    }

    async sendMessage(chatId, message, tmpId) {
        const response = await this.client.post(`/chat/send-message`, {chatId, message, tmpId});
        return response;
    }

    async getChatHead(chatId) {
        const response = await this.client.get(`/chat/getChatHead/${chatId}`);
        return response;
    }

    async getBuyerDetail(chatId) {
        const response = await this.client.get(`/chat/buyer-detail/${chatId}`);
        return response;
    }

    async toggleChatHot(chatId) {
        const response = await this.client.patch(`/chat/${chatId}/hot`);
        return response;
    }

    async getNotifications({ page = 1, limit = 10 } = {}) {
        const response = await this.client.get(`/chat/getNotifications?page=${page}&limit=${limit}`);
        return response;
    }

    async markNotificationRead(id) {
        const response = await this.client.patch(`/chat/notification/${id}/markRead`);
        return response;
    }
    async clearNotification(id) {
        const response = await this.client.patch(`/chat/notification/${id}/clear`);
        return response;
    }

    async clearAllNotifications() {
        const response = await this.client.patch('/chat/notifications/clearAll');
        return response;
    }

    async markPropertyAsSold(propertyId) {
        const response = await this.client.put(`/property/mark-sold/${propertyId}`);
        return response;
    }
    async markPropertyAsActive(propertyId) {
        const response = await this.client.put(`/property/mark-active/${propertyId}`);
        return response;
      }

    async updateAllPropertiesToActive() {
        const response = await this.client.patch('/property/update-all-to-active');
        return response;
    }
    async getAdminUserBuybox(userId) {
        const response = await this.client.get(`/admin/buybox/${userId}`);
        return response;
    }
    async getAdminUsers({ page = 1, limit = 10 } = {}) {
        const response = await this.client.get(`/admin/users?page=${page}&limit=${limit}`);
        return response;
    }
    async getAdminProperties({ page = 1, limit = 10 } = {}) {
        const response = await this.client.get(`/admin/properties?page=${page}&limit=${limit}`);
        return response;
    }

    // Admin chat methods
    async getAdminUserChats(userId, { page = 1, limit = 20 } = {}) {
        const response = await this.client.get(`/admin/chats/user/${userId}?page=${page}&limit=${limit}`);
        return response;
    }

    async getAdminChatMessages(chatId, { page = 1, limit = 50 } = {}) {
        const response = await this.client.get(`/admin/chats/${chatId}/messages?page=${page}&limit=${limit}`);
        return response;
    }

    async getAdminChatBetweenUsers(userA, userB) {
        const response = await this.client.get(`/admin/chats/between?userA=${userA}&userB=${userB}`);
        return response;
    }

    /**
     * Send contact form data to /auth/contact
     * @param {Object} payload - { firstName, lastName, email, phone }
     * @returns {Promise}
     */
    async contactUs(payload) {
        const response = await this.client.post('/auth/contact', payload);
        return response;
    }

    /**
 * Send extended contact form data to /auth/contact-form
 * @param {Object} payload - { firstName: string, lastName: string, email: string, phone: string, message: string }
 * @returns {Promise}
 */
async contactUsForm(payload) {
    const response = await this.client.post('/auth/contact-form', payload);
    return response;
  }

  /**
   * Seller lead from the personal seller landing page (/sellmyohiodeal).
   * Emails the lead to the team inbox + (env-gated) creates a tagged GHL contact.
   */
  async sellerLead(payload) {
    const response = await this.client.post('/auth/seller-lead', payload);
    return response;
  }

    /**
     * Fetch all properties listed by a specific user
     * @param {string} userId - The user ID to get properties for
     * @param {Object} params - Pagination parameters
     * @param {number} params.page - Page number
     * @param {number} params.limit - Items per page
     * @param {string} params.status - Property status filter
     * @returns {Promise}
     */
    async getPropertiesByUser(userId, { page = 1, limit = 10, status = 'active' } = {}) {
        const query = new URLSearchParams({ page, limit, status }).toString();
        const response = await this.client.get(`/property/user/${userId}?${query}`);
        return response;
    }

    async unsubscribeAlerts() {
        const response = await this.client.post('/auth/unsubscribe');
        return response;
    }

    async leadSignup(payload) {
        const response = await this.client.post('/auth/lead-signup', payload);
        return response;
    }

    // ---------- Subscription / Tiers (M2) ----------
    async getMySubscription() {
        const response = await this.client.get('/subscription');
        return response;
    }
    async createCheckoutSession(tier, expectedPrice) {
        const response = await this.client.post('/subscription/checkout', { tier, expectedPrice });
        return response;
    }
    async createPortalSession() {
        const response = await this.client.post('/subscription/portal');
        return response;
    }
    async cancelSubscription() {
        const response = await this.client.post('/subscription/cancel');
        return response;
    }

    // Public: the Free launch promotion and the VIP offer.
    async getLaunchOffer() {
        const response = await this.client.get('/subscription/launch-offer');
        return response;
    }

    // ---------- VIP campaigns to the seller's own buyer lists ----------
    async getCampaignAudience(payload) {
        const response = await this.client.post('/seller/campaigns/audience', payload);
        return response;
    }
    async createCampaign(payload) {
        const response = await this.client.post('/seller/campaigns', payload);
        return response;
    }
    async getCampaigns() {
        const response = await this.client.get('/seller/campaigns');
        return response;
    }
    async getCampaign(id) {
        const response = await this.client.get(`/seller/campaigns/${id}`);
        return response;
    }
    async sendCampaign(id) {
        const response = await this.client.post(`/seller/campaigns/${id}/send`);
        return response;
    }
    async deleteCampaign(id) {
        const response = await this.client.delete(`/seller/campaigns/${id}`);
        return response;
    }
    // Messages this seller sent to buyers, and whether they replied.
    async getSmsCredits() {
        const response = await this.client.get('/seller/sms-credits');
        return response;
    }

    async buySmsCredits(pack) {
        const response = await this.client.post('/seller/sms-credits/checkout', { pack });
        return response;
    }

    async getSellerOutreach() {
        const response = await this.client.get('/seller/outreach');
        return response;
    }

    // ---------- Buyers (M2 — private buyer lists) ----------
    async getMyBuyers({ page = 1, limit = 20, q = '' } = {}) {
        const query = new URLSearchParams({ page, limit, q }).toString();
        const response = await this.client.get(`/buyer?${query}`);
        return response;
    }
    async getBuyerCount() {
        const response = await this.client.get('/buyer/count');
        return response;
    }
    async createBuyer(payload) {
        const response = await this.client.post('/buyer', payload);
        return response;
    }
    async updateBuyer(id, payload) {
        const response = await this.client.patch(`/buyer/${id}`, payload);
        return response;
    }
    async deleteBuyer(id) {
        const response = await this.client.delete(`/buyer/${id}`);
        return response;
    }
    async importBuyers(buyers) {
        const response = await this.client.post('/buyer/import', { buyers });
        return response;
    }

    // ---------- Exposure Reports (M2) ----------
    async getActivityFeed({ page = 1, limit = 30, range = '30d' } = {}) {
        const response = await this.client.get(`/property/activity-feed?page=${page}&limit=${limit}&range=${range}`);
        return response;
    }

    // All-time per-property stat tiles for the "My Properties" list.
    async getExposureSummary() {
        const response = await this.client.get('/property/exposure/summary');
        return response;
    }
    // Full marketing/engagement report for one property.
    // range: '7d' | '30d' | '90d' | 'all'
    async getPropertyExposure(propertyId, range = '30d') {
        const response = await this.client.get(`/property/exposure/${propertyId}?range=${range}`);
        return response;
    }
    // Who viewed a listing (VIP, owner-scoped).
    async getPropertyViewers(propertyId) {
        const response = await this.client.get(`/property/${propertyId}/viewers`);
        return response;
    }
    // Email a viewer through the platform (their address is never revealed).
    async emailPropertyViewer(propertyId, userId, message) {
        const response = await this.client.post(`/property/${propertyId}/viewers/${userId}/email`, { message });
        return response;
    }
    // Text a viewer through the platform (only buyers who opted in to SMS).
    async textPropertyViewer(propertyId, userId, message) {
        const response = await this.client.post(`/property/${propertyId}/viewers/${userId}/sms`, { message });
        return response;
    }
    // Fire-and-forget buyer-activity tracking from the public property page.
    // Never throws — tracking must not interrupt the buyer's experience.
    async trackPropertyEvent(payload) {
        try { await this.client.post('/property/track', payload); } catch (_) { /* ignore */ }
    }
    // "Send to Matched Buyers" — emails the property to matching buyers only.
    // With matchId only that one buyer is emailed; without it, every matching buyer.
    async sendToMatchedBuyers(propertyId, matchId) {
        const response = await this.client.post(`/property/${propertyId}/send-to-buyers`, matchId ? { matchId } : undefined);
        return response;
    }
    // On-demand "Send to My Buyers" — blasts the property to the seller's
    // own private buyer list. Response.data.count is 0 when the seller has
    // no buyers yet (frontend should route them to the Add Buyers page).
    async sendToMyBuyers(propertyId) {
        const response = await this.client.post(`/property/${propertyId}/send-to-my-buyers`);
        return response;
    }

}

export default new ApiService(base_client)