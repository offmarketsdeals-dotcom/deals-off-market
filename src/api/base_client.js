import axios from "axios";
import config from "./config";

// Normalise any axios/app failure into one error shape so callers can rely on
// `err.message`, `err.status` / `err.statusCode` / `err.httpStatus` and
// `err.network` (no response at all: offline, CORS, timeout).
const toAppError = (e) => {
    if (e?.response) {
        const data = e.response.data && typeof e.response.data === 'object' ? e.response.data : {};
        return {
            name: 'app',
            ...data,
            message: data.message || e.message || 'Something went wrong',
            httpStatus: e.response.status,
            status: data.status && typeof data.status === 'number' ? data.status : e.response.status,
            statusCode: data.statusCode ?? e.response.status,
        };
    }
    if (e?.name === 'app') return e;
    const timedOut = e?.code === 'ECONNABORTED';
    return {
        name: 'app',
        network: true,
        message: timedOut
            ? 'The server took too long to respond. Please try again.'
            : 'Network error. Check your connection and try again.',
        cause: e,
    };
};

class APIBase {
    constructor (baseurl) {
        this.api = axios.create({
            baseURL: baseurl,
            headers: {
                "Content-Type": 'application/json',
            },
            // Without a timeout a stalled API leaves the app on the loading screen forever.
            timeout: 20000,
        });

        // Expired / revoked token mid-session: clear it and tell the app to log out.
        this.api.interceptors.response.use(
            (response) => response,
            (error) => {
                const hadToken = !!this.api.defaults.headers.common['Authorization'];
                // A wrong current password is also answered with 401; that is not an expired session.
                const wrongPassword = String(error?.config?.url || '').includes('/auth/update-password') && /current password/i.test(error?.response?.data?.message || '');
                if (error?.response?.status === 401 && hadToken && !wrongPassword && typeof window !== 'undefined') {
                    this.removeAuthToken();
                    window.dispatchEvent(new Event('auth:expired'));
                }
                return Promise.reject(error);
            }
        );
    }

    //Token
    setAuthToken(token) {
        localStorage.setItem('token', token);
        this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    removeAuthToken() {
        localStorage.removeItem('token');
        delete this.api.defaults.headers.common['Authorization'];
    }

    async request(method, url, payload, options) {
        try {
            const result = await this.api.request({ method, url, data: payload, ...options });
            const resultData = result.data;

            if (!resultData?.success) {
                throw {
                    name: 'app',
                    message: resultData?.message,
                };
            }

            return resultData;
        } catch (e) {
            throw toAppError(e);
        }
    }

    //Calls
    get(url, options) { return this.request('get', url, undefined, options); }
    post(url, payload) { return this.request('post', url, payload); }
    put(url, payload) { return this.request('put', url, payload); }
    patch(url, payload) { return this.request('patch', url, payload); }
    delete(url) { return this.request('delete', url); }
}

export default new APIBase(config.baseurl);
