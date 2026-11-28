import { apiClient } from './client';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  status: string;
  roles: string[];
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  preferredCurrency?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

// Normalize backend AuthResponse payload
// Backend returns: { token, refreshToken, tokenType, expiresIn, userId, email, firstName, lastName, roles }
const normalizeAuthResponse = (raw: any): AuthResponse => {
  if (!raw) {
    throw new Error('Empty response from authentication server');
  }

  const accessToken = raw.accessToken || raw.token || '';
  const refreshToken = raw.refreshToken || '';

  // Handle both flat user fields and nested user object
  const user: UserProfile = raw.user || {
    id: String(raw.userId || raw.id || ''),
    email: raw.email || '',
    firstName: raw.firstName || '',
    lastName: raw.lastName || '',
    phoneNumber: raw.phoneNumber,
    status: raw.status || 'ACTIVE',
    roles: Array.isArray(raw.roles) ? raw.roles : (raw.roles ? Array.from(raw.roles) : ['ROLE_USER']),
    createdAt: raw.createdAt ? String(raw.createdAt) : new Date().toISOString(),
  };

  return {
    accessToken,
    refreshToken,
    tokenType: raw.tokenType || 'Bearer',
    expiresIn: raw.expiresIn || 86400000,
    user,
  };
};

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return normalizeAuthResponse(response.data.data);
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    return normalizeAuthResponse(response.data.data);
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem('arbinik_access_token');
      localStorage.removeItem('arbinik_refresh_token');
      localStorage.removeItem('arbinik_user');
    }
  },

  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/users/me');
    const raw = response.data.data;
    if (!raw) throw new Error('No profile data returned');
    return {
      id: String(raw.id || raw.userId || ''),
      email: raw.email || '',
      firstName: raw.firstName || '',
      lastName: raw.lastName || '',
      phoneNumber: raw.phoneNumber,
      status: raw.status || 'ACTIVE',
      roles: Array.isArray(raw.roles) ? raw.roles : (raw.roles ? Array.from(raw.roles) : ['ROLE_USER']),
      createdAt: raw.createdAt ? String(raw.createdAt) : new Date().toISOString(),
    };
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<UserProfile> => {
    const response = await apiClient.put('/users/me', data);
    return response.data.data;
  },
};
