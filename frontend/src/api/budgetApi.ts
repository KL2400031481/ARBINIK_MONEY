import { apiClient } from './client';

export interface FinancialSubcategory {
  id: string;
  categoryId: string;
  name: string;
  code: string;
  description?: string;
  systemDefault: boolean;
}

export interface FinancialCategory {
  id: string;
  userId?: string;
  name: string;
  code: string;
  icon: string;
  color: string;
  type: 'EXPENSE' | 'EMI' | 'INSURANCE' | 'SAVINGS' | 'CUSTOM';
  systemDefault: boolean;
  displayOrder: number;
  subcategories: FinancialSubcategory[];
}

export interface CreateCategoryRequest {
  name: string;
  code?: string;
  icon?: string;
  color?: string;
  type?: string;
  subcategories?: string[];
}

export interface CategoryBudget {
  id?: string;
  userId: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  currency: string;
  budgetMonth: string;
  monthlyLimit: number;
  actualSpent: number;
  remainingBudget: number;
  utilizationPercentage: number;
  alertThresholdPercentage: number;
}

export interface SetBudgetRequest {
  categoryId: string;
  currency?: string;
  budgetMonth: string;
  monthlyLimit: number;
  alertThresholdPercentage?: number;
}

export interface CategoryAllocation {
  id: string;
  walletId: string;
  walletNumber: string;
  walletCurrency: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  allocatedAmount: number;
  periodMonth: string;
  notes?: string;
}

export interface AllocationSummary {
  walletId: string;
  walletNumber: string;
  currency: string;
  totalBalance: number;
  totalAllocated: number;
  totalUnallocated: number;
  periodMonth: string;
  allocations: CategoryAllocation[];
}

export interface AllocateMoneyRequest {
  walletId: string;
  categoryId: string;
  allocatedAmount: number;
  periodMonth: string;
  notes?: string;
}

export interface CategoryExpense {
  id: string;
  walletId: string;
  walletNumber: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  subcategoryId?: string;
  subcategoryName?: string;
  transactionId?: string;
  amount: number;
  currency: string;
  expenseDate: string;
  description: string;
  merchantName?: string;
  paymentMethod: string;
  status: 'DRAFT' | 'POSTED' | 'CANCELLED';
  receiptReference?: string;
  createdAt: string;
}

export interface CreateExpenseRequest {
  walletId: string;
  categoryId: string;
  subcategoryId?: string;
  amount: number;
  currency?: string;
  expenseDate?: string;
  description: string;
  merchantName?: string;
  deductFromWallet?: boolean;
  receiptReference?: string;
}

export interface EmiInstallment {
  id: string;
  emiAccountId: string;
  installmentNumber: number;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  transactionId?: string;
  notes?: string;
}

export interface EmiAccount {
  id: string;
  walletId: string;
  walletNumber: string;
  categoryId: string;
  categoryName: string;
  name: string;
  loanType: string;
  lenderName: string;
  accountNumber?: string;
  totalLoanAmount: number;
  outstandingPrincipal: number;
  monthlyEmiAmount: number;
  interestRate: number;
  currency: string;
  startDate: string;
  endDate: string;
  nextDueDate: string;
  totalInstallments: number;
  paidInstallments: number;
  remainingInstallments: number;
  status: 'ACTIVE' | 'COMPLETED' | 'DEFAULTED' | 'PAUSED';
  autoDebit: boolean;
  installments: EmiInstallment[];
}

export interface CreateEmiRequest {
  walletId: string;
  categoryId?: string;
  name: string;
  loanType: string;
  lenderName: string;
  accountNumber?: string;
  totalLoanAmount: number;
  monthlyEmiAmount: number;
  interestRate?: number;
  currency?: string;
  startDate: string;
  endDate: string;
  totalInstallments: number;
  autoDebit?: boolean;
}

export interface PayEmiRequest {
  walletId?: string;
  installmentId?: string;
  notes?: string;
}

export interface InsurancePolicy {
  id: string;
  walletId: string;
  walletNumber: string;
  categoryId: string;
  categoryName: string;
  provider: string;
  policyName: string;
  policyNumber: string;
  policyType: string;
  premiumAmount: number;
  currency: string;
  paymentFrequency: string;
  coverageAmount: number;
  renewalDate: string;
  expiryDate: string;
  paymentStatus: 'ACTIVE' | 'PENDING_RENEWAL' | 'EXPIRED' | 'CANCELLED';
}

export interface CreateInsuranceRequest {
  walletId: string;
  categoryId?: string;
  provider: string;
  policyName: string;
  policyNumber: string;
  policyType: string;
  premiumAmount: number;
  currency?: string;
  paymentFrequency?: string;
  coverageAmount: number;
  renewalDate: string;
  expiryDate: string;
}

export interface PayInsuranceRequest {
  walletId?: string;
  nextRenewalDate?: string;
  receiptReference?: string;
}

export interface BudgetAlert {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  read: boolean;
  referenceId?: string;
  createdAt: string;
}

export interface CategoryAnalytics {
  categoryId: string;
  categoryName: string;
  categoryCode: string;
  categoryIcon: string;
  categoryColor: string;
  categoryType: string;
  allocatedAmount: number;
  totalSpent: number;
  remainingAmount: number;
  budgetLimit: number;
  utilizationPercentage: number;
  percentageOfTotalSpend: number;
  expenseCount: number;
}

export interface MonthlyExpenseAnalytics {
  month: string;
  totalSpent: number;
  totalBudget: number;
  totalAllocated: number;
  expenseCount: number;
  categorySpends: Record<string, number>;
}

export interface BudgetOverviewSummary {
  totalWalletBalance: number;
  totalAllocatedMoney: number;
  totalUnallocatedMoney: number;
  totalMonthlyBudget: number;
  totalMonthlyExpenses: number;
  remainingBudget: number;
  monthlySavingsAllocated: number;
  upcomingEmiCount: number;
  upcomingEmiAmount: number;
  upcomingRenewalCount: number;
  upcomingRenewalAmount: number;
  unreadAlertsCount: number;
  currentMonth: string;
  currency: string;
  categories: CategoryAnalytics[];
  recentAlerts: BudgetAlert[];
}

export const budgetApi = {
  // Categories
  getCategories: async (): Promise<FinancialCategory[]> => {
    const response = await apiClient.get('/categories');
    return response.data.data;
  },

  createCategory: async (data: CreateCategoryRequest): Promise<FinancialCategory> => {
    const response = await apiClient.post('/categories', data);
    return response.data.data;
  },

  deleteCategory: async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  },

  // Budgets
  getBudgets: async (month?: string): Promise<CategoryBudget[]> => {
    const params = month ? { month } : {};
    const response = await apiClient.get('/budgets', { params });
    return response.data.data;
  },

  setBudget: async (data: SetBudgetRequest): Promise<CategoryBudget> => {
    const response = await apiClient.post('/budgets', data);
    return response.data.data;
  },

  // Allocations
  getAllocationSummary: async (walletId: string, month?: string): Promise<AllocationSummary> => {
    const params: Record<string, string> = { walletId };
    if (month) params.month = month;
    const response = await apiClient.get('/allocations', { params });
    return response.data.data;
  },

  getUserAllocations: async (month?: string): Promise<CategoryAllocation[]> => {
    const params = month ? { month } : {};
    const response = await apiClient.get('/allocations/period', { params });
    return response.data.data;
  },

  allocateMoney: async (data: AllocateMoneyRequest): Promise<AllocationSummary> => {
    const response = await apiClient.post('/allocations', data);
    return response.data.data;
  },

  // Expenses
  createExpense: async (data: CreateExpenseRequest): Promise<CategoryExpense> => {
    const response = await apiClient.post('/expenses', data);
    return response.data.data;
  },

  getExpenses: async (categoryId?: string, page = 0, size = 20): Promise<{ content: CategoryExpense[]; totalElements: number }> => {
    const params: Record<string, any> = { page, size };
    if (categoryId) params.categoryId = categoryId;
    const response = await apiClient.get('/expenses', { params });
    return response.data.data;
  },

  getExpensesForMonth: async (month: string): Promise<CategoryExpense[]> => {
    const response = await apiClient.get('/expenses/month', { params: { month } });
    return response.data.data;
  },

  deleteDraftExpense: async (id: string): Promise<void> => {
    await apiClient.delete(`/expenses/${id}`);
  },

  // EMI Management
  getEmis: async (): Promise<EmiAccount[]> => {
    const response = await apiClient.get('/emi');
    return response.data.data;
  },

  getEmiById: async (id: string): Promise<EmiAccount> => {
    const response = await apiClient.get(`/emi/${id}`);
    return response.data.data;
  },

  createEmi: async (data: CreateEmiRequest): Promise<EmiAccount> => {
    const response = await apiClient.post('/emi', data);
    return response.data.data;
  },

  payEmiInstallment: async (id: string, data?: PayEmiRequest): Promise<EmiAccount> => {
    const response = await apiClient.post(`/emi/${id}/payments`, data || {});
    return response.data.data;
  },

  // Insurance Management
  getInsurancePolicies: async (): Promise<InsurancePolicy[]> => {
    const response = await apiClient.get('/insurance');
    return response.data.data;
  },

  getInsurancePolicyById: async (id: string): Promise<InsurancePolicy> => {
    const response = await apiClient.get(`/insurance/${id}`);
    return response.data.data;
  },

  createInsurancePolicy: async (data: CreateInsuranceRequest): Promise<InsurancePolicy> => {
    const response = await apiClient.post('/insurance', data);
    return response.data.data;
  },

  payInsuranceRenewal: async (id: string, data?: PayInsuranceRequest): Promise<InsurancePolicy> => {
    const response = await apiClient.post(`/insurance/${id}/payments`, data || {});
    return response.data.data;
  },

  // Analytics & Dashboards
  getOverviewSummary: async (month?: string): Promise<BudgetOverviewSummary> => {
    const params = month ? { month } : {};
    const response = await apiClient.get('/analytics/budget-overview', { params });
    return response.data.data;
  },

  getCategoryAnalytics: async (month?: string): Promise<CategoryAnalytics[]> => {
    const params = month ? { month } : {};
    const response = await apiClient.get('/analytics/categories', { params });
    return response.data.data;
  },

  getMonthlyTrends: async (months = 6): Promise<MonthlyExpenseAnalytics[]> => {
    const response = await apiClient.get('/analytics/monthly', { params: { months } });
    return response.data.data;
  },

  // Smart Alerts
  getAlerts: async (unreadOnly = true): Promise<BudgetAlert[]> => {
    const response = await apiClient.get('/budget-alerts', { params: { unreadOnly } });
    return response.data.data;
  },

  markAlertRead: async (id: string): Promise<void> => {
    await apiClient.put(`/budget-alerts/${id}/read`);
  },

  markAllAlertsRead: async (): Promise<void> => {
    await apiClient.put('/budget-alerts/read-all');
  },
};
