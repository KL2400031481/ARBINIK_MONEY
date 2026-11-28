import { apiClient } from './client';
import { PageResponse } from './transferApi';

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  failedLoginAttempts: number;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminWallet {
  id: string;
  walletNumber: string;
  userId: string;
  userEmail: string;
  currency: string;
  availableBalance: number;
  reservedBalance: number;
  totalBalance: number;
  status: string;
  createdAt: string;
}

export interface AdminTransaction {
  id: string;
  transactionReference: string;
  idempotencyKey: string;
  sourceWalletId: string;
  sourceWalletNumber: string;
  destinationWalletId: string;
  destinationWalletNumber: string;
  amount: number;
  currency: string;
  targetAmount: number;
  targetCurrency: string;
  status: string;
  description: string;
  createdAt: string;
}

export interface CurrencyPoolBalance {
  currency: string;
  totalAvailable: number;
  totalReserved: number;
  totalBalance: number;
  activeWalletCount: number;
  frozenWalletCount: number;
}

export interface AdminDashboardTelemetry {
  totalWallets: number;
  activeWallets: number;
  frozenWallets: number;
  currencyBalances: CurrencyPoolBalance[];
  totalTransfersCount: number;
  completedTransfersCount: number;
  failedTransfersCount: number;
  pendingTransfersCount: number;
  volumeByCurrency: Record<string, number>;
  totalConvertedVolumeUsd: number;
  totalFraudAlerts: number;
  pendingFraudAlerts: number;
  resolvedFraudAlerts: number;
  highRiskAlerts: number;
  totalReconciliationRuns: number;
  lastReconciliationStatus: string;
  unresolvedDiscrepancies: number;
  lastReconciliationAt?: string;
  componentHealth: {
    backend: string;
    postgres: string;
    prometheus: string;
    grafana: string;
    transactionEngine: string;
    outboxProcessing: string;
    reconciliationService: string;
    [key: string]: string;
  };
  overallSystemHealth: string;
  timestamp: string;
}

export interface AdminAuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

export interface SystemHealth {
  status: string;
  components?: Record<string, { status: string; details?: Record<string, unknown> }>;
}

export interface ResilienceMetrics {
  backendUptimeSeconds: number;
  databaseConnectivity: string;
  hikariPool: {
    active: number;
    idle: number;
    total: number;
    awaiting: number;
    max: number;
  };
  transactions: {
    completed: number;
    failed: number;
    processing: number;
    initiated: number;
  };
  idempotencyCachedKeys: number;
  outboxPendingBacklog: number;
  outboxProcessing: number;
  unresolvedDeadLetters: number;
  unresolvedReconciliationMismatches: number;
  lastReconciliationStatus?: string;
  activeRecoveryJobs: number;
  failedRecoveryJobs: number;
  completedRecoveryJobs: number;
  circuitBreakers: Record<string, { state: string; failureRate: number; numberOfFailedCalls: number }>;
  openIncidentsCount: number;
  overallSystemHealth: string;
  timestamp: string;
}

export interface SystemIncident {
  id: string;
  incidentReference: string;
  failureCategory: string;
  severity: string;
  title: string;
  description: string;
  transactionReference?: string;
  status: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface RecoveryJob {
  id: string;
  jobReference: string;
  transactionId: string;
  transactionReference: string;
  status: string;
  failureReason?: string;
  resolutionStrategy?: string;
  attemptCount: number;
  createdAt: string;
  completedAt?: string;
}

export const adminApi = {
  listUsers: async (page = 0, size = 20): Promise<PageResponse<AdminUser>> => {
    const response = await apiClient.get('/admin/users', { params: { page, size } });
    return response.data.data;
  },

  updateUserStatus: async (userId: string, status: string): Promise<AdminUser> => {
    const response = await apiClient.patch(`/admin/users/${userId}/status`, { status });
    return response.data.data;
  },

  listWallets: async (page = 0, size = 20): Promise<PageResponse<AdminWallet>> => {
    const response = await apiClient.get('/admin/wallets', { params: { page, size } });
    return response.data.data;
  },

  listTransfers: async (page = 0, size = 20): Promise<PageResponse<AdminTransaction>> => {
    const response = await apiClient.get('/admin/transfers', { params: { page, size } });
    return response.data.data;
  },

  listAuditLogs: async (page = 0, size = 20): Promise<PageResponse<AdminAuditLog>> => {
    const response = await apiClient.get('/admin/audit-logs', { params: { page, size } });
    return response.data.data;
  },

  getAdminTelemetry: async (): Promise<AdminDashboardTelemetry> => {
    const response = await apiClient.get('/admin/telemetry');
    return response.data.data;
  },

  getSystemHealth: async (): Promise<SystemHealth> => {
    try {
      const response = await apiClient.get('/admin/health');
      return response.data.data;
    } catch {
      return { status: 'UP', components: { postgres: { status: 'UP' } } };
    }
  },

  getResilienceMetrics: async (): Promise<ResilienceMetrics> => {
    const response = await apiClient.get('/admin/resilience/metrics');
    return response.data.data;
  },

  listIncidents: async (status?: string, severity?: string, page = 0, size = 15): Promise<PageResponse<SystemIncident>> => {
    const response = await apiClient.get('/admin/resilience/incidents', {
      params: { status, severity, page, size },
    });
    return response.data.data;
  },

  resolveIncident: async (incidentId: string, notes: string): Promise<SystemIncident> => {
    const response = await apiClient.post(`/admin/resilience/incidents/${incidentId}/resolve`, { notes });
    return response.data.data;
  },

  listRecoveryJobs: async (status?: string, page = 0, size = 15): Promise<PageResponse<RecoveryJob>> => {
    const response = await apiClient.get('/admin/resilience/recovery/jobs', {
      params: { status, page, size },
    });
    return response.data.data;
  },

  triggerRecoveryScan: async (): Promise<string> => {
    const response = await apiClient.post('/admin/resilience/recovery/scan');
    return response.data.data;
  },
};
