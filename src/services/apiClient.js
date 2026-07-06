import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const persistedState = localStorage.getItem('persist:egrcp-root');
    if (persistedState) {
      try {
        const parsed = JSON.parse(persistedState);
        const auth = parsed.auth ? JSON.parse(parsed.auth) : null;
        const token = auth?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Failed to parse persisted auth state', error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong while processing your request.';

    const normalizedError = {
      status,
      message,
      data: error?.response?.data ?? null,
    };

    return Promise.reject(normalizedError);
  },
);

export default apiClient;
