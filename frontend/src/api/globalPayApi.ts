import { apiClient, generateIdempotencyKey } from './client';

export interface GlobalQuoteRequest {
  sourceCurrency: string;
  destinationCurrency: string;
  sourceAmount: number; // in minor units
}

export interface GlobalQuoteResponse {
  quoteId: string;
  sourceCurrency: string;
  destinationCurrency: string;
  sourceAmount: number;
  destinationAmount: number;
  exchangeRate: number;
  feeAmount: number;
  isCrossCurrency: boolean;
  rateSource: string;
  quoteTimestamp: string;
  expiresAt: string;
}

export interface GlobalTransferRequest {
  sourceWalletId?: string;
  sourceWalletNumber?: string;
  destinationWalletNumber: string;
  sourceAmount: number; // in minor units
  sourceCurrency: string;
  destinationCurrency?: string;
  description?: string;
  quoteId?: string;
}

export interface GlobalTransferResponse {
  transactionId: string;
  transactionReference: string;
  receiptNumber: string;
  sourceWalletNumber: string;
  sourceWalletCurrency: string;
  sourceAmount: number;
  destinationWalletNumber: string;
  destinationWalletCurrency: string;
  destinationAmount: number;
  exchangeRate: number;
  feeAmount: number;
  senderName: string;
  recipientName: string;
  recipientCountry: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REVERSED';
  journalNumber: string;
  crossCurrency: boolean;
  description?: string;
  createdAt: string;
  idempotentReplay?: boolean;
}

export interface RecipientLookupResponse {
  walletId: string;
  walletNumber: string;
  currency: string;
  country: string;
  recipientName: string;
  status: string;
  qrCodeData: string;
}

export interface QRResolveRequest {
  qrPayload: string;
}

export interface QRResolveResponse {
  valid: boolean;
  walletId?: string;
  walletNumber?: string;
  currency?: string;
  country?: string;
  recipientName?: string;
  status?: string;
  suggestedAmount?: number;
  errorMessage?: string;
}

export interface BeneficiaryDto {
  id: string;
  nickname: string;
  walletNumber: string;
  recipientName: string;
  currency: string;
  country: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface CreateBeneficiaryRequest {
  nickname: string;
  walletNumber: string;
  isFavorite?: boolean;
}

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  country: string;
  flag: string;
}

export interface AllCurrencyRatesResponse {
  supportedCurrencies: CurrencyInfo[];
  ratesMatrix: Record<string, Record<string, number>>;
  lastUpdated: string;
  rateSource: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const globalPayApi = {
  getQuote: async (data: GlobalQuoteRequest): Promise<GlobalQuoteResponse> => {
    const response = await apiClient.post('/global-pay/quote', data);
    return response.data.data;
  },

  executeTransfer: async (data: GlobalTransferRequest, idempotencyKey?: string): Promise<GlobalTransferResponse> => {
    const key = idempotencyKey || generateIdempotencyKey();
    const response = await apiClient.post('/global-pay/transfers', data, {
      headers: {
        'Idempotency-Key': key,
      },
    });
    return response.data.data;
  },

  listTransfers: async (params?: {
    currency?: string;
    crossCurrency?: boolean;
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PageResponse<GlobalTransferResponse>> => {
    const response = await apiClient.get('/global-pay/transfers', { params });
    return response.data.data;
  },

  getTransferById: async (id: string): Promise<GlobalTransferResponse> => {
    const response = await apiClient.get(`/global-pay/transfers/${id}`);
    return response.data.data;
  },

  lookupRecipient: async (walletNumber: string): Promise<RecipientLookupResponse> => {
    const response = await apiClient.get(`/global-pay/recipient/${encodeURIComponent(walletNumber)}`);
    return response.data.data;
  },

  resolveQR: async (qrPayload: string): Promise<QRResolveResponse> => {
    const response = await apiClient.post('/global-pay/qr/resolve', { qrPayload });
    return response.data.data;
  },

  listBeneficiaries: async (): Promise<BeneficiaryDto[]> => {
    const response = await apiClient.get('/global-pay/beneficiaries');
    return response.data.data;
  },

  addBeneficiary: async (data: CreateBeneficiaryRequest): Promise<BeneficiaryDto> => {
    const response = await apiClient.post('/global-pay/beneficiaries', data);
    return response.data.data;
  },

  deleteBeneficiary: async (id: string): Promise<void> => {
    await apiClient.delete(`/global-pay/beneficiaries/${id}`);
  },

  toggleFavoriteBeneficiary: async (id: string): Promise<BeneficiaryDto> => {
    const response = await apiClient.post(`/global-pay/beneficiaries/${id}/favorite`);
    return response.data.data;
  },

  getConverterMatrix: async (): Promise<AllCurrencyRatesResponse> => {
    const response = await apiClient.get('/global-pay/converter');
    return response.data.data;
  },

  getSupportedCurrencies: async (): Promise<CurrencyInfo[]> => {
    const response = await apiClient.get('/global-pay/currencies');
    return response.data.data;
  },
};
