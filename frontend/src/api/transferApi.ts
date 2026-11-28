import { apiClient, generateIdempotencyKey } from './client';

export interface TransferRequest {
  sourceWalletId?: string;
  sourceWalletNumber?: string;
  destinationWalletNumber: string;
  amount: number; // In minor units
  currency: string;
  description?: string;
}

export interface TransferResponse {
  id: string;
  transactionReference: string;
  sourceWalletNumber: string;
  destinationWalletNumber: string;
  amount: number;
  currency: string;
  targetAmount: number;
  targetCurrency: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REVERSED';
  description?: string;
  createdAt: string;
  idempotentReplay?: boolean;
}

export interface TransactionStatusResponse {
  transactionId: string;
  transactionReference: string;
  status: string;
  createdAt: string;
  transitions: Array<{
    fromStatus: string;
    toStatus: string;
    reason?: string;
    createdAt: string;
  }>;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const transferApi = {
  executeTransfer: async (data: TransferRequest, idempotencyKey?: string): Promise<TransferResponse> => {
    const key = idempotencyKey || generateIdempotencyKey();
    const response = await apiClient.post('/transfers', data, {
      headers: {
        'Idempotency-Key': key,
      },
    });
    return response.data.data;
  },

  getTransferById: async (id: string): Promise<TransferResponse> => {
    const response = await apiClient.get(`/transfers/${id}`);
    return response.data.data;
  },

  listTransfers: async (page = 0, size = 20): Promise<PageResponse<TransferResponse>> => {
    const response = await apiClient.get('/transfers', {
      params: { page, size },
    });
    return response.data.data;
  },

  getTransferStatus: async (id: string): Promise<TransactionStatusResponse> => {
    const response = await apiClient.get(`/transfers/${id}/status`);
    return response.data.data;
  },
};
