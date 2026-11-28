import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT access token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('arbinik_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for automatic refresh or clean logout on 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      // If the error was from login/refresh itself, do not loop
      if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/refresh')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('arbinik_refresh_token');
      if (!refreshToken) {
        localStorage.removeItem('arbinik_access_token');
        localStorage.removeItem('arbinik_refresh_token');
        localStorage.removeItem('arbinik_user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const newAccessToken = response.data.data.accessToken || response.data.data.token;
        const newRefreshToken = response.data.data.refreshToken;

        localStorage.setItem('arbinik_access_token', newAccessToken);
        if (newRefreshToken) {
          localStorage.setItem('arbinik_refresh_token', newRefreshToken);
        }

        apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('arbinik_access_token');
        localStorage.removeItem('arbinik_refresh_token');
        localStorage.removeItem('arbinik_user');
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Financial formatters ensuring no floating-point distortion
export const formatMoney = (amountMinor: number | string | undefined | null, currency: string = 'USD'): string => {
  if (amountMinor === null || amountMinor === undefined) return '0.00';
  const numericMinor = typeof amountMinor === 'string' ? parseInt(amountMinor, 10) : amountMinor;
  if (isNaN(numericMinor)) return '0.00';

  const major = numericMinor / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
};

export const formatMoneyPlain = (amountMinor: number | string | undefined | null): string => {
  if (amountMinor === null || amountMinor === undefined) return '0.00';
  const numericMinor = typeof amountMinor === 'string' ? parseInt(amountMinor, 10) : amountMinor;
  if (isNaN(numericMinor)) return '0.00';
  return (numericMinor / 100).toFixed(2);
};

export const parseMoneyToMinor = (amountMajor: string | number): number => {
  const parsed = typeof amountMajor === 'string' ? parseFloat(amountMajor) : amountMajor;
  if (isNaN(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100);
};

export const generateIdempotencyKey = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
