import { apiClient } from './client';
import { PageResponse } from './transferApi';

export interface FraudAlert {
  id: string;
  transactionId: string;
  transactionReference: string;
  userId: string;
  ruleTriggered: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskScore: number;
  reason: string;
  status: 'PENDING_REVIEW' | 'DISMISSED' | 'CONFIRMED_FRAUD';
  reviewedBy?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface ResolveFraudAlertRequest {
  status: 'DISMISSED' | 'CONFIRMED_FRAUD';
  reviewNotes: string;
}

export const fraudApi = {
  listAlerts: async (page = 0, size = 20): Promise<PageResponse<FraudAlert>> => {
    const response = await apiClient.get('/fraud/alerts', { params: { page, size } });
    return response.data.data;
  },

  getAlertById: async (id: string): Promise<FraudAlert> => {
    const response = await apiClient.get(`/fraud/alerts/${id}`);
    return response.data.data;
  },

  resolveAlert: async (id: string, data: ResolveFraudAlertRequest): Promise<FraudAlert> => {
    const response = await apiClient.post(`/fraud/alerts/${id}/resolve`, data);
    return response.data.data;
  },
};
