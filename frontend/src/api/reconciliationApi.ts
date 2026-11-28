import { apiClient } from './client';

export interface ReconciliationDiscrepancy {
  id: string;
  type: string;
  severity: string;
  details: string;
  status: string;
  createdAt: string;
}

export interface ReconciliationReport {
  id: string;
  reconciliationReference: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'DISCREPANCIES_FOUND' | 'FAILED';
  totalWalletsScanned: number;
  totalJournalsValidated: number;
  discrepanciesCount: number;
  discrepancies?: ReconciliationDiscrepancy[];
  createdAt: string;
}

export const reconciliationApi = {
  triggerRun: async (): Promise<ReconciliationReport> => {
    const response = await apiClient.post('/admin/reconciliation/run');
    const raw = response.data.data;
    return {
      id: raw.id || raw.runId,
      reconciliationReference: raw.reconciliationReference || raw.runReference,
      status: raw.status,
      totalWalletsScanned: raw.totalWalletsScanned ?? raw.walletsChecked ?? 0,
      totalJournalsValidated: raw.totalJournalsValidated ?? raw.journalsChecked ?? 0,
      discrepanciesCount: raw.discrepanciesCount ?? 0,
      discrepancies: raw.discrepancies || [],
      createdAt: raw.createdAt || raw.startedAt || new Date().toISOString(),
    };
  },

  listReports: async (): Promise<ReconciliationReport[]> => {
    const response = await apiClient.get('/admin/reconciliation/runs');
    const data = response.data.data;
    const items = Array.isArray(data) ? data : (data?.content || []);
    return items.map((raw: any) => ({
      id: raw.id || raw.runId,
      reconciliationReference: raw.reconciliationReference || raw.runReference,
      status: raw.status,
      totalWalletsScanned: raw.totalWalletsScanned ?? raw.walletsChecked ?? 0,
      totalJournalsValidated: raw.totalJournalsValidated ?? raw.journalsChecked ?? 0,
      discrepanciesCount: raw.discrepanciesCount ?? 0,
      discrepancies: raw.discrepancies || [],
      createdAt: raw.createdAt || raw.startedAt || new Date().toISOString(),
    }));
  },

  getReportById: async (id: string): Promise<ReconciliationReport> => {
    const response = await apiClient.get(`/admin/reconciliation/runs/${id}`);
    const raw = response.data.data;
    return {
      id: raw.id || raw.runId,
      reconciliationReference: raw.reconciliationReference || raw.runReference,
      status: raw.status,
      totalWalletsScanned: raw.totalWalletsScanned ?? raw.walletsChecked ?? 0,
      totalJournalsValidated: raw.totalJournalsValidated ?? raw.journalsChecked ?? 0,
      discrepanciesCount: raw.discrepanciesCount ?? 0,
      discrepancies: raw.discrepancies || [],
      createdAt: raw.createdAt || raw.startedAt || new Date().toISOString(),
    };
  },
};
