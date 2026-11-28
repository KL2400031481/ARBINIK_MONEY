import { apiClient } from './client';

export interface Wallet {
  id: string;
  walletNumber: string;
  userId: string;
  currency: string;
  availableBalance: number;
  reservedBalance: number;
  totalBalance: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletBalance {
  walletId: string;
  walletNumber: string;
  currency: string;
  availableBalance: number;
  reservedBalance: number;
  totalBalance: number;
}

export interface CreateWalletRequest {
  currency: string;
}

export interface UpdateWalletStatusRequest {
  status: 'ACTIVE' | 'FROZEN' | 'SUSPENDED';
}

export const walletApi = {
  listWallets: async (): Promise<Wallet[]> => {
    const response = await apiClient.get('/wallets');
    return response.data.data;
  },

  getWalletById: async (id: string): Promise<Wallet> => {
    const response = await apiClient.get(`/wallets/${id}`);
    return response.data.data;
  },

  getWalletBalance: async (id: string): Promise<WalletBalance> => {
    const response = await apiClient.get(`/wallets/${id}/balance`);
    return response.data.data;
  },

  createWallet: async (data: CreateWalletRequest): Promise<Wallet> => {
    const response = await apiClient.post('/wallets', data);
    return response.data.data;
  },

  updateWalletStatus: async (id: string, data: UpdateWalletStatusRequest): Promise<Wallet> => {
    const response = await apiClient.patch(`/wallets/${id}/status`, data);
    return response.data.data;
  },

  depositFunds: async (id: string, amountMinor: number, paymentMethod = 'INSTANT_TRANSFER', description?: string): Promise<Wallet> => {
    const response = await apiClient.post(`/wallets/${id}/deposit`, {
      amount: amountMinor,
      paymentMethod,
      description: description || 'Direct Wallet Deposit',
    });
    return response.data.data;
  },
};
