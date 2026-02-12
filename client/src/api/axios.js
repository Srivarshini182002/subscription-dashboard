import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
});

api.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('user')) || JSON.parse(sessionStorage.getItem('user'));
        if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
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

        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try getting user from either storage to get refresh token
                const user = JSON.parse(localStorage.getItem('user')) || JSON.parse(sessionStorage.getItem('user'));

                if (user && user.refreshToken) {
                    const response = await axios.post('/api/auth/refresh', {
                        refreshToken: user.refreshToken,
                    });

                    if (response.data.token) {
                        user.token = response.data.token;

                        // Update the correct storage
                        if (localStorage.getItem('user')) {
                            localStorage.setItem('user', JSON.stringify(user));
                        } else {
                            sessionStorage.setItem('user', JSON.stringify(user));
                        }

                        // Update header for retry
                        originalRequest.headers.Authorization = `Bearer ${response.data.token}`;
                        return api(originalRequest);
                    }
                }
            } catch (refreshError) {
                // If refresh fails, logout from both
                localStorage.removeItem('user');
                sessionStorage.removeItem('user');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
