import axios from "axios";
import config from "./config";

class APIBase {
    constructor (baseurl) {
        this.api = axios.create({
            baseURL: baseurl,
            headers: {
                "Content-Type": 'application/json',
            }
        });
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