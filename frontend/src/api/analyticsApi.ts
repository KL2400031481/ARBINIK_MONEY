import { apiClient } from './client';

// ==========================================
// Comprehensive Financial Analytics DTO Types
// ==========================================

export interface FinancialAnalyticsOverview {
  baseCurrency: string;
  totalExpenses: number;
  monthlyExpenses: number;
  totalAllocatedBudget: number;
  remainingBudget: number;
  totalEmiPayments: number;
  healthcareSpending: number;
  insurancePremiums: number;
  totalSavings: number;
  totalWalletBalance: number;
  expenseCount: number;
  startDate: string;
  endDate: string;
  totalWallets?: number;
  activeWallets?: number;
  totalTransfersCount?: number;
  completedTransfersCount?: number;
}

export interface CategorySpendAnalytics {
  categoryId: string;
  categoryName: string;
  categoryCode: string;
  color: string;
  type: string;
  totalAmount: number;
  percentage: number;
  transactionCount: number;
}

export interface MonthlySpendTrend {
  month: string;
  totalSpent: number;
  totalBudget: number;
  totalSavings: number;
  totalAllocated: number;
  categoryBreakdown: Record<string, number>;
}

export interface DailySpend {
  date: string;
  amount: number;
  transactionCount: number;
}

export interface BudgetComparison {
  categoryId: string;
  categoryName: string;
  color: string;
  budgetLimit: number;
  actualSpent: number;
  difference: number;
  utilizationPercentage: number;
}

export interface EmiPaymentHistoryItem {
  paymentDate: string;
  amount: number;
  accountName: string;
  lenderName: string;
  installmentNumber: number;
  status: string;
}

export interface EmiAnalyticsResponse {
  totalLoanPrincipal: number;
  totalOutstandingPrincipal: number;
  monthlyEmiTotal: number;
  paidInstallmentsCount: number;
  remainingInstallmentsCount: number;
  activeAccountsCount: number;
  paymentHistory: EmiPaymentHistoryItem[];
}

export interface HealthcareSubcategory {
  subcategoryName: string;
  subcategoryCode: string;
  amount: number;
  count: number;
  parentCategoryCode: string;
}

export interface HealthcareAnalytics {
  totalHealthcare: number;
  medicineTotal: number;
  hospitalTotal: number;
  medicinePercentage: number;
  hospitalPercentage: number;
  subcategories: HealthcareSubcategory[];
}

export interface InsurancePolicyItem {
  policyName: string;
  provider: string;
  policyType: string;
  premiumAmount: number;
  paymentFrequency: string;
  coverageAmount: number;
  renewalDate: string;
  paymentStatus: string;
}

export interface InsuranceAnalytics {
  totalCoverageSum: number;
  annualPremiumCommitment: number;
  activePoliciesCount: number;
  upcomingRenewalsCount: number;
  policies: InsurancePolicyItem[];
}

export interface SavingsGrowthMonth {
  month: string;
  allocatedAmount: number;
  cumulativeSavings: number;
}

export interface SavingsGrowthResponse {
  totalSavingsBalance: number;
  monthlySavingsRate: number;
  monthlyGrowth: SavingsGrowthMonth[];
}

export interface AnalyticsFilterParams {
  startDate?: string;
  endDate?: string;
  currency?: string;
  walletId?: string;
  categoryId?: string;
  status?: string;
  months?: number;
  month?: string;
}

// ==========================================
// Legacy Types for Backwards Compatibility
// ==========================================

export interface WalletCurrencyBalance {
  currency: string;
  totalAvailable: number;
  totalReserved: number;
  activeWalletCount: number;
}

export interface AnalyticsOverview {
  totalWallets: number;
  activeWallets: number;
  currencyBalances: WalletCurrencyBalance[];
  totalTransfersCount: number;
  completedTransfersCount: number;
  failedTransfersCount: number;
  pendingTransfersCount: number;
  totalConvertedVolumeUsd: number;
  totalInflowAmount?: number;
  totalOutflowAmount?: number;
}

export interface CurrencyVolume {
  currency: string;
  totalCreditVolume: number;
  totalDebitVolume: number;
  transactionCount: number;
}

export interface DailyTrend {
  date: string;
  transactionCount: number;
  creditVolume: number;
  debitVolume: number;
}

export interface MonthlyTrend {
  month: string;
  transactionCount: number;
  creditVolume: number;
  debitVolume: number;
}

export interface CurrencyDistribution {
  currency: string;
  totalBalanceMinor: number;
  percentageShare: number;
}

export interface TransactionAnalytics {
  currencyVolumes: CurrencyVolume[];
  dailyTrends: DailyTrend[];
  monthlyTrends: MonthlyTrend[];
  currencyDistributions: CurrencyDistribution[];
}

// ==========================================
// API Client Service
// ==========================================

export const analyticsApi = {
  // 1. Overview (8 KPI cards)
  getFinancialOverview: async (params?: AnalyticsFilterParams): Promise<FinancialAnalyticsOverview> => {
    const response = await apiClient.get('/analytics/overview', { params });
    return response.data.data;
  },

  // 2. Categories Distribution (Pie & Bar charts)
  getCategorySpend: async (params?: AnalyticsFilterParams): Promise<CategorySpendAnalytics[]> => {
    const response = await apiClient.get('/analytics/categories', { params });
    return response.data.data;
  },

  // 3. Monthly Trends (Multi-series Line & Stacked Bar charts)
  getMonthlyTrends: async (months: number = 6, currency: string = 'INR'): Promise<MonthlySpendTrend[]> => {
    const response = await apiClient.get('/analytics/monthly', { params: { months, currency } });
    return response.data.data;
  },

  // 4. Daily Spend Tracking (Line chart)
  getDailyTrends: async (params?: AnalyticsFilterParams): Promise<DailySpend[]> => {
    const response = await apiClient.get('/analytics/daily', { params });
    return response.data.data;
  },

  // 5. Budget vs Actual Comparison (Grouped Bar chart)
  getBudgetComparison: async (month?: string, currency: string = 'INR'): Promise<BudgetComparison[]> => {
    const response = await apiClient.get('/analytics/budget-comparison', { params: { month, currency } });
    return response.data.data;
  },

  // 6. EMI Loan Portfolio & Amortization History (Line chart)
  getEmiAnalytics: async (currency: string = 'INR'): Promise<EmiAnalyticsResponse> => {
    const response = await apiClient.get('/analytics/emi', { params: { currency } });
    return response.data.data;
  },

  // 7. Healthcare Spending Breakdown (Bar chart)
  getHealthcareAnalytics: async (params?: AnalyticsFilterParams): Promise<HealthcareAnalytics> => {
    const response = await apiClient.get('/analytics/healthcare', { params });
    return response.data.data;
  },

  // 8. Insurance Coverage & Premium Commitment (Bar chart)
  getInsuranceAnalytics: async (currency: string = 'INR'): Promise<InsuranceAnalytics> => {
    const response = await apiClient.get('/analytics/insurance', { params: { currency } });
    return response.data.data;
  },

  // 9. Savings Growth Trajectory (Line chart)
  getSavingsAnalytics: async (months: number = 12, currency: string = 'INR'): Promise<SavingsGrowthResponse> => {
    const response = await apiClient.get('/analytics/savings', { params: { months, currency } });
    return response.data.data;
  },

  // --- Backwards Compatibility ---
  getOverview: async (): Promise<AnalyticsOverview> => {
    const response = await apiClient.get('/analytics/overview');
    const raw = response.data.data || {};
    return {
      totalWallets: raw.totalWallets ?? raw.activeWallets ?? 0,
      activeWallets: raw.activeWallets ?? 0,
      currencyBalances: raw.currencyBalances || [],
      totalTransfersCount: raw.totalTransfersCount ?? raw.expenseCount ?? 0,
      completedTransfersCount: raw.completedTransfersCount ?? raw.expenseCount ?? 0,
      failedTransfersCount: raw.failedTransfersCount ?? 0,
      pendingTransfersCount: raw.pendingTransfersCount ?? 0,
      totalConvertedVolumeUsd: raw.totalExpenses ?? 0,
    };
  },

  getTransactionAnalytics: async (): Promise<TransactionAnalytics> => {
    const response = await apiClient.get('/analytics/transactions');
    return response.data.data;
  },
};
