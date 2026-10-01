import axios from 'axios';

const getApiUrl = () => {
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl) {
        const cleanUrl = envUrl.replace(/\/$/, '');
        return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
    }
    const hostname = window.location.hostname;
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return '/api';
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

const api = axios.create({
    baseURL: API_URL,
    timeout: 45000, // 45s timeout to support free-tier cold starts
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname.includes('/admin')) {
                window.location.href = '/admin/login';
            }
            return Promise.reject(error);
        }

        // Handle auto-retry on cold start network dropouts or timeouts (up to 2 retries)
        if (originalRequest && !originalRequest._retryCount) {
            originalRequest._retryCount = 0;
        }

        const isNetworkOrTimeout =
            error.code === 'ECONNABORTED' ||
            error.message?.includes('Network Error') ||
            error.response?.status === 503 ||
            error.response?.status === 504;

        if (originalRequest && isNetworkOrTimeout && originalRequest._retryCount < 2) {
            originalRequest._retryCount += 1;
            console.warn(`[API Client] Retrying request (${originalRequest._retryCount}/2) due to backend cold start...`);
            await new Promise((resolve) => setTimeout(resolve, 2000));
            return api(originalRequest);
        }

        return Promise.reject(error);
    }
);

export default api;

