import { apiClient, generateIdempotencyKey } from './client';

export interface CurrencyMetadata {
  code: string;
  name: string;
  symbol: string;
  minorUnitRatio: number;
  precisionScale: number;
  active: boolean;
}

export interface ExchangeRate {
  baseCurrency: string;
  quoteCurrency: string;
  rate: number;
  provider: string;
  updatedAt: string;
}

export interface ConversionQuote {
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  targetAmount: number;
  exchangeRate: number;
  provider: string;
  expiresAt: string;
}

export interface ExecuteConversionRequest {
  sourceWalletId: string;
  destinationWalletId: string;
  sourceAmount: number;
  description?: string;
}

export interface ConversionResponse {
  conversionId: string;
  conversionReference: string;
  transactionReference: string;
  sourceWalletNumber: string;
  destinationWalletNumber: string;
  sourceAmount: number;
  sourceCurrency: string;
  targetAmount: number;
  targetCurrency: string;
  exchangeRate: number;
  status: string;
  createdAt: string;
  idempotentReplay?: boolean;
}

export const currencyApi = {
  listCurrencies: async (): Promise<CurrencyMetadata[]> => {
    const response = await apiClient.get('/currencies');
    return response.data.data;
  },

  listExchangeRates: async (): Promise<ExchangeRate[]> => {
    const response = await apiClient.get('/exchange-rates');
    return response.data.data;
  },

  getConversionQuote: async (
    sourceCurrency: string,
    targetCurrency: string,
    sourceAmount: number
  ): Promise<ConversionQuote> => {
    const response = await apiClient.get('/currency-conversions/quote', {
      params: {
        from: sourceCurrency,
        to: targetCurrency,
        amount: sourceAmount,
      },
    });
    const raw = response.data.data;
    return {
      sourceCurrency: raw.sourceCurrency,
      targetCurrency: raw.targetCurrency,
      sourceAmount: raw.sourceAmount,
      targetAmount: raw.targetAmount,
      exchangeRate: typeof raw.exchangeRate === 'number' ? raw.exchangeRate : parseFloat(raw.exchangeRate),
      provider: 'Central Bank Reference Pool',
      expiresAt: raw.validUntil || new Date(Date.now() + 60000).toISOString(),
    };
  },

  executeConversion: async (
    data: ExecuteConversionRequest,
    idempotencyKey?: string
  ): Promise<ConversionResponse> => {
    const key = idempotencyKey || generateIdempotencyKey();
    const response = await apiClient.post('/currency-conversions', data, {
      headers: {
        'Idempotency-Key': key,
      },
    });
    const raw = response.data.data;
    return {
      conversionId: raw.conversionId || raw.id,
      conversionReference: raw.transactionReference || raw.conversionReference || '',
      transactionReference: raw.transactionReference || '',
      sourceWalletNumber: raw.sourceWalletNumber || '',
      destinationWalletNumber: raw.destinationWalletNumber || raw.targetWalletNumber || '',
      sourceAmount: raw.sourceAmount,
      sourceCurrency: raw.sourceCurrency,
      targetAmount: raw.targetAmount,
      targetCurrency: raw.targetCurrency,
      exchangeRate: typeof raw.appliedRate === 'number' ? raw.appliedRate : parseFloat(raw.appliedRate || raw.exchangeRate || 1),
      status: 'COMPLETED',
      createdAt: raw.createdAt || new Date().toISOString(),
      idempotentReplay: raw.idempotentReplay,
    };
  },
};
