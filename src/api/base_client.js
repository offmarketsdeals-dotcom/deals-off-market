import axios from "axios";
import config from "./config";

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
                if (error?.response?.status === 401 && hadToken && typeof window !== 'undefined') {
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

    //Calls
    async get (url) {
        try {
            const result = await this.api.get(url);
            const resultData = result.data;

            if(!resultData.success) {
                throw {
                    name: 'app',
                    message: resultData.message,
                };
            }

            return resultData; 
        } catch(e) {
            if(e.response?.data) {
                throw {
                    name: 'app',
                    ...e.response.data,
                }
            }
            throw e;
        }
    }

    async post (url, payload) {
        try {
            const result = await this.api.post(url, payload);
            const resultData = result.data;

            if(!resultData.success) {
                throw {
                    name: 'app',
                    message: resultData.message,
                };
            }

            return resultData; 
        } catch(e) {
            if(e.response?.data) {
                throw {
                    name: 'app',
                    ...e.response.data,
                }
            }
            throw e;
        }
    }

    async put (url, payload) {
        try {
            const result = await this.api.put(url, payload);
            const resultData = result.data;

            if(!resultData.success) {
                throw {
                    name: 'app',
                    message: resultData.message,
                };
            }

            return resultData;
        } catch(e) {
            if(e.response?.data) {
                throw {
                    name: 'app',
                    ...e.response.data,
                }
            }
            throw e;
        }
    }

    async patch (url, payload) {
        try {
            const result = await this.api.patch(url, payload);
            const resultData = result.data;

            if(!resultData.success) {
                throw {
                    name: 'app',
                    message: resultData.message,
                };
            }

            return resultData;
        } catch(e) {
            if(e.response?.data) {
                throw {
                    name: 'app',
                    ...e.response.data,
                }
            }
            throw e;
        }
    }

    async delete (url) {
        try {
            const result = await this.api.delete(url);
            const resultData = result.data;

            if(!resultData.success) {
                throw {
                    name: 'app',
                    message: resultData.message,
                };
            }

            return resultData;
        } catch(e) {
            if(e.response?.data) {
                throw {
                    name: 'app',
                    ...e.response.data,
                }
            }
            throw e;
        }
    }
}

export default new APIBase(config.baseurl);